import { type RefObject } from "react";
import Button from "../Button/Button";
import StatusIcon from "../StatusIcon/StatusIcon";

interface Props {
  code: string;
  onReset: () => void;
  messageRef: RefObject<HTMLDivElement | null>;
}

export default function UsedState({ code, onReset, messageRef }: Props) {
  return (
    <div
      className="state-content"
      ref={messageRef}
      tabIndex={-1}
      role="status"
      aria-live="polite"
    >
      <StatusIcon variant="success" />
      <h2>Code marked as used</h2>
      <p className="hint">
        <strong>{code}</strong> has been consumed and removed from the pool.
      </p>
      <Button variant="outline" onClick={onReset}>
        Get another code
      </Button>
    </div>
  );
}
