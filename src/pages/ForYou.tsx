import { useEffect, useState } from "react";
import { Text } from "../components/ui/Text";
import Widget from "../components/layout/Widget";
import { Flex } from "../components/layout/Flex";
import TransitionGrid from "../components/app/transition/TransitionGrid";
import type { FeedPost } from "../components/app/transition/types";
import TextInput from "../components/ui/TextInput";
import { RightArrowIcon } from "../icons/RightArrowIcon";
import { API_URL } from "../config/api";

export default function ForYou() {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [base, setBase] = useState("");
  const [twin, setTwin] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;

    const loadPosts = async () => {
      try {
        const filters = new URLSearchParams({ base, twin });
        const res = await fetch(`${API_URL}/feed?${filters}`, {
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

    // Wait for a pause in typing before searching.
    const timer = window.setTimeout(loadPosts, base || twin ? 300 : 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [base, twin]);

  return (
    <Flex
      direction="column"
      gap="md"
      className="md:pl-4 h-full min-h-0"
      height="stretch"
      width="stretch"
    >
      <Flex direction="row" align="center" justify="between">
        <Text
          variant="h1"
          color="default"
          font="header"
          className="hidden sm:block"
        >
          Explore
        </Text>
        <Flex direction="row" align="center" gap="sm" className="max-sm:w-full">
          <TextInput
            label="Base"
            placeholder="Mixing from..."
            value={base}
            onChange={(e) => setBase(e.target.value)}
            padding="sm"
            width="stretch"
            className="flex-1 min-w-0"
          />
          <div className="mt-lg">
            <RightArrowIcon size={20} color="#F5F6FA" />
          </div>
          <TextInput
            label="Twin"
            placeholder="Mixing into..."
            value={twin}
            onChange={(e) => setTwin(e.target.value)}
            padding="sm"
            width="stretch"
            className="flex-1 min-w-0"
          />
        </Flex>
      </Flex>

      <Widget height="stretch" className="flex-1 min-h-0" padding="md">
        {status === "loading" ? (
          <Text>Loading transitions...</Text>
        ) : status === "error" ? (
          <Text>Could not load transitions. Please refresh the page.</Text>
        ) : posts.length === 0 ? (
          <Text>
            {base.trim() || twin.trim()
              ? "No transitions match your search."
              : "No transitions yet. Record the first one!"}
          </Text>
        ) : (
          <TransitionGrid
            posts={posts}
            onPostsChange={setPosts}
            className="flex-1 min-h-0 overflow-y-auto"
          />
        )}
      </Widget>
    </Flex>
  );
}
