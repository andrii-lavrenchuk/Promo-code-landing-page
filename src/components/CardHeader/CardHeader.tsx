import "./CardHeader.css";

export default function CardHeader() {
  return (
    <header className="card-header">
      <span className="logo" aria-hidden="true">
        🎟
      </span>
      <h1>Promo Codes</h1>
      <p className="subtitle">
        Claim an exclusive discount code from the shared pool
      </p>
    </header>
  );
}
