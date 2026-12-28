import { Flex } from "../../components/layout/Flex";
import Widget from "../../components/layout/Widget";
import ShowingTransition from "./components/ShowingTransition";
import { ArtistProfileSection } from "./components/ArtistProfileSection";
import { useEffect, useRef, useState } from "react";
import Button from "../../components/ui/Button";
import { useParams } from "react-router-dom";
import type { Post } from "../profile/Profile"
import type { Song } from "../profile/Profile";
import type { User } from "../profile/Profile";
import { DJDeckVisualizer } from "../../components/dj-visualizer";
import type { MidiLogEvent } from "../../components/dj-visualizer";
import { Text } from "../../components/ui/Text";
import { API_URL } from "../../config/api";
import { useLike } from "../../components/app/transition/hooks/useLike";
type SongCover = Pick<Song, "title" | "artist_name" | "album_cover_img_url">;
type PostWithCovers = Pick<Post, "id" | "likes"> & {
  song_1: SongCover;
  song_2: SongCover;
};

export default function ViewTransition() {
  const { post_id } = useParams<{post_id: string}>();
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
    }
    getPost();
  }, [post_id]);

  useEffect(() => {
    if(!post) return;
    const userId = post.user_id;
    async function getUser() {
      const userData = await fetch (`${API_URL}/users/${userId}`)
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
  }, [User])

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
        setJsonError("Could not load deck visualization JSON.");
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


  const [visualize, setVisualize] = useState(false);
  const { likes, liked, toggleLike } = useLike(
    Number(post_id),
    post?.likes ?? 0,
    post?.liked_by_me ?? false
  );
  const trackInfo = {
    user: {
      name: User?.nickname ?? "unknown",
      avatarSrc: User?.profile_img_url ?? "beyonce.jpg",
    },
    socials: {
      likes,
      liked,
      onLike: toggleLike,
      // comments: post?.comments ?? 0,
      // shares: post?.shares ?? 0,
    },
    title: post?.transition_name ?? "",
    description: post?.description ?? "",
  };

  const artistProfileData = {
    profile: {
      name: User?.nickname ?? "uknwown",
      avatarSrc: User?.profile_img_url ?? "beyonce.jpg",
      followerCount: "11K",
    },
    moreFromArtist: {
      title: "More from this artist",
      transitions: otherPosts.filter((otherPosts) => otherPosts.id !== post?.id).map((item) => ({
      id: item.id,
      from: {
        name: item?.song_1.artist_name,
        imageSrc: item?.song_1.album_cover_img_url,
      },
      to: {
        name: item?.song_2.artist_name,
        imageSrc: item?.song_2.album_cover_img_url,
      },
      likes: item.likes ?? 0,
    }))
        },
      };
  

    if (notFound) {
      return (
        <Flex  height="stretch">
          <Text variant="h3">Post not found</Text>
        </Flex>
      );
    }


  return (
    <Flex
  direction="column"
  gap="md"
  className="pl-4 h-full min-h-0 overflow-y-hidden"
  height="stretch"
  width="stretch"
>
  <Widget padding="none" className="h-full overflow-hidden w-full">
    <Flex
      direction="column"
      width="stretch"
      height="stretch"
      className="min-h-0"
    >
  
      <ShowingTransition
        artists={songs.map((song) => ({
          name: song.artist_name,
          imageSrc: song.album_cover_img_url,
        }))}
        trackInfo={trackInfo}
        audioSrc={audioURL || undefined}
        audioRef={audioRef}
      />

      <Button
        onClick={() => setVisualize(!visualize)}
        variant="secondary"
        size="sm"
        className="relative z-10 ml-auto mr-4 mt-2"
      >
        {visualize ? "Back to Suggestions" : "Visualize"}
    </Button>


      {visualize ? (
        <Flex
          direction="column"
          justify="start"
          align="center"
          className="relative flex-1 min-h-0 overflow-hidden px-4 pt-0 pb-2 -mt-27"
        >
          {jsonLoading ? (
            <p className="text-sm text-subtitle">Loading deck visualization...</p>
          ) : jsonError ? (
            <p className="text-sm text-red-400">{jsonError}</p>
          ) : midiLog ? (
            <div className="w-full flex justify-center">
              <DJDeckVisualizer
                midiLog={midiLog}
                speed={1}
                audioRef={audioRef}
                startedAt={recordedAt}
                className="w-full"
              />
            </div>
          ) : (
            <p className="text-sm text-subtitle">
              No deck visualization available for this post.
            </p>
          )}
        </Flex>
      ) : (
        <ArtistProfileSection
          profile={artistProfileData.profile}
          moreFromArtist={artistProfileData.moreFromArtist}
        />
      )}
    </Flex>
  </Widget>
</Flex>
  );
}
