import { type RefObject } from "react";
import Button from "../Button/Button";
import StatusIcon from "../StatusIcon/StatusIcon";

interface Props {
  message: string | null;
  onReset: () => void;
  messageRef: RefObject<HTMLDivElement | null>;
}

export default function ErrorState({ message, onReset, messageRef }: Props) {
  return (
    <div className="state-content" ref={messageRef} tabIndex={-1} role="alert">
      <StatusIcon variant="error" />
      <h2>Something went wrong</h2>
      <p className="hint">{message}</p>
      <Button variant="outline" onClick={onReset}>
        Try again
      </Button>
    </div>
  );
}
