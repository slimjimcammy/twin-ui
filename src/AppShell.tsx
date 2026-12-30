import HorizontalNav from "./components/app/horizontal-nav/HorizontalNav";
import ButtonConsole from "./components/app/button-console/ButtonConsole";
import { Text } from "./components/ui/Text";
import { Flex } from "./components/layout/Flex";
import MobileNav from "./components/app/mobile-nav/MobileNav";
import { VerticalNav } from "./components/app/vertical-nav/VerticalNav";
import { ExploreIcon } from "./icons/ExploreIcon";
import { FollowIcon } from "./icons/FollowIcon";
import { ForumIcon } from "./icons/ForumIcon";
import { ProfileIcon } from "./icons/ProfileIcon";
import { RecordIcon } from "./icons/RecordIcon";
// import { SettingsIcon } from "./icons/SettingsIcon";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./components/app/Auth/AuthContext";
interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const navigate = useNavigate();
  const { isAuthenticated, logout, user } = useAuth();
  const openProfile = () => navigate(user ? `/profile/${user.id}` : "/login");
  return (
    <Flex
      direction="column"
      padding="md"
      height="screen"
      width="screen"
      gap="sm"
      className="h-dvh max-md:p-sm max-w-[1440px] mx-auto overflow-x-hidden"
      justify="between"
    >
      <HorizontalNav
        centerJustify="start"
        slotLeft={
          <div
            onClick={() => navigate("/")}
            style={{ cursor: "pointer" }}
          >
          <Text variant="h4" color="default" font="header">
            TWIN
          </Text>
          </div>
        }
        slotCenter={<></>}
        slotRight={
          <Flex direction="row" gap="md" align="center">
          <Link to="/privacy">
            <Text variant="caption" color="dimmed">
              Privacy
            </Text>
          </Link>
          {!isAuthenticated ? (
            <ButtonConsole
              variant="inline"
              orientation="horizontal"
              buttons={[
                {
                  children: (
                    <Text variant="caption" color="default" font="default">
                      Sign In
                    </Text>
                  ),
                  variant: "primary",
                  size: "sm",
                  onClick: () => navigate("/login"),
                },
               // {
               //   children: (
               //     <Text variant="caption" color="dark" font="default">
               //       Sign Up
               //     </Text>
               //   ),
               //   variant: "secondary",
               //   size: "sm",
               //   onClick: () => navigate("/login"),
             //   },
              ]}
            />
          ) : (
            <ButtonConsole
              variant="inline"
              orientation="horizontal"
              buttons={[
                {
                  children: (
                    <Text variant="caption" color="dark" font="default">
                      Logout
                    </Text>
                  ),
                  variant: "secondary",
                  size: "sm",
                  onClick: async () => {
                    await logout();
                    navigate("/");
                  },
                }
              ]}
            />
          )}
          </Flex>
        }
      />
      <Flex
        direction="row"
        height="stretch"
        padding="sm"
        className="h-full min-h-0 max-md:p-0"
      >
        <VerticalNav
          expanded={true}
          className="hidden md:flex"
          groups={[
            {
              label: "EXPLORE",
              actions: [
                {
                  icon: <ExploreIcon color="#F5F6FA" />,
                  label: "For You",
                  variant: "tertiary", 
                  onClick: () => navigate("/for-you")
                },
                {
                  icon: <FollowIcon color="#F5F6FA" />,
                  label: "Following",
                  variant: "tertiary",
                  onClick: () => navigate("/following"),
                },
                {
                  icon: <ForumIcon color="#F5F6FA" />,
                  label: "Forum",
                  tooltip: "Coming Soon",
                  variant: "tertiary",
                  disabled: true,
                },
              ],
            },
            {
              label: "ACCOUNT",
              actions: [
                {
                  icon: <RecordIcon color="#F5F6FA" />,
                  label: "Record",
                  variant: "tertiary",
                  onClick: () => navigate("/record"),
                },
                // {
                //   icon: <SettingsIcon color="#F5F6FA" />,
                //   label: "Settings",
                //   variant: "tertiary",
                //   disabled: true,
                // },
                {
                  icon: <ProfileIcon color="#F5F6FA" />,
                  label: "Profile",
                  variant: "tertiary",
                  onClick: openProfile,
                },
              ],
            },
          ]}
        />
        {children}
      </Flex>
      <MobileNav
        actions={[
          {
            icon: <ExploreIcon color="#F5F6FA" />,
            label: "For You",
            onClick: () => navigate("/for-you"),
          },
          {
            icon: <FollowIcon color="#F5F6FA" />,
            label: "Following",
            onClick: () => navigate("/following"),
          },
          {
            icon: <RecordIcon color="#F5F6FA" />,
            label: "Record",
            onClick: () => navigate("/record"),
          },
          {
            icon: <ProfileIcon color="#F5F6FA" />,
            label: "Profile",
            onClick: openProfile,
          },
        ]}
      />
    </Flex>
  );
}
