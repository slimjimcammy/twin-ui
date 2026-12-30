import Widget from "../../layout/Widget";
import { Flex } from "../../layout/Flex";
import { TransitionCover } from "./components/TransitionCover";
import { TransitionMeta } from "./components/TransitionMeta";
import { TransitionActions } from "./components/TransitionActions";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLike } from "./hooks/useLike";
import ShareDialog from "../share/ShareDialog";
import PostMenu from "../post/PostMenu";
import type { FeedPost, PostDetails } from "./types";

export interface TransitionProps {
  post: FeedPost;
  onEdited: (details: PostDetails) => void;
  onDeleted: () => void;
}

export default function Transition({ post, onEdited, onDeleted }: TransitionProps) {
  const navigate = useNavigate();
  const [shares, setShares] = useState(post.shares);
  const [sharing, setSharing] = useState(false);
  const like = useLike(post.id, post.likes, post.liked_by_me);
  const titledSongs = post.songs.filter((song) => song.title);
  const songPairs = [];
  for(let i = 0; i < titledSongs.length; i += 2) {
    songPairs.push(titledSongs.slice(i, i + 2));
  }
  return (
    <Widget className="group hover:cursor-pointer" height="stretch" variant="md">
      <Flex direction="column" height="stretch" className="relative w-full min-w-0" onClick={() => navigate(`/posts/${post.id}`)}>
        {/* Always the same height, so cards line up with 2, 3 or 4 songs */}
        <Flex direction="column" className="w-full aspect-[2/1] shrink-0 mb-4 rounded-t-md overflow-hidden">
          {songPairs.map((pair, index) => (
            <Flex direction="row" key={index} className="w-full flex-1 min-h-0">
              {pair.map((song, i) => (
                <TransitionCover
                  key={i}
                  src={song.album_cover_img_url}
                  title={song.title}
                  align={i === 0 ? "left" : "right"}
                />
              ))}
            </Flex>
          ))}
        </Flex>
        <TransitionMeta
          userId={post.user?.id}
          userAvatarSrc={post.user?.profile_img_url || "/beyonce.jpg"}
          userName={post.user?.nickname || "Unknown DJ"}
          name={post.transition_name}
          description={post.description ?? ""}
          menu={
            <PostMenu
              postId={post.id}
              ownerId={post.user?.id}
              details={post}
              onEdited={onEdited}
              onDeleted={onDeleted}
            />
          }
        />
        <TransitionActions
          likes={like.likes}
          liked={like.liked}
          onLike={like.toggleLike}
          comments={post.comments}
          shares={shares}
          onShare={() => setSharing(true)}
        />
      </Flex>
      {sharing && (
        <ShareDialog
          postId={post.id}
          title={post.transition_name || "A transition on Twin"}
          onShared={setShares}
          onClose={() => setSharing(false)}
        />
      )}
    </Widget>
  );
}
