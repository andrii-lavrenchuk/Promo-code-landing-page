import Button from "../Button/Button";

export default function IdleState({ onGetCode }: { onGetCode: () => void }) {
  return (
    <div className="state-content">
      <p className="hint">Press the button to get a code assigned to you.</p>
      <Button variant="primary" onClick={onGetCode}>
        Get a code
      </Button>
    </div>
  );
}
