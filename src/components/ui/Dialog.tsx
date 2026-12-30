import { useEffect, useRef } from "react";
import { Text } from "./Text";

type DialogProps = {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
};

/** A pop-up window over the page. Render it only while it should be open. */
export default function Dialog({ title, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // Dialogs can sit inside clickable cards, so keep their clicks here.
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === ref.current) onClose();
      }}
      className="m-auto w-[calc(100vw-32px)] max-w-[420px] rounded-lg border border-line bg-primary text-light cursor-default backdrop:bg-black/70"
    >
      <div className="flex flex-col gap-md p-6">
        <Text variant="h4" font="header">
          {title}
        </Text>
        {children}
      </div>
    </dialog>
  );
}
