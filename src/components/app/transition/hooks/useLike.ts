import { useEffect, useRef, useState } from "react";
import { API_URL } from "../../../../config/api";
import { track } from "../../../../config/analytics";
import { useAuth } from "../../Auth/AuthContext";

type LikeStatus = {
  likes: number;
  liked_by_me: boolean;
};

/** Like state for one post, with a function that likes or unlikes it. */
export function useLike(postId: number, likes: number, likedByMe: boolean) {
  const { isAuthenticated } = useAuth();
  const [status, setStatus] = useState({ likes, liked: likedByMe });
  const savingRef = useRef(false);

  useEffect(() => {
    setStatus({ likes, liked: likedByMe });
  }, [postId, likes, likedByMe]);

  const toggleLike = async () => {
    if (!isAuthenticated) {
      alert("Please sign in to like transitions.");
      return;
    }
    if (savingRef.current) return;

    savingRef.current = true;
    try {
      const res = await fetch(`${API_URL}/posts/${postId}/like`, {
        method: status.liked ? "DELETE" : "PUT",
        credentials: "include",
      });
      if (res.status === 401) {
        alert("Your login has expired. Please sign in again.");
        return;
      }
      if (!res.ok) throw new Error(`Like failed: ${res.status}`);
      const saved: LikeStatus = await res.json();
      setStatus({ likes: saved.likes, liked: saved.liked_by_me });
      if (saved.liked_by_me) track("transition_liked");
    } catch (error) {
      console.error(error);
      alert("Your like could not be saved. Please try again.");
    } finally {
      savingRef.current = false;
    }
  };

  return { ...status, toggleLike };
}
