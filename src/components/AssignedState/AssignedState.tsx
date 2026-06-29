import { type RefObject } from "react";
import { type ClaimedCode } from "../../api";
import "./AssignedState.css";

interface Props {
  code: ClaimedCode;
  error: string | null;
  onMarkUsed: () => void;
  codeRef: RefObject<HTMLDivElement | null>;
}

export default function AssignedState({
  code,
  error,
  onMarkUsed,
  codeRef,
}: Props) {
  return (
    <div className="state-content">
      {error && (
        <div className="inline-error" role="alert">
          <span aria-hidden="true">⚠</span> {error}
        </div>
      )}
      <p className="label">Your promo code</p>
      <div
        className="code-display"
        ref={codeRef}
        tabIndex={-1}
        role="text"
        aria-label={`Promo code: ${code.code}`}
      >
        {code.code}
      </div>
      <p className="hint">Copy this code and enter it at checkout.</p>
      <button className="btn btn-secondary" onClick={onMarkUsed}>
        Mark as used
      </button>
    </div>
  );
}
