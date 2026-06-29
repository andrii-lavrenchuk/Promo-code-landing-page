import express from "express";

const app = express();
app.use(express.json());

// Simulated shared code pool — in production this would be a database table
// with row-level locking or optimistic concurrency to prevent double-claiming.
const codes = [
  { id: "1", code: "SUMMER26", status: "available" },
  { id: "2", code: "SAVE10OFF", status: "available" },
  { id: "3", code: "WELCOME15", status: "available" },
  { id: "4", code: "DEAL50PCT", status: "available" },
  { id: "5", code: "PROMO2026", status: "available" },
];

// POST /api/codes/claim — atomically grab the first available code
app.post("/api/codes/claim", (_req, res) => {
  const available = codes.find((c) => c.status === "available");
  if (!available) {
    return res.status(404).json({
      error: "no_codes_left",
      message: "No promo codes are available right now.",
    });
  }
  available.status = "claimed";
  res.json({ id: available.id, code: available.code });
});

// POST /api/codes/:id/use — mark a claimed code as consumed
app.post("/api/codes/:id/use", (req, res) => {
  const entry = codes.find((c) => c.id === req.params.id);
  if (!entry) {
    return res
      .status(404)
      .json({ error: "not_found", message: "Code not found." });
  }
  if (entry.status === "used") {
    return res.status(409).json({
      error: "already_used",
      message: "This code has already been used.",
    });
  }
  entry.status = "used";
  res.json({ success: true });
});

const PORT = 3001;
app.listen(PORT, () => console.log(`Mock server → http://localhost:${PORT}`));
