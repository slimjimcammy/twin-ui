import GuidedTour, { type TourStep } from "../components/ui/GuidedTour";

const steps = [
  {
    targetId: "record-details",
    title: "Set up your transition",
    description: "Name your transition and select two to four tracks from the search results in the order you mix them. You can add a description, too.",
  },
  {
    targetId: "record-midi",
    title: "Connect your controller",
    description: "Plug in your controller, choose Connect MIDI and allow browser access. TwinDJ uses MIDI to track your knobs, faders and buttons.",
  },
  {
    targetId: "record-serato",
    title: "Record the audio",
    description: "In Serato, open the REC panel and start recording before you start MIDI capture in TwinDJ.",
  },
  {
    targetId: "record-capture",
    title: "Capture your moves",
    description: "Choose Start capture just before you mix. TwinDJ records your controller movements while Serato records the sound.",
  },
  {
    targetId: "record-stop",
    title: "Finish together",
    description: "When you finish mixing, choose Stop capture and stop Serato as close together as possible. Save the recording in Serato.",
  },
  {
    targetId: "record-audio",
    title: "Attach your MP3",
    description: "Export or convert the recording to MP3, then choose the file here. Keep the start and end intact for accurate timing.",
  },
  {
    targetId: "record-timing",
    title: "Check the timing",
    description: "TwinDJ estimates how many seconds passed between starting Serato and starting capture. Change this only if the estimate is off.",
  },
  {
    targetId: "record-post",
    title: "Post your transition",
    description: "Check your track order and audio, then choose Post transition to publish to the feed. You need to be signed in.",
  },
] satisfies [TourStep, ...TourStep[]];

export default function RecordTutorial({ onClose }: { onClose: () => void }) {
  return <GuidedTour scrollId="record-scroll" steps={steps} onClose={onClose} />;
}
