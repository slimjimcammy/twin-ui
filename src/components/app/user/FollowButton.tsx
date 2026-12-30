import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../../../config/api";
import Button from "../../ui/Button";
import { useAuth } from "../Auth/AuthContext";

export type FollowStatus = {
  followers: number;
  followed_by_me: boolean;
};

type FollowButtonProps = {
  userId: number;
  followed: boolean;
  onChange: (status: FollowStatus) => void;
};

/** Follows or unfollows someone. Hidden on yourself. */
export default function FollowButton({
  userId,
  followed,
  onChange,
}: FollowButtonProps) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  if (loading || user?.id === userId) return null;

  const handleClick = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/users/${userId}/follow`, {
        method: followed ? "DELETE" : "PUT",
        credentials: "include",
      });
      if (!res.ok) throw new Error(`Follow failed: ${res.status}`);
      const status: FollowStatus = await res.json();
      onChange(status);
    } catch (error) {
      console.error(error);
      alert("That could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Button
      variant={followed ? "primary" : "secondary"}
      size="md"
      className="mx-0 shrink-0 border border-solid border-line disabled:opacity-50 aria-pressed:text-light"
      disabled={saving}
      aria-pressed={followed}
      onClick={handleClick}
    >
      {followed ? "Following" : "Follow"}
    </Button>
  );
}
