import { type RefObject } from "react";
import Button from "../Button/Button";
import StatusIcon from "../StatusIcon/StatusIcon";

interface Props {
  onReset: () => void;
  messageRef: RefObject<HTMLDivElement | null>;
}

export default function EmptyState({ onReset, messageRef }: Props) {
  return (
    <div
      className="state-content"
      ref={messageRef}
      tabIndex={-1}
      role="status"
      aria-live="polite"
    >
      <StatusIcon variant="warning" />
      <h2>No codes available</h2>
      <p className="hint">
        All codes have been claimed. Please check back later.
      </p>
      <Button variant="outline" onClick={onReset}>
        Try again
      </Button>
    </div>
  );
}
