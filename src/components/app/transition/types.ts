/** A post with everything a card needs, as the backend's /feed returns it. */
export type FeedPost = {
  id: number;
  transition_name: string | null;
  description: string | null;
  likes: number;
  liked_by_me: boolean;
  comments: number;
  shares: number;
  user: {
    id: number;
    nickname: string | null;
    profile_img_url: string | null;
  } | null;
  songs: { title: string; album_cover_img_url: string | null }[];
};

/** The parts of a post its owner can change. */
export type PostDetails = Pick<FeedPost, "transition_name" | "description">;
