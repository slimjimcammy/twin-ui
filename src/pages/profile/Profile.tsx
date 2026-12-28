import { Flex } from "../../components/layout/Flex";
import Widget from "../../components/layout/Widget";
import { Text } from "../../components/ui/Text";
import { ProfileCard } from "../view-transition/components/ProfileCard";
import { useParams } from "react-router-dom";
import Transition from "../../components/app/transition/Transition";
import { Grid } from "../../components/layout/Grid";
import { useEffect, useState } from "react";
import { useAuth } from "../../components/app/Auth/AuthContext";
import Button from "../../components/ui/Button";
import FileInput from "../../components/ui/FileInput";
import { API_URL } from "../../config/api";

export interface User{
    id: number,
    email: string,
    password: string,
    join_date: string,
    first_name: string,
    last_name: string,
    profile_img_url: string,
    role: string,
    nickname: string,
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

export interface Comments {
  id: number,
  parent_comment_id: number,
  user_id: number,
  post_id: number,
  content: string,
  comment_date: string,
}

type PostWithSongs = {
  post: Post;
  songs: Song[];
}

export default function Profile() {
  const { userID } = useParams<{userID: string}>();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  //const [posts, setPosts] = useState<Post[]>([]);
  const [PostWithSongs, setPostWithSongs] = useState<PostWithSongs[]>([]);
  const [nicknameInput, setNicknameInput] = useState("");
  const [selectedPfpFile, setSelectedPfpFile] = useState<File | null>(null);
  const [pfpPreviewUrl, setPfpPreviewUrl] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const isOwnProfile = currentUser?.id === Number(userID);

  const handleSaveNickname = async () => {
    try {
      setSavingProfile(true);

      const res = await fetch(`${API_URL}/me`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nickname: nicknameInput,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to update nickname");
      }

      const updatedUser = await res.json();
      setUser(updatedUser);
    } catch (error) {
      console.error("Failed to save nickname", error);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleProfilePictureUpload = async () => {
  console.log("upload clicked", selectedPfpFile);
    if (!selectedPfpFile) {
      console.log("no file selected");
      return;
    }
    try {
      setSavingProfile(true);
      const createUploadRes = await fetch(`${API_URL}/uploads/pfp`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          filename: selectedPfpFile.name,
          content_type: selectedPfpFile.type,
        }),
      });

      if (!createUploadRes.ok) {
        throw new Error("Failed to create profile picture upload");
      }

      const uploadData = await createUploadRes.json();

      const s3UploadRes = await fetch(uploadData.upload_url, {
        method: "PUT",
        headers: {
          "Content-Type": selectedPfpFile.type,
        },
        body: selectedPfpFile,
      });

      if (!s3UploadRes.ok) {
        throw new Error("Failed to upload file to S3");
      }

      const completeRes = await fetch(`${API_URL}/uploads/pfp/complete`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          s3_key: uploadData.s3_key,
        }),
      });

      if (!completeRes.ok) {
        throw new Error("Failed to save profile picture in database");
      }

      const completeData = await completeRes.json();

      setUser((prev) =>
        prev
          ? {
              ...prev,
              profile_img_url: completeData.profile_img_url,
            }
          : prev
      );

      setSelectedPfpFile(null);
    } catch (error) {
      console.error("Failed to upload profile picture", error);
    } finally {
      setSavingProfile(false);
    }
  };

  // Show the chosen photo before it is uploaded.
  useEffect(() => {
    if (!selectedPfpFile) return;
    const url = URL.createObjectURL(selectedPfpFile);
    setPfpPreviewUrl(url);
    return () => {
      setPfpPreviewUrl(null);
      URL.revokeObjectURL(url);
    };
  }, [selectedPfpFile]);

  useEffect(() => {
    const fetchData = async () => {
      console.log(user?.id)
      if (!userID) return;
      const user_id = Number(userID);
      console.log(user_id);
      try {
        const userResult = await fetch(`${API_URL}/users/${user_id}`);
        const userData = await userResult.json();
        if(!userResult.ok || !userData) {
          setUser(null);
          return;
        }
        setUser(userData)
        setNicknameInput(userData.nickname || "");

        const postResult = await fetch(`${API_URL}/posts/${user_id}`, { credentials: "include" });
        const posts: Post[] = await postResult.json();
        {/* need to change post backend to store more songs */}
        const postAndSongs = await Promise.all(
          posts.map(async (post) => {
            const songIDs = [
              post.song_1_id,
              post.song_2_id,
              post.song_3_id,
              post.song_4_id,
            ].filter((id): id is number => id !== null && id !== undefined);

            const songPromises = songIDs.map((id) =>
              fetch(`${API_URL}/songs/${id}`).then((res) => res.json())
            );

            const songs = await Promise.all(songPromises);

            return { post, songs };
          })
        );
        setPostWithSongs(postAndSongs)
        // const userPosts = await postResult.json();
        // setPosts(userPosts)
      } catch (error) {
        console.error("failed to get user data", error);
      }
    };
    fetchData();
  }, [userID])

  if (!user) return <Text> User not Found, Please Login</Text>
  // TODO: will eventually need state fetched from DB by handle name
  //            -- hardcode for now
  //   const [avatarSrc, setAvatarSrc] = useState("/beyonce.jpg");
  //   const [followerCount, setFollowerCount] = useState("1000");

  const avatarSrc = "/beyonce.jpg";
  const followerCount = "1000";

  return (
    <Flex
      direction="row"
      gap="md"
      height="stretch"
      width="stretch"
      align="start"
      className="pl-md min-h-0"
    >
      <Widget
        direction="column"
        gap="md"
        className="w-[320px] min-w-[280px] h-fit self-start"
        padding="md"
        justify="start"
        align="stretch"
      >
      <Flex direction="column" gap="md" width="stretch" className="min-w-0">
        <Flex direction="column" align="center" className="mb-4">
          <ProfileCard
            name={`${user?.nickname}`}
            avatarSrc={pfpPreviewUrl || user?.profile_img_url || avatarSrc}
            followerCount={followerCount}
          />
        </Flex>

        {isOwnProfile && (
          <Flex
            direction="column"
            gap="sm"
            width="stretch"
            align="center"
            className="pt-4"
          >
            <Text variant="p" className="mt-2">
              Edit nickname
            </Text>
            <input
              type="text"
              value={nicknameInput}
              onChange={(e) => setNicknameInput(e.target.value)}
              className="w-[220px] rounded-md px-3 py-2 bg-[#111] border border-[#333] text-white"
            />

            <Button
              onClick={handleSaveNickname}
              variant="secondary"
              size="sm"
              disabled={savingProfile}
            >
              Save nickname
            </Button>

                <FileInput
                  label="Upload profile picture"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    console.log("selected file:", file);
                    setSelectedPfpFile(file);
                  }}
                  valueLabel={selectedPfpFile?.name}
                  buttonProps={{
                    variant: "secondary",
                    size: "sm",
                  }}
                />
                
            <Button
              onClick={handleProfilePictureUpload}
              variant="secondary"
              size="sm"
              disabled={!selectedPfpFile || savingProfile}
              className="disabled:opacity-40 disabled:pointer-events-none"
            >
              Upload profile picture
            </Button>

          </Flex>
        )}
      </Flex>
      </Widget>
      <Widget padding="md" className="flex-1 min-w-0 h-full">
        <Flex
          direction="column"
          gap="md"
          align="center"
          width="stretch"
          className="text-center"
        >
          <Text variant="h3">My sets</Text>
          <Widget height="stretch" className={`flex-1 min-h-0 w-full max-w-[440px] ${PostWithSongs.length === 0 ? "border-0" : ""}`} padding="md" >
            <Grid
              cols="one"
              spacing="md"
              className="flex-1 min-h-0 overflow-y-auto"
            >
              {PostWithSongs.length == 0 ? (
                <Text>No sets recorded.</Text>
              ) :
              (PostWithSongs.map(({post, songs}) => (
                <Transition
                  key={post.id}
                  postId={post.id}
                  songs={songs}
                  userAvatarSrc={user?.profile_img_url || avatarSrc}
                  userName={`${user.nickname}`}
                  name={post.transition_name}
                  description={post.description}
                  likes={post.likes}
                  likedByMe={post.liked_by_me}
                  // comments={0}
                  // shares={post.shares}
                />
              )))}
            </Grid>
          </Widget>
        </Flex>
      </Widget>
    </Flex>
  );
}
