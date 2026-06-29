import "./StatusIcon.css";

type Variant = "success" | "warning" | "error";

const SYMBOLS: Record<Variant, string> = {
  success: "✓",
  warning: "!",
  error: "✕",
};

export default function StatusIcon({ variant }: { variant: Variant }) {
  return (
    <div className={`status-icon status-icon--${variant}`} aria-hidden="true">
      {SYMBOLS[variant]}
    </div>
  );
}
