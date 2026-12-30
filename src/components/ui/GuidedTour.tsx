import { useId, useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Flex } from "../layout/Flex";
import Widget from "../layout/Widget";
import Button from "./Button";
import { Text } from "./Text";

export interface TourStep {
  targetId: string;
  title: string;
  description: string;
}

interface GuidedTourProps {
  scrollId: string;
  steps: readonly [TourStep, ...TourStep[]];
  onClose: () => void;
}

export default function GuidedTour({ steps, scrollId, onClose }: GuidedTourProps) {
  const titleId = useId();
  const [index, setIndex] = useState(0);
  const { targetId, title, description } = steps[index];
  const dialog = useRef<HTMLDialogElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const last = index === steps.length - 1;

  useLayoutEffect(() => {
    const modal = dialog.current!;
    const scroll = document.getElementById(scrollId);
    if (!scroll) return;
    const start = scroll.scrollTop;
    modal.showModal();
    return () => {
      modal.close();
      scroll.scrollTop = start;
    };
  }, [scrollId]);

  useLayoutEffect(() => {
    const element = document.getElementById(targetId);
    const scroll = document.getElementById(scrollId);
    if (!element || !scroll) {
      onClose();
      return;
    }
    const panel = card.current!;
    const hole = spot.current!;
    const layout = () => {
      const viewport = scroll.getBoundingClientRect();
      const bounds = element.getBoundingClientRect();
      const { width, height } = panel.getBoundingClientRect();
      const gap = 16;
      const inset = 6;
      const leftRoom = bounds.left >= width + gap * 2;
      const rightRoom = innerWidth - bounds.right >= width + gap * 2;
      const beside = leftRoom || rightRoom;
      // Reserve space below the highlighted area for the card on narrow screens.
      const limit = beside ? viewport.bottom : Math.min(viewport.bottom, innerHeight - height - gap * 2);
      const center = (viewport.top + limit) / 2;
      scroll.scrollTop += bounds.top + bounds.height / 2 - center;
      const rect = element.getBoundingClientRect();
      const top = Math.max(viewport.top, rect.top - inset);
      const bottom = Math.min(viewport.bottom, rect.bottom + inset);
      Object.assign(hole.style, {
        left: `${rect.left - inset}px`, top: `${top}px`,
        width: `${rect.width + inset * 2}px`, height: `${bottom - top}px`,
      });
      const x = leftRoom ? rect.left - width - gap : rightRoom ? rect.right + gap : (innerWidth - width) / 2;
      const y = beside ? (top + bottom - height) / 2
        : bottom + gap + height <= innerHeight - gap ? bottom + gap
        : top >= height + gap * 2 ? top - height - gap : innerHeight - height - gap;
      panel.style.left = `${x}px`;
      panel.style.top = `${Math.max(gap, Math.min(y, innerHeight - height - gap))}px`;
    };
    layout();
    const observer = new ResizeObserver(layout);
    [scroll, element, panel].forEach(el => observer.observe(el));
    window.addEventListener("resize", layout);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", layout);
    };
  }, [targetId, scrollId, onClose]);

  return (
    <dialog ref={dialog} aria-labelledby={titleId} onCancel={onClose}
      className="fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none overflow-hidden bg-transparent backdrop:bg-transparent">
      <div ref={spot} className="absolute rounded-lg ring-1 ring-light/60 shadow-spotlight" />
      <div ref={card} className="absolute w-[min(20rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-auto">
        <Widget direction="column" gap="sm" padding="md" glow="light" className="bg-primary">
          <Flex align="center" justify="between">
            <Text variant="caption" color="dimmed">Step {index + 1} of {steps.length}</Text>
            <Button type="button" align="none" size="centeredSm" aria-label="Close tutorial" onClick={onClose}>
              <X size={16} className="text-subtitle" />
            </Button>
          </Flex>
          <div aria-live="polite" aria-atomic="true">
            <div id={titleId}><Text variant="h5" font="header">{title}</Text></div>
            <Text variant="p2" color="dimmed" className="mt-xs">{description}</Text>
          </div>
          <Flex justify="between" className="mt-sm">
            <Button type="button" size="sm" disabled={!index}
              align="none" className="text-light disabled:opacity-40 disabled:cursor-default"
              onClick={() => setIndex(index - 1)}>Previous</Button>
            <Button type="button" size="sm" align="none" variant="secondary"
              onClick={() => last ? onClose() : setIndex(index + 1)}>{last ? "Done" : "Next"}</Button>
          </Flex>
        </Widget>
      </div>
    </dialog>
  );
}
