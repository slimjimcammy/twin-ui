import Form, { FormRow } from "../components/ui/Form";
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

export default function Record() {
  const [midiConnected, setMidiConnected] = useState(false);
  const[isRecording, setIsRecording] = useState(false);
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

  // Can later put in a filler image when we implement code to get cover image
  // UH id should be something real
 type TrackPair = {
  id: string;
  name: string;
  image: string;
  song?: Song;
};

const [trackPairs, setTrackPairs] = useState<TrackPair[]>([
  { id: crypto.randomUUID(), name: "", image: "beyonce.jpg" },
  { id: crypto.randomUUID(), name: "", image: "dragons.jpg" },
]);

  // again, can change img to a filler img we have
  const addTrack = () => {
    if (trackPairs.length >= 4) return;
    const newTrack = {
        id: crypto.randomUUID(),
        name: "",
        image: "beyonce.jpg",
    }
    setTrackPairs([...trackPairs, newTrack])
  }
  const nameChange = (id: string, newName: string) => {
    setTrackPairs((prev) => 
        prev.map((track) => 
            track.id === id ? {...track, name: newName, song: undefined} : track
        )
    )
  }

  const removeTrack = (index: number) => {
    if (trackPairs.length <= 2) return;
    const updated = trackPairs.filter((_, i) => i !== index)
    setTrackPairs(updated)
  }

    
  return (
    <Flex
      direction="column"
      gap="md"
      className="pl-4 h-full min-h-0 overflow-x-hidden scrollbar pr-4"
      height="stretch"
      width="stretch"
    >
      <Text variant="h1" weight="bold" font="header">
        RECORD
      </Text>
      <Flex direction="row" gap="md" height="stretch">
        <Widget
          direction="column"
          padding="md"
          gap="sm"
          className="min-w-[250px]"
          height="fit"
        >
          <Flex direction="column" gap="xs">
            <Text variant="h6" font="default">
              1. Fill Out Form{" "}
            </Text>
            <Text variant="caption" weight="thin" color="dimmed">
              (Fill all required fields)
            </Text>
          </Flex>
          <Flex direction="column" gap="xs">
            <Text variant="h6" font="default">
              2. Connect MIDI device{" "}
            </Text>
            <Button
              variant="secondary"
              onClick={handleMIDIConnect}
              size="sm"

              className="mx-0 px-0"
            >
              ConnectMIDI
            </Button>
          </Flex>
          <Flex direction="column" gap="xs">
            <Text variant="h6" font="default">
              3. Hit record on Serato
            </Text>
            <Text variant="caption" weight="thin" color="dimmed">
              (Button on X deck, on the Y)
            </Text>
          </Flex>
          <Flex direction="column" gap="xs">
            <Text variant="h6" font="default">
              4. Press capture here
            </Text>
            <Text variant="caption" weight="thin" color="dimmed">
              (and start DJ-ing!)
            </Text>
          </Flex>
          <Flex direction="column" gap="xs">
            <Text variant="h6" font="default">
              5. Stop Serato and the capture together
            </Text>
            <Text variant="caption" weight="thin" color="dimmed">
              (Keeps the deck in time with your audio)
            </Text>
          </Flex>
            <Button
              variant="secondary"
              size="sm"
              disabled={!midiConnected}
              className={`transition-all duration-250 mx-0 ${midiConnected ? "bg-success opacity-50" : "bg-error opacity-30"} 
              ${!isRecording && midiConnected  ? "opacity-100" : ""}`}
              onClick={handleRecord}
            >
                {isRecording? "Stop Recording" : "Record"} 
            </Button>
            <Text variant="caption" weight="thin"> {isRecording? "Currently Recording..." : "Not Currently Recording..."}
              
            </Text>
            <TextInput
              label="Adjust timing (optional)"
              type="number"
              step="0.1"
              padding="sm"
              variant={lengthsMismatch && captureDelay === null ? "error" : "default"}
              value={typedDelay ?? calculatedDelay?.toFixed(1) ?? ""}
              onChange={(e) => setTypedDelay(e.target.value)}
              onBlur={() => typedDelay === "" && setTypedDelay(null)}
              helperText={
                lengthsMismatch
                  ? "Your audio is shorter than your capture. Enter the seconds between steps 3 and 4."
                  : "Seconds between steps 3 and 4. Filled in once you record and choose your audio."
              }
            />
        </Widget>
        <Flex height="stretch" width="stretch">
          <Flex direction="column" width="stretch">
            <Form className="w-full" onSubmit={handleSubmit}>
              <FormRow gap="md">
                <TextInput
                  label="Transition name"
                  className="flex-1"
                  required
                  value={transitionName}
                  onChange={(e) => setTransitionName(e.target.value)}
                />
                <FileInput
                  label="Audio"
                  accept="audio/mpeg,.mp3"
                  onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)}
                  valueLabel={audioFile?.name}
                  buttonProps={{
                    variant: "secondary",
                    size: "sm",
                  }}
                />
              </FormRow>
                <Textarea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
              <Flex
                    direction={trackPairs.length > 2 ? "column" : "row"}
                    gap="sm"
                    justify={trackPairs.length > 2 ? "start" : "evenly"}
               >
                    {trackPairs.map((track, i) => (
                    <Flex key={track.id}  direction="column" gap="xs" className="w-full">
                        <FormRow>
                        <TrackSearchInput
                          label={`Track ${i + 1}`}
                          value={track.name}
                          onChange={(val) => nameChange(track.id, val)}
                          onSelect={(song) => {
                            setTrackPairs((prev) =>
                              prev.map((t) =>
                                t.id === track.id
                                  ? {
                                      ...t,
                                      name: `${song.title} - ${song.artist_name}`,
                                      // SoundCloud's default "large" cover is only 100px wide.
                                      image: song.album_cover_img_url.replace("-large", "-t500x500"),
                                      song
                                    }
                                  : t
                              )
                            );
                          }}
                        />
                        <Button type="button" onClick={() => removeTrack(i)} size='sm' className="bg-light text-error relative mt-7">
                            x
                        </Button>
                        </FormRow>
                        <Widget className={`${trackPairs.length > 2 ? "w-1/7" : "w-1/2"} aspect-square relative overflow-hidden mx-auto`} padding="sm">
                        <Image
                            src={track.image}
                            alt={`Album Cover ${trackPairs.indexOf(track) + 1}`}
                            className="absolute inset-0 w-full object-cover"
                        />
                        </Widget>
                    </Flex>
                    ))}
                </Flex>
                <Button type='button' className="bg-light" onClick={addTrack} size='sm' >
                    Add Song
                </Button>
              {/*Eventual code to enable the button based on required forms (ref?) */}
              <Button size="md" type="submit" disabled={submitting || !transitionName || !audioFile || trackPairs.some(t => !t.song)} className="bg-light">
                POST
              </Button>
            </Form>
          </Flex>
        </Flex>
      </Flex>
    </Flex>
  );
}
