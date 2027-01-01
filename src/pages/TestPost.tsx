import PostFrame from "./view-transition/components/PostFrame";
import Comments from "../components/app/comments/Comments";
import { ArtistProfileSection } from "./view-transition/components/ArtistProfileSection";
import { demoMix } from "../midi/demoMix";
import { useEffect, useRef, useState } from "react";
import Widget from "../components/layout/Widget";
import Button from "../components/ui/Button";
import ShowingTransition from "./view-transition/components/ShowingTransition";
import { flx4Demo } from "../midi/flx4Demo";
import type { MidiLogEvent } from "../components/dj-visualizer";

// A seekable silent clock exercises the same media element as an uploaded MP3.
function silence(seconds: number) {
  const rate = 8000;
  const samples = Math.ceil(seconds * rate);
  const bytes = new Uint8Array(44 + samples);
  const header = new DataView(bytes.buffer);
  const tag = (offset: number, text: string) =>
    bytes.set(new TextEncoder().encode(text), offset);
  tag(0, "RIFF");
  header.setUint32(4, 36 + samples, true);
  tag(8, "WAVEfmt ");
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, rate, true);
  header.setUint32(28, rate, true);
  header.setUint16(32, 1, true);
  header.setUint16(34, 8, true);
  tag(36, "data");
  header.setUint32(40, samples, true);
  bytes.fill(128, 44);
  return new Blob([bytes], { type: "audio/wav" });
}
function cover(a: string, b: string) {
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><circle cx="50" cy="50" r="32" stroke="white" stroke-width="10" fill="none" opacity=".65"/><path d="M0 80L100 20" stroke="${a}" stroke-width="15"/></svg>`,
    )
  );
}
const artists = [
  { name: "Deck 1", imageSrc: cover("#ff963e", "#8c163e") },
  { name: "Deck 2", imageSrc: cover("#4251ae", "#25c6dd") },
];
const demo = flx4Demo();
const demoSeconds =
  Math.ceil(Date.parse(demo[demo.length - 1].timestamp) / 1000) + 1;
type Recording = { events: MidiLogEvent[]; startedAt?: number; name: string };
const mix = demoMix();
const tracks = [
  { name: "Luma Coast", imageSrc: cover("#f69237", "#b81856") },
  { name: "Night Relay", imageSrc: cover("#482f9c", "#1799ab") },
];
const dj = {
  id: -1,
  nickname: "MINSKI",
  profile_img_url: cover("#282839", "#f08735"),
  first_name: null,
  last_name: null,
  join_date: "",
  followers: 312,
  following: 40,
  followed_by_me: false,
};
const comments = [
  "That bass swap at 0:30 👌",
  "I missed the filter sweep the first time. Way easier to see on the deck.",
  "Bringing the second track in that early makes the whole blend work.",
].map((content, i) => ({
  id: i + 1,
  parent_comment_id: null,
  comment_date: new Date(Date.now() - (i + 1) * 720000).toISOString(),
  content,
  user: {
    id: -10 - i,
    nickname: ["Kai", "Maya", "Jo"][i],
    profile_img_url: cover(["#02afaa", "#f26b38", "#c65cd1"][i], "#201e47"),
  },
}));
export default function TestPost({
  site = false,
  initialDeck = false,
}: {
  site?: boolean;
  initialDeck?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [file, setFile] = useState<File>();
  const [src, setSrc] = useState("");
  const [recording, setRecording] = useState<Recording>();
  const [error, setError] = useState("");
  const [delay, setDelay] = useState("0");
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(!site || initialDeck);
  const [expanded, setExpanded] = useState(false);
  const [liked, setLiked] = useState(false);
  const [notice, setNotice] = useState("");
  const commentsRef = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const events = recording?.events ?? (site ? mix : demo);
  const start =
    recording?.startedAt ??
    events.reduce((t, e) => Math.min(t, Date.parse(e.timestamp)), Infinity);
  useEffect(() => {
    const url = URL.createObjectURL(file ?? silence(site ? 60 : demoSeconds));
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file, site]);
  async function load(log: File) {
    try {
      const data = JSON.parse(await log.text());
      const list = Array.isArray(data) ? data : data.events;
      if (
        !Array.isArray(list) ||
        !list.length ||
        !list.every(
          (e) =>
            typeof e?.timestamp === "string" &&
            Number.isFinite(Date.parse(e.timestamp)) &&
            typeof e.action === "string" &&
            Number.isFinite(e.value),
        )
      )
        throw Error();
      const origin = Date.parse(data.audio_started_at);
      setRecording({
        events: list,
        startedAt: Number.isFinite(origin) ? origin : undefined,
        name: log.name,
      });
      setError("");
      setDelay("0");
    } catch {
      setError(
        "Choose a TwinDJ JSON log with timestamp, action and value for each event.",
      );
    }
  }
  const title = file?.name ?? "FLX4 control check";
  const fields = (
    <div className="flex flex-wrap items-center gap-3 text-xs rounded-lg p-3 border border-line">
      <label className="cursor-pointer">
        MP3{" "}
        <input
          className="max-w-[210px] file:cursor-pointer file:bg-secondary file:rounded-md file:p-2"
          type="file"
          accept=".mp3,audio/mpeg"
          onChange={(e) => {
            if (e.target.files?.[0]) setFile(e.target.files[0]);
          }}
        />
      </label>
      <label>
        MIDI log{" "}
        <input
          className="max-w-[210px] file:cursor-pointer file:bg-secondary file:rounded-md file:p-2"
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            if (e.target.files?.[0]) void load(e.target.files[0]);
          }}
        />
      </label>
      <label>
        Delay deck (s){" "}
        <input
          value={delay}
          type="number"
          step="0.1"
          onChange={(e) => setDelay(e.target.value)}
          className="w-20 bg-secondary rounded-md p-2"
        />
      </label>
      <Button
        size="sm"
        variant="outline"
        align="none"
        onClick={() => {
          setRecording(undefined);
          setFile(undefined);
          setDelay("0");
          setError("");
          setOpen(false);
          dialog.current?.close();
        }}
      >
        Restore demo
      </Button>
      <p className="w-full text-subtitle">
        Files stay on this device. Use the matching JSON for accurate moves.
        Positive delay moves the deck later.
      </p>
      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}
    </div>
  );
  if (site)
    return (
      <PostFrame
        visualize={expanded}
        inline={{
          open: show,
          events,
          audioRef,
          startedAt: start - (Number(delay) || 0) * 1000,
          onExpand: () => setExpanded(true),
          onClose: () => setShow(false),
          onOpen: () => setShow(true),
        }}
        commentsRef={commentsRef}
        comments={
          <Comments
            previewComments={comments}
            postId={-1}
            ownerId={-1}
            onCountChange={() => {}}
          />
        }
        artist={
          <ArtistProfileSection
            preview
            user={dj}
            transitions={[]}
            onFollowChange={() => {}}
            deckOpen={show}
            onVisualize={() => setShow((v) => !v)}
          />
        }
      >
        <ShowingTransition
          preview="post"
          audioRef={audioRef}
          audioSrc={src || undefined}
          artists={tracks}
          deck={
            expanded
              ? {
                  events,
                  startedAt: start - (Number(delay) || 0) * 1000,
                  closeLabel: "Back to post",
                  onClose: () => setExpanded(false),
                }
              : undefined
          }
          trackInfo={{
            user: { name: dj.nickname, avatarSrc: dj.profile_img_url },
            title: file?.name ?? "After Hours → First Light",
            description:
              (file ? "Local audio" : "Silent demo") +
              " · " +
              (recording?.name ??
                "128 BPM · Watch deck 2 come in at 0:15 and the bass swap at 0:30.") +
              (notice ? " " + notice : ""),
            menu: (
              <Button
                variant="outline"
                size="sm"
                onClick={() => dialog.current?.showModal()}
              >
                Files
              </Button>
            ),
            socials: {
              likes: 48 + Number(liked),
              liked,
              onLike: () => setLiked(!liked),
              comments: comments.length,
              onComments: () =>
                commentsRef.current?.scrollIntoView({ block: "nearest" }),
              shares: 6,
              onShare: () => setNotice("This demo is private."),
            },
          }}
        />
        <dialog
          ref={dialog}
          className="m-auto w-[min(540px,94vw)] rounded-lg p-4 bg-primary text-light border border-line backdrop:bg-black/70"
        >
          <div className="flex items-center justify-between mb-3">
            <h2>Local playback files</h2>
            <Button
              size="sm"
              align="none"
              variant="secondary"
              onClick={() => dialog.current?.close()}
            >
              Done
            </Button>
          </div>
          {fields}
        </dialog>
      </PostFrame>
    );
  return (
    <div className="w-full min-w-0 h-full flex flex-col gap-2 text-light font-default overflow-y-auto">
      <div className="flex items-center gap-2 text-xs">
        <span className="font-bold tracking-widest shrink-0">POST PREVIEW</span>
        <span className="min-w-0 truncate text-subtitle">
          {file ? "Local audio" : "Silent demo"} ·{" "}
          {recording?.name ?? "Simulated MIDI"}
        </span>
        <Button
          size="sm"
          variant="outline"
          align="none"
          className="ml-auto shrink-0"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "Done" : "Choose files"}
        </Button>
      </div>
      {open && fields}
      <Widget
        direction="column"
        wrap="nowrap"
        className="w-full flex-1 min-h-[340px] overflow-y-auto"
      >
        <ShowingTransition
          preview
          artists={artists}
          audioRef={audioRef}
          audioSrc={src || undefined}
          deck={
            show
              ? {
                  events,
                  startedAt: start - (Number(delay) || 0) * 1000,
                  onClose: () => setShow(false),
                }
              : undefined
          }
          trackInfo={{
            user: { name: "MINSKI", avatarSrc: artists[0].imageSrc },
            title,
            description: "Private playback preview",
            menu: (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setShow(true)}
              >
                View deck
              </Button>
            ),
            socials: {
              likes: 0,
              liked: false,
              onLike: () => {},
              comments: 0,
              onComments: () => {},
              shares: 0,
              onShare: () => {},
            },
          }}
        />
        {!show && (
          <div className="p-4 text-sm text-subtitle">
            Comments are unavailable in this local preview.
          </div>
        )}
      </Widget>
    </div>
  );
}
