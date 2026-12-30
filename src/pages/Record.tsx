import { CircleHelp, Circle, Plus, Send, Square, X } from "lucide-react";
import { Grid } from "../components/layout/Grid";
import RecordTutorial from "./RecordTutorial";
import Form from "../components/ui/Form";
import TextInput from "../components/ui/TextInput";
import FileInput from "../components/ui/FileInput";
import { Text } from "../components/ui/Text";
import Button from "../components/ui/Button";
import Textarea from "../components/ui/Textarea";
import Widget from "../components/layout/Widget";
import Image from "../components/ui/Image";
import { Flex } from "../components/layout/Flex";
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../index.css"
import { useAuth } from "../components/app/Auth/AuthContext";
import TrackSearchInput, { type Song } from "./view-transition/components/SongSearchDropdown";
import type { MidiLogEvent } from "../components/dj-visualizer";
import { findController, SUPPORTED_CONTROLLERS } from "../midi/controllerMappings";
import { createMidiTranslator } from "../midi/translateMidi";
import { API_URL } from "../config/api";
import { track } from "../config/analytics";

const postJson = (path: string, body: unknown) =>
  fetch(`${API_URL}${path}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

// Serato starts before the capture and both stop together, so any extra audio
// is the gap at the start. Null means the lengths don't fit together.
const getCaptureDelay = (
  audioSeconds: number | null,
  captureSeconds: number | null
) => {
  if (audioSeconds === null || captureSeconds === null) return null;
  const gap = audioSeconds - captureSeconds;
  // Nobody stops both at the exact same moment, so allow a small overlap.
  return gap < -1 ? null : Math.max(gap, 0);
};

type Track = { id: string; name: string; song?: Song };
const emptyTrack = (): Track => ({ id: crypto.randomUUID(), name: "" });

export default function Record() {
  const [midiConnected, setMidiConnected] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const isRecordingRef = useRef(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [transitionName, setTransitionName] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const midiEventsRef = useRef<MidiLogEvent[]>([]);
  const captureStartRef = useRef<number | null>(null);
  const [captureSeconds, setCaptureSeconds] = useState<number | null>(null);
  const [audioSeconds, setAudioSeconds] = useState<number | null>(null);
  // What the user typed in "Adjust timing", or null to use the calculated gap.
  const [typedDelay, setTypedDelay] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const calculatedDelay = getCaptureDelay(audioSeconds, captureSeconds);
  const captureDelay = typedDelay ? Number(typedDelay) : calculatedDelay;
  const lengthsMismatch =
    audioSeconds !== null && captureSeconds !== null && calculatedDelay === null;

  useEffect(() => {
    setAudioSeconds(null);
    setTypedDelay(null);
    if (!audioFile) return;
    const url = URL.createObjectURL(audioFile);
    const audio = new Audio();
    audio.preload = "metadata";
    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration)) setAudioSeconds(audio.duration);
    };
    audio.src = url;
    return () => {
      audio.onloadedmetadata = null;
      URL.revokeObjectURL(url);
    };
  }, [audioFile]);



  const handleRecord = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!isRecordingRef.current) {
      midiEventsRef.current = [];
      captureStartRef.current = Date.now();
      setCaptureSeconds(null);
      setTypedDelay(null);
      track("recording_started");
    } else if (captureStartRef.current !== null) {
      track("recording_finished");
      setCaptureSeconds((Date.now() - captureStartRef.current) / 1000);
    }
    isRecordingRef.current = !isRecordingRef.current;
    setIsRecording(isRecordingRef.current);
  };

  const uploadPost = async (file: File) => {
    const uploadInit = await postJson("/uploads/track-pair", {
      mp3_filename: file.name,
      mp3_content_type: file.type,
      json_filename: "metadata.json",
      json_content_type: "application/json",
    });
    if (uploadInit.status === 401) {
      throw new Error("Your login has expired. Please sign in again.");
    }
    if (!uploadInit.ok) {
      throw new Error("The upload could not start. Please check that the audio is an MP3.");
    }
    const { mp3, json } = await uploadInit.json();

    const mp3Res = await fetch(mp3.upload_url, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!mp3Res.ok) throw new Error("The MP3 failed to upload.");

    // The audio starts when Serato does, a little before the capture here.
    const audioStartedAt =
      captureStartRef.current === null
        ? null
        : new Date(
            captureStartRef.current - (captureDelay ?? 0) * 1000
          ).toISOString();
    const jsonRes = await fetch(json.upload_url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        events: midiEventsRef.current,
        audio_started_at: audioStartedAt,
      }),
    });
    if (!jsonRes.ok) throw new Error("The MIDI recording failed to upload.");

    const songs = trackPairs.flatMap((pair) => (pair.song ? [pair.song] : []));
    const songResults = await Promise.all(
      songs.map((song) =>
        postJson("/songs/", {
          soundcloud_song_id: song.soundcloud_song_id,
          title: song.title,
          artist_name: song.artist_name,
          album_cover_img_url: song.album_cover_img_url,
        })
      )
    );
    if (songResults.some((res) => !res.ok)) {
      throw new Error("One of the songs could not be saved.");
    }

    const postRes = await postJson("/posts/from-upload", {
      transition_name: transitionName,
      description,
      transition_audio_url: mp3.s3_key,
      transition_json_summary_url: json.s3_key,
      song_1_id: songs[0]?.soundcloud_song_id,
      song_2_id: songs[1]?.soundcloud_song_id,
      song_3_id: songs[2]?.soundcloud_song_id,
      song_4_id: songs[3]?.soundcloud_song_id,
    });
    if (!postRes.ok) throw new Error("The post could not be created.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert("Please sign in before posting.");
      return;
    }
    if (!audioFile) {
      alert("Audio File is required!");
      return;
    }
    if (isRecordingRef.current) {
      alert("Please stop recording before posting.");
      return;
    }
    if (lengthsMismatch && captureDelay === null) {
      alert(
        "Your audio is shorter than your capture. Please fill in Adjust timing before posting."
      );
      return;
    }

    setSubmitting(true);
    try {
      await uploadPost(audioFile);
      track("post_published");
      // Newest posts come first there, so the new one is at the top.
      navigate("/for-you");
    } catch (error) {
      console.error("Posting failed", error);
      alert(
        error instanceof Error && !(error instanceof TypeError)
          ? error.message
          : "Could not reach the server. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleMIDIConnect = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!navigator.requestMIDIAccess) {
      alert("Web MIDI not supported for browser.");
      return;
    }

    let midiAccess: MIDIAccess;
    try {
      midiAccess = await navigator.requestMIDIAccess();
    } catch (error) {
      console.error("MIDI access failed", error);
      alert("The browser was not allowed to use MIDI devices.");
      return;
    }

    let connected = false;
    for (const input of midiAccess.inputs.values()) {
      const controller = findController(input.name);
      if (!controller) continue;
      connected = true;

      const translate = createMidiTranslator(controller.mapping);
      input.onmidimessage = (msg) => {
        // Always translate, so the translator knows each control's last value.
        const midiEvent = translate(msg.data);
        if (midiEvent && isRecordingRef.current) {
          midiEventsRef.current.push(midiEvent);
        }
      };
    }

    setMidiConnected(connected);
    if (!connected) {
      alert(`No supported controller found. Supported: ${SUPPORTED_CONTROLLERS}.`);
    }
  };

  const [trackPairs, setTrackPairs] = useState<Track[]>(() => [emptyTrack(), emptyTrack()]);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const canPost = !submitting && !isRecording && transitionName.trim() && audioFile &&
    trackPairs.every(track => track.song);

  function updateTrack(id: string, name: string, song?: Song) {
    setTrackPairs(prev => prev.map(track =>
      track.id === id ? { id, name, song } : track
    ));
  }

  return (
    <Flex direction="column" width="stretch" height="stretch" className="min-w-0 min-h-0 md:pl-md">
      <div id="record-scroll" className="scrollbar min-h-0 flex-1 overflow-y-auto px-sm pb-md">
        <Text variant="h1" weight="bold" font="header" className="mb-sm">RECORD</Text>
        <Form onSubmit={handleSubmit}>
          <Grid cols="sidebar" spacing="md" align="start">
            <Widget direction="column" padding="md" gap="md" className="min-w-0">
              <Flex direction="column" gap="xs">
                <Text variant="h6" weight="bold">1. Set up your transition</Text>
                <Text variant="p2" color="dimmed">Name your mix and list tracks in order.</Text>
              </Flex>
              <Flex id="record-midi" direction="column" gap="sm">
                <Text variant="h6" weight="bold">2. Connect your controller</Text>
                <Button type="button" variant="secondary" size="sm"
                  align="none" disabled={isRecording} onClick={handleMIDIConnect}>
                  {midiConnected ? "MIDI connected" : "Connect MIDI"}
                </Button>
              </Flex>
              <Flex id="record-serato" direction="column" gap="xs">
                <Text variant="h6" weight="bold">3. Start recording in Serato</Text>
                <Text variant="p2" color="dimmed">Press Record in the REC panel.</Text>
              </Flex>
              <Flex id="record-capture" direction="column" gap="sm">
                <Text variant="h6" weight="bold">4. Capture your moves</Text>
                <Button type="button" variant="outline" width="stretch" disabled={!midiConnected}
                  onClick={handleRecord}>
                  <Flex align="center" justify="center" gap="sm">
                    {isRecording ? <Square size={14} className="fill-error text-error" /> :
                      <Circle size={14} className="fill-error text-error" />}
                    {isRecording ? "Stop capture" : "Start capture"}
                  </Flex>
                </Button>
                <Text variant="caption" color="dimmed">
                  {isRecording ? "Capturing MIDI movements…" : captureSeconds !== null
                    ? `Captured ${captureSeconds.toFixed(1)} seconds of MIDI`
                    : midiConnected ? "Ready to capture MIDI." : "Connect MIDI to enable capture."}
                </Text>
              </Flex>
              <Flex id="record-stop" direction="column" gap="xs">
                <Text variant="h6" weight="bold">5. Stop both recordings</Text>
                <Text variant="p2" color="dimmed">Stop both at once to keep them in sync.</Text>
              </Flex>
              <div id="record-timing" className="border-t border-line pt-sm">
                <TextInput label="Adjust timing (optional)" aria-label="Adjust timing in seconds"
                  type="number" step="0.1" padding="sm" placeholder="Seconds"
                  variant={lengthsMismatch && captureDelay === null ? "error" : "default"}
                  value={typedDelay ?? calculatedDelay?.toFixed(1) ?? ""}
                  onChange={(e) => setTypedDelay(e.target.value)}
                  onBlur={() => typedDelay === "" && setTypedDelay(null)}
                  helperText={lengthsMismatch
                    ? "Audio is shorter than capture. Enter the delay between steps 3 and 4."
                    : "Calculated from your MP3 and MIDI capture."}
                />
              </div>
            </Widget>
            <Flex direction="column" gap="md" className="min-w-0 max-lg:contents">
              <Widget id="record-details" className="max-lg:row-start-1 min-w-0" direction="column" gap="md" padding="md">
                <Text variant="h5" font="header">Transition details</Text>
                <TextInput label="Transition name" aria-label="Transition name" required
                  value={transitionName} onChange={e => setTransitionName(e.target.value)} />
                <Textarea label="Description (optional)" aria-label="Description" height="sm"
                  textareaClassName="rounded-md" value={description}
                  onChange={e => setDescription(e.target.value)} />
                <Grid cols="two" spacing="md" align="start">
                  {trackPairs.map((track, i) => (
                    <Flex key={track.id} direction="column" gap="sm" className="min-w-0">
                      <Flex gap="sm" align="end">
                        <TrackSearchInput label={`Track ${i + 1}`} value={track.name}
                          onChange={value => updateTrack(track.id, value)}
                          onSelect={song => updateTrack(track.id, song.title, song)} />
                        {trackPairs.length > 2 && (
                          <Button type="button" size="centeredSm" rounded="circle"
                            aria-label={`Remove track ${i + 1}`}
                            variant="muted" className="shrink-0 mb-xs"
                            onClick={() => setTrackPairs(prev => prev.filter(t => t.id !== track.id))}>
                            <X size={16} />
                          </Button>
                        )}
                      </Flex>
                      {track.song && (
                        <Flex align="center" gap="sm">
                          {track.song.album_cover_img_url && (
                            <Image src={track.song.album_cover_img_url} alt=""
                              className="w-12 h-12 shrink-0 rounded-md" />
                          )}
                          <Text variant="p2" color="dimmed" className="truncate">{track.song.artist_name}</Text>
                        </Flex>
                      )}
                    </Flex>
                  ))}
                </Grid>
                {trackPairs.length < 4 && (
                  <Button type="button" size="sm" variant="outline" align="none"
                    onClick={() => setTrackPairs(prev => [...prev, emptyTrack()])}>
                    <Flex align="center" gap="xs"><Plus size={16} /> Add song</Flex>
                  </Button>
                )}
              </Widget>
              <Widget id="record-audio" padding="md" direction="column" gap="xs">
                <Text variant="h5" font="header">Transition audio</Text>
                <FileInput aria-label="Transition MP3" accept="audio/mpeg,.mp3"
                  className="items-start"
                  onChange={e => setAudioFile(e.target.files?.[0] ?? null)}
                  valueLabel={audioFile?.name} buttonProps={{ variant: "secondary", size: "sm", align: "none" }} />
                {!audioFile && <Text variant="caption" color="dimmed">Choose your finished MP3 after recording.</Text>}
              </Widget>
              <Button id="record-post" type="submit" size="lg" width="stretch" variant="prominent"
                disabled={!canPost}>
                <Flex gap="sm" align="center" justify="center">
                  <Send size={18} /> {submitting ? "Posting…" : "Post transition"}
                </Flex>
              </Button>
            </Flex>
          </Grid>
        </Form>
      </div>
      <Button type="button" size="sm" variant="muted" align="none" className="mt-sm shrink-0"
        onClick={() => setTutorialOpen(true)}>
        <Flex gap="sm" align="center"><CircleHelp size={16} /> Click for tutorial</Flex>
      </Button>
      {tutorialOpen && <RecordTutorial onClose={() => setTutorialOpen(false)} />}
    </Flex>
  );
}
