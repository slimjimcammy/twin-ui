import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Flex } from "../../components/layout/Flex";
import Widget from "../../components/layout/Widget";
import Button from "../../components/ui/Button";
import { Text } from "../../components/ui/Text";
import TransitionGrid from "../../components/app/transition/TransitionGrid";
import FollowButton from "../../components/app/user/FollowButton";
import { useCoverGradient } from "../../components/app/transition/hooks/useCoverGradient";
import type { FeedPost } from "../../components/app/transition/types";
import { useAuth } from "../../components/app/Auth/AuthContext";
import { API_URL } from "../../config/api";
import EditProfileDialog from "./EditProfileDialog";

export interface User{
    id: number,
    join_date: string,
    first_name: string | null,
    last_name: string | null,
    profile_img_url: string | null,
    nickname: string | null,
    followers: number,
    following: number,
    followed_by_me: boolean,
}
export interface Song{
  id: number,
  soundcloud_song_id: number,
  title: string,
  artist_name: string,
  album_cover_img_url: string,
}

export interface Post {
  id: number,
  user_id: number,
  transition_name: string | null,
  transition_audio_url: string,
  transition_json_summary_url: string,
  post_date: string,
  likes: number,
  liked_by_me: boolean,
  shares: number,
  description: string,
  song_1_id: number | null,
  song_2_id: number | null,
  song_3_id?: number | null,
  song_4_id?: number | null,
}

/** Anyone's page: who they are and their transitions. Yours can be edited. */
export default function Profile() {
  const { userID } = useParams<{ userID: string }>();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [editing, setEditing] = useState(false);
  // The header takes its colors from the newest transition.
  const covers = posts[0]?.songs.map((song) => song.album_cover_img_url) ?? [];
  const gradient = useCoverGradient(covers[0], covers[covers.length - 1]);
  const isOwnProfile = currentUser?.id === Number(userID);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setEditing(false);

    const load = async () => {
      try {
        const [userRes, postsRes] = await Promise.all([
          fetch(`${API_URL}/users/${userID}`, { credentials: "include" }),
          fetch(`${API_URL}/feed?user_id=${userID}&limit=100`, {
            credentials: "include",
          }),
        ]);
        if (cancelled) return;
        // 422 means the address has something other than a number in it.
        if (userRes.status === 404 || userRes.status === 422) {
          setStatus("missing");
          return;
        }
        if (!userRes.ok || !postsRes.ok) throw new Error("Failed to load profile");
        const [userData, postsData] = await Promise.all([
          userRes.json(),
          postsRes.json(),
        ]);
        if (cancelled) return;
        setUser(userData);
        setPosts(postsData);
        setStatus("ready");
      } catch (error) {
        console.error(error);
        if (!cancelled) setStatus("error");
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [userID]);

  if (status !== "ready" || !user) {
    return (
      <div className="md:pl-md">
        <Text>
          {status === "missing"
            ? "This person could not be found."
            : status === "error"
              ? "Could not load this page. Please refresh to try again."
              : "Loading profile..."}
        </Text>
      </div>
    );
  }

  const name = user.nickname || "Unknown DJ";
  const joined = new Date(user.join_date).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const handleSaved = (changes: Partial<User>) => {
    setUser({ ...user, ...changes });
    // The cards show the name and picture too.
    setPosts((current) =>
      current.map((post) =>
        post.user ? { ...post, user: { ...post.user, ...changes } } : post
      )
    );
    setEditing(false);
  };

  return (
    <Flex
      direction="column"
      gap="md"
      height="stretch"
      width="stretch"
      className="md:pl-md min-h-0 min-w-0 overflow-y-auto"
    >
      <Widget
        direction="row"
        align="center"
        className="shrink-0 flex-wrap gap-md md:gap-lg p-4 md:p-6"
        style={{
          ...gradient,
          // Darken bright covers, so the text stays readable.
          backgroundImage: `linear-gradient(rgb(5 7 10 / 35%), rgb(5 7 10 / 35%)), ${gradient.backgroundImage}`,
        }}
      >
        <img
          src={user.profile_img_url || "/beyonce.jpg"}
          alt=""
          className="w-[80px] h-[80px] md:w-[128px] md:h-[128px] rounded-full object-cover shrink-0"
        />
        <div className="flex flex-1 flex-col gap-xs min-w-0">
          <Text variant="h2" font="header" className="truncate max-md:text-2xl">
            {name}
          </Text>
          <Text>
            {posts.length} {posts.length === 1 ? "transition" : "transitions"} ·{" "}
            {user.followers} {user.followers === 1 ? "follower" : "followers"} ·{" "}
            {user.following} following
          </Text>
          <Text variant="caption">
            Joined {joined}
          </Text>
        </div>
        {isOwnProfile && (
          <Button
            variant="secondary"
            size="md"
            className="mx-0"
            onClick={() => setEditing(true)}
          >
            Edit profile
          </Button>
        )}
        <FollowButton
          userId={user.id}
          followed={user.followed_by_me}
          onChange={(status) => setUser({ ...user, ...status })}
        />
      </Widget>

      <Text variant="h4" font="header">
        Transitions
      </Text>
      {posts.length === 0 ? (
        <Text color="dimmed">
          {isOwnProfile
            ? "You haven't posted any transitions yet."
            : `${name} hasn't posted any transitions yet.`}
        </Text>
      ) : (
        <TransitionGrid posts={posts} onPostsChange={setPosts} />
      )}

      {editing && (
        <EditProfileDialog
          user={user}
          onClose={() => setEditing(false)}
          onSaved={handleSaved}
        />
      )}
    </Flex>
  );
}
