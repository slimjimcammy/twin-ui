import { useId, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "../cn";
import Widget from "../layout/Widget";
import { Text } from "./Text";

interface TooltipProps {
  label?: string;
  children: (trigger: HTMLAttributes<HTMLElement>) => ReactNode;
}

export default function Tooltip({ label, children }: TooltipProps) {
  const id = useId();
  const position = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  if (!label || typeof document === "undefined") return children({});

  // Move only the overlay while the pointer travels across the trigger.
  function show(x: number, y: number) {
    if (!position.current) return;
    position.current.style.left = `${x + 14}px`;
    position.current.style.top = `${Math.max(8, y - 36)}px`;
    setVisible(true);
  }

  function showBeside(trigger: HTMLElement) {
    const rect = trigger.getBoundingClientRect();
    show(rect.right, rect.top + rect.height / 2 + 22);
  }

  const follow = (event: React.MouseEvent) => show(event.clientX, event.clientY);
  const hide = () => setVisible(false);

  return (
    <>
      {children({
        "aria-describedby": id,
        onMouseEnter: follow,
        onMouseMove: follow,
        onMouseLeave: hide,
        onFocus: ({ currentTarget }) => {
          if (currentTarget.matches(":focus-visible")) showBeside(currentTarget);
        },
        onBlur: hide,
        onKeyDown: (event) => {
          if (event.key === "Escape") hide();
        },
        onClick: (event) => {
          if (event.detail) follow(event);
          else showBeside(event.currentTarget);
        },
      })}
      {createPortal(
        <div
          ref={position}
          id={id}
          role="tooltip"
          className={cn(
            "pointer-events-none fixed z-50 transition-opacity duration-150 motion-reduce:transition-none",
            visible ? "opacity-100" : "opacity-0"
          )}
        >
          <Widget variant="md" glow="light" width="fit" className="bg-primary px-sm py-xs">
            <Text variant="caption" className="whitespace-nowrap">
              {label}
            </Text>
          </Widget>
        </div>,
        document.body
      )}
    </>
  );
}
