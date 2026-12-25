import { useEffect, useState } from "react";
import { Text } from "../components/ui/Text";
import { Grid } from "../components/layout/Grid";
import Widget from "../components/layout/Widget";
import { Flex } from "../components/layout/Flex";
import Transition from "../components/app/transition/Transition";
import TextInput from "../components/ui/TextInput";
import { RightArrowIcon } from "../icons/RightArrowIcon";
import { API_URL } from "../config/api";

type FeedPost = {
  id: number;
  description: string | null;
  likes: number;
  shares: number;
  comments: number;
  user: { nickname: string | null; profile_img_url: string | null } | null;
  songs: { title: string; album_cover_img_url: string | null }[];
};

export default function ForYou() {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;

    const loadPosts = async () => {
      try {
        const res = await fetch(`${API_URL}/feed`);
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

    loadPosts();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Flex
      direction="column"
      gap="md"
      className="pl-4 h-full min-h-0"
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
        <Flex direction="row" align="center" gap="sm">
          <TextInput
            label="Base"
            required
            placeholder="Search..."
            padding="sm"
          />
          <div className="mt-lg">
            <RightArrowIcon size={20} color="#F5F6FA" />
          </div>
          <TextInput
            label="Twin"
            required
            placeholder="Search..."
            padding="sm"
          />
        </Flex>
      </Flex>

      <Widget height="stretch" className="flex-1 min-h-0" padding="md">
        {status === "loading" ? (
          <Text>Loading transitions...</Text>
        ) : status === "error" ? (
          <Text>Could not load transitions. Please refresh the page.</Text>
        ) : posts.length === 0 ? (
          <Text>No transitions yet. Record the first one!</Text>
        ) : (
          <Grid
            cols="three"
            spacing="md"
            className="flex-1 min-h-0 overflow-y-auto"
          >
            {posts.map((post) => (
              <Transition
                key={post.id}
                postId={post.id}
                songs={post.songs.map((song) => ({
                  title: song.title,
                  album_cover_img_url: song.album_cover_img_url,
                }))}
                userAvatarSrc={post.user?.profile_img_url || "/beyonce.jpg"}
                userName={post.user?.nickname || "Unknown DJ"}
                description={post.description ?? ""}
                likes={post.likes}
                comments={post.comments}
                shares={post.shares}
              />
            ))}
          </Grid>
        )}
      </Widget>
    </Flex>
  );
}
