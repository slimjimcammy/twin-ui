import Widget from "../../layout/Widget";
import { Flex } from "../../layout/Flex";
import { TransitionCover } from "./components/TransitionCover";
import { TransitionMeta } from "./components/TransitionMeta";
import { TransitionActions } from "./components/TransitionActions";
import { useNavigate } from "react-router-dom";
import { useLike } from "./hooks/useLike";
export interface TransitionProps {
  postId: number;
  songs: {
    album_cover_img_url: string | null;
    title: string;
  }[];
  userAvatarSrc: string;
  userName: string;
  name?: string | null;
  description: string;
  likes: number;
  likedByMe: boolean;
  // comments: number;
  // shares: number;
}

export default function Transition({
  postId,
  songs,  
  userAvatarSrc,
  userName,
  name,
  description,
  likes,
  likedByMe,
  // comments,
  // shares,
}: TransitionProps) {
  const navigate = useNavigate();
  const like = useLike(postId, likes, likedByMe);
  const titledSongs = songs.filter((song) => song.title);
  const songPairs = [];
  for(let i = 0; i < titledSongs.length; i += 2) {
    songPairs.push(titledSongs.slice(i, i + 2));
  }
  return (
    <Widget className="group hover:cursor-pointer" height="stretch" variant="md">
      <Flex direction="column" height="stretch" className="relative w-full min-w-0" onClick={() => navigate(`/posts/${postId}`)}>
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
          userAvatarSrc={userAvatarSrc}
          userName={userName}
          name={name}
          description={description}
        />
        <TransitionActions
          likes={like.likes}
          liked={like.liked}
          onLike={like.toggleLike}
          // comments={comments}
          // shares={shares}
        />
      </Flex>
    </Widget>
  );
}
