import { Flex } from "../../components/layout/Flex";
import PostFrame from "./components/PostFrame";
import ShowingTransition from "./components/ShowingTransition";
import { ArtistProfileSection } from "./components/ArtistProfileSection";
import Comments from "../../components/app/comments/Comments";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import type { Post } from "../profile/Profile"
import type { Song } from "../profile/Profile";
import type { User } from "../profile/Profile";
import type { MidiLogEvent } from "../../components/dj-visualizer";
import { Text } from "../../components/ui/Text";
import { API_URL } from "../../config/api";
import ShareDialog from "../../components/app/share/ShareDialog";
import PostMenu from "../../components/app/post/PostMenu";
import type { PostDetails } from "../../components/app/transition/types";
import { useLike } from "../../components/app/transition/hooks/useLike";
type SongCover = Pick<Song, "title" | "artist_name" | "album_cover_img_url">;
type PostWithCovers = Pick<Post, "id" | "likes"> & {
  song_1: SongCover;
  song_2: SongCover;
};

export default function ViewTransition() {
  const { post_id } = useParams<{post_id: string}>();
  // Changing posts must also reset the audio, MIDI timeline and deck layout.
  return <TransitionPost key={post_id} post_id={post_id!} />;
}

function TransitionPost({ post_id }: { post_id: string }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const startAt = Number(searchParams.get("t")) || 0;
  const [post, setPost] = useState<Post | null>(null);
  const [User, setUser] = useState<User | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [audioURL, setAudioURL] = useState("");
  const [jsonURL, setJSONURL] = useState("");
  const [midiLog, setMidiLog] = useState<MidiLogEvent[] | null>(null);
  const [recordedAt, setRecordedAt] = useState<number | undefined>();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [jsonLoading, setJsonLoading] = useState(false);
  const [jsonError, setJsonError] = useState("");
  const [otherPosts, setOtherPosts] = useState<PostWithCovers[]>([]);
  const [notFound, setNotFound] = useState(false);
  // Set after sharing, so the new count shows without reloading the post.
  const [newShares, setNewShares] = useState<number | null>(null);
  const [sharing, setSharing] = useState(false);
  const [commentCount, setCommentCount] = useState(0);
  const commentsRef = useRef<HTMLDivElement>(null);
  // Kept apart from the post, so saving an edit does not reload the audio.
  const [edited, setEdited] = useState<PostDetails | null>(null);
  useEffect (() => {
    async function getPost() {
      const postID = Number(post_id);
      console.log(postID)
      const postData = await fetch(`${API_URL}/post/${postID}`, { credentials: "include" });
      if (!postData.ok) {
        setNotFound(true);
        return;
      }
      const data = await postData.json();
      console.log(data);
      setPost(data);
      setEdited(null);
      setNewShares(null);
    }
    getPost();
  }, [post_id]);

  useEffect(() => {
    if(!post) return;
    const userId = post.user_id;
    async function getUser() {
      const userData = await fetch (`${API_URL}/users/${userId}`, { credentials: "include" })
      const data = await userData.json();

      setUser(data);
    }

    getUser();
  }, [post]);



  useEffect(() => {
    if(!User || !post) return;
    const userId = post.user_id;
    async function getRestPosts() {
      const restPosts = await fetch (`${API_URL}/posts/songs/${userId}`)
      const data = await restPosts.json();

      setOtherPosts(data)
    }

    getRestPosts();
  }, [User?.id])

  useEffect(() => {
    if (!post) return;

    const postID = Number(post_id);

    async function getPostMedia() {
      const postMedia = await fetch(`${API_URL}/posts/${postID}/media`);

      if (!postMedia.ok) {
        console.error("Failed to load post media");
        return;
      }

      const data = await postMedia.json();

      setAudioURL(data.audio_url ?? "");
      setJSONURL(data.json_url ?? "");
    }

    getPostMedia();
  }, [post, post_id]);

  useEffect(() => {
    if (!jsonURL) {
      setMidiLog(null);
      return;
    }

    async function getMidiJson() {
      setJsonLoading(true);
      setJsonError("");

      try {
        const response = await fetch(jsonURL);

        if (!response.ok) {
          throw new Error(`Failed to fetch MIDI JSON: ${response.status}`);
        }

        const data = await response.json();

        const events = Array.isArray(data)
          ? data
          : Array.isArray(data.events)
            ? data.events
            : null;

        if (!events) {
          throw new Error("MIDI JSON must be an array or an object with an events array");
        }

        if (events.length === 0) {
          throw new Error("MIDI JSON loaded, but it has zero events");
        }

        // Older recordings don't say when they started.
        const start = Date.parse(data.audio_started_at ?? "");
        setRecordedAt(Number.isNaN(start) ? undefined : start);
        setMidiLog(events as MidiLogEvent[]);
      } catch (error) {
        console.error(error);
        setMidiLog(null);
        setJsonError("Couldn’t load the deck recording. You can still play the audio.");
      } finally {
        setJsonLoading(false);
      }
    }

    getMidiJson();
  }, [jsonURL]);

  useEffect(() => {
    if(!post) return;
    async function getSongInfo() {
      const songIds = [
      post?.song_1_id,
      post?.song_2_id,
      post?.song_3_id,
      post?.song_4_id,
    ].filter(Boolean);

    const songResponses = await Promise.all(
      songIds.map((id) =>
        fetch(`${API_URL}/songs/${id}`).then((res) => res.json())
      )
    );

    setSongs(songResponses);
    }
    getSongInfo();
  }, [post])


  const [deckMode, setDeckMode] = useState<"closed" | "inline" | "expanded">("closed");
  const hasRecording = Boolean(jsonURL && audioURL);
  const inlineOpen = deckMode === "inline";
  const expanded = deckMode === "expanded";
  const closeDeck = () => setDeckMode("closed");
  const openDeck = () => setDeckMode("inline");
  const { likes, liked, toggleLike } = useLike(
    Number(post_id),
    post?.likes ?? 0,
    post?.liked_by_me ?? false
  );
  const details: PostDetails = edited ?? {
    transition_name: post?.transition_name ?? null,
    description: post?.description ?? null,
  };
  const trackInfo = {
    user: {
      id: post?.user_id,
      name: User?.nickname ?? "unknown",
      avatarSrc: User?.profile_img_url ?? "/beyonce.jpg",
    },
    socials: {
      likes,
      liked,
      onLike: toggleLike,
      comments: commentCount,
      onComments: () => {
        commentsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      },
      shares: newShares ?? post?.shares ?? 0,
      onShare: () => setSharing(true),
    },
    title: details.transition_name ?? "",
    description: details.description ?? "",
    menu: post && (
      <PostMenu
        postId={post.id}
        ownerId={post.user_id}
        details={details}
        onEdited={setEdited}
        onDeleted={() => navigate(`/profile/${post.user_id}`)}
      />
    ),
  };

  const moreTransitions = otherPosts.filter((otherPosts) => otherPosts.id !== post?.id).map((item) => ({
      id: item.id,
      from: {
        title: item.song_1.title,
        name: item?.song_1.artist_name,
        imageSrc: item?.song_1.album_cover_img_url,
      },
      to: {
        title: item.song_2.title,
        name: item?.song_2.artist_name,
        imageSrc: item?.song_2.album_cover_img_url,
      },
      likes: item.likes ?? 0,
    }));

    if (notFound) {
      return (
        <Flex  height="stretch">
          <Text variant="h3">Post not found</Text>
        </Flex>
      );
    }


  return (
    <PostFrame
      visualize={expanded}
      commentsRef={commentsRef}
      inline={hasRecording ? {
        open: inlineOpen,
        events: midiLog,
        audioRef,
        startedAt: recordedAt,
        loading: jsonLoading || (!midiLog && !jsonError) || !songs.length,
        error: jsonError,
        onOpen: openDeck,
        onClose: closeDeck,
        onExpand: () => setDeckMode("expanded"),
      } : undefined}
      comments={post && <Comments postId={post.id} ownerId={post.user_id} onCountChange={setCommentCount} />}
      artist={User && (
        <ArtistProfileSection
          user={User}
          transitions={moreTransitions}
          onFollowChange={(status) => setUser({ ...User, ...status })}
          deckOpen={hasRecording ? inlineOpen : undefined}
          onVisualize={inlineOpen ? closeDeck : openDeck}
        />
      )}
    >
      <ShowingTransition
        artists={songs.map((song) => ({
          name: song.artist_name,
          imageSrc: song.album_cover_img_url,
        }))}
        trackInfo={trackInfo}
        audioSrc={audioURL || undefined}
        audioRef={audioRef}
        startAt={startAt}
        deck={expanded ? {
          events: midiLog,
          startedAt: recordedAt,
          loading: jsonLoading || !songs.length,
          error: jsonError,
          closeLabel: "Back to post",
          onClose: openDeck,
        } : undefined}
      />

      {sharing && post && (
        <ShareDialog
          postId={post.id}
          title={details.transition_name || "A transition on Twin"}
          currentTime={audioRef.current?.currentTime}
          onShared={setNewShares}
          onClose={() => setSharing(false)}
        />
      )}

    </PostFrame>
  );
}
