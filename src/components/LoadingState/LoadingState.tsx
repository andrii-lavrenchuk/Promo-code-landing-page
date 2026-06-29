import "./LoadingState.css";

export default function LoadingState({ label }: { label: string }) {
  return (
    <div
      className="state-content"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="spinner" aria-hidden="true" />
      <p className="loading-text">{label}</p>
    </div>
  );
}
