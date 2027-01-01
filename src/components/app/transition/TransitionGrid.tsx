import { cn } from "../../cn";
import { Grid, type GridProps } from "../../layout/Grid";
import Transition from "./Transition";
import type { FeedPost } from "./types";

type TransitionGridProps = {
  posts: FeedPost[];
  onPostsChange: React.Dispatch<React.SetStateAction<FeedPost[]>>;
  className?: GridProps["className"];
};

/** Post cards in columns. Edits and deletes update the list in place. */
export default function TransitionGrid({
  posts,
  onPostsChange,
  className,
}: TransitionGridProps) {
  return (
    <Grid
      cols="three"
      spacing="md"
      align="start"
      className={cn("content-start", className)}
    >
      {posts.map((post) => (
        <Transition
          key={post.id}
          post={post}
          onEdited={(details) =>
            onPostsChange((current) =>
              current.map((p) => (p.id === post.id ? { ...p, ...details } : p))
            )
          }
          onDeleted={() =>
            onPostsChange((current) => current.filter((p) => p.id !== post.id))
          }
        />
      ))}
    </Grid>
  );
}
