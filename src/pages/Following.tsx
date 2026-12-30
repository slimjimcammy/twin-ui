import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../components/app/Auth/AuthContext";
import TransitionGrid from "../components/app/transition/TransitionGrid";
import type { FeedPost } from "../components/app/transition/types";
import { Flex } from "../components/layout/Flex";
import { Text } from "../components/ui/Text";
import { API_URL } from "../config/api";

/** Newest transitions from the people you follow. */
export default function Following() {
  const { isAuthenticated, loading } = useAuth();
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(`${API_URL}/feed?following=true`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error(`Failed to load posts: ${res.status}`);
        const data: FeedPost[] = await res.json();
        if (cancelled) return;
        setPosts(data);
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
  }, [isAuthenticated]);

  return (
    <Flex
      direction="column"
      gap="md"
      height="stretch"
      width="stretch"
      className="md:pl-4 min-h-0 min-w-0 overflow-y-auto"
    >
      <Text variant="h1" font="header" className="max-md:text-2xl">
        Following
      </Text>
      {!loading && !isAuthenticated ? (
        <Text>
          <Link to="/login" className="underline">
            Sign in
          </Link>{" "}
          to see transitions from people you follow.
        </Text>
      ) : status === "loading" ? (
        <Text>Loading transitions...</Text>
      ) : status === "error" ? (
        <Text>Could not load transitions. Please refresh the page.</Text>
      ) : posts.length === 0 ? (
        <Text>
          Nothing here yet. Open someone's page from{" "}
          <Link to="/for-you" className="underline">
            For You
          </Link>{" "}
          and follow them to see their transitions.
        </Text>
      ) : (
        <TransitionGrid posts={posts} onPostsChange={setPosts} />
      )}
    </Flex>
  );
}
