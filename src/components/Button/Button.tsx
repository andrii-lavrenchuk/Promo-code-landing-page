import "./Button.css";

interface Props {
  variant: "primary" | "secondary" | "outline";
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}

export default function Button({
  variant,
  onClick,
  disabled,
  children,
}: Props) {
  return (
    <button
      className={`btn btn-${variant}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
