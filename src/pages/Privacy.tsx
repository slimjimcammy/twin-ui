import { Flex } from "../components/layout/Flex";
import { Text } from "../components/ui/Text";

const SECTIONS = [
  {
    title: "Your account",
    text: "When you sign in with Google, Twin saves your name, email address and profile picture. Your email is never shown to other people. A cookie keeps you signed in for up to 7 days.",
  },
  {
    title: "What you post",
    text: "Your name, nickname, profile picture, transitions, audio, controller recordings, likes, comments and the people you follow are stored so Twin can show them. Anyone who visits the site can see your profile, your follower counts, your posts and your comments.",
  },
  {
    title: "How the site is used",
    text: "Twin uses PostHog to count page views, errors, and actions such as signing in, recording, posting, playing and liking. PostHog also receives basic details about your device and your approximate location. If you are signed in, these are linked to your Twin user number, not your name or email. PostHog does not set cookies here and does not record your screen.",
  },
];

export default function Privacy() {
  return (
    <Flex
      direction="column"
      gap="md"
      width="stretch"
      className="pl-md min-h-0 overflow-y-auto max-w-[720px]"
    >
      <Text variant="h1" font="header">
        Privacy
      </Text>
      {SECTIONS.map(({ title, text }) => (
        <Flex key={title} direction="column" gap="xs">
          <Text variant="h5">{title}</Text>
          <Text variant="p">{text}</Text>
        </Flex>
      ))}
    </Flex>
  );
}
