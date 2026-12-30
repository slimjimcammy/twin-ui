import { useExtractColors } from "react-extract-colors";

const BACKGROUND = "#05070a";

/** A background that glows with the main colors of two covers. */
export function useCoverGradient(
  fromSrc: string | null | undefined,
  toSrc: string | null | undefined
) {
  const from = useExtractColors(fromSrc ?? "", { format: "hex" });
  const to = useExtractColors(toSrc ?? "", { format: "hex" });
  // The colors of the last cover stay around, so ignore them without one.
  const fromColor = (fromSrc && from.dominantColor) || "transparent";
  const toColor = (toSrc && to.dominantColor) || "transparent";

  return {
    backgroundImage: [
      `radial-gradient(ellipse at top left, ${fromColor} 0%, transparent 60%)`,
      `radial-gradient(ellipse at top right, ${toColor} 0%, transparent 60%)`,
    ].join(", "),
    backgroundColor: BACKGROUND,
  };
}
