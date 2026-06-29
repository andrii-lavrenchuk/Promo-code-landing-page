# Promo Code Landing Page

An internal tool for managing a shared pool of promo codes. Users can claim a code
and mark it as used — no code is ever handed out twice.

---

## Setup & Running

**Prerequisites:** Node.js 18+

```bash
npm install
npm run dev
```

This starts both processes concurrently:

| Process | URL |
|---------|-----|
| Mock API server | `http://localhost:3001` |
| Vite dev server (React) | `http://localhost:5173` |

Open `http://localhost:5173` in your browser.

To run them separately:

```bash
npm run server   # Express mock only
npm run client   # Vite only
```

### Admin: inspect pool state

```bash
curl http://localhost:3001/api/codes
```

---

## Project Structure

```
├── server/
│   └── index.js          # Express mock API (in-memory pool)
├── src/
│   ├── api.ts            # Typed fetch wrappers
│   ├── App.tsx           # Single-page app, all UI states
│   ├── App.css           # Component styles
│   └── index.css         # Global reset
├── vite.config.ts        # Proxies /api → localhost:3001
└── package.json
```

---

## API Reference

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/codes/claim` | Returns and claims the next available code |
| `POST` | `/api/codes/:id/use` | Marks a claimed code as consumed |
| `GET`  | `/api/codes` | Admin view of all codes and their status |

---

## Explanation

### Frontend approach

The entire UI lives in a single `App.tsx` component. Rather than managing separate
booleans for loading, error, and success, the component is driven by a **status
enum** (`idle | loading | assigned | marking | used | empty | error`). Each value
maps to exactly one rendered block, so impossible combinations (e.g. "loading AND
showing a code") cannot exist. State transitions are linear and easy to follow in
code review.

The API layer (`api.ts`) is a thin wrapper around `fetch` that throws a typed error
object on non-2xx responses. This keeps the component free of HTTP knowledge and
makes the error shape predictable.

CSS has no external library dependency — just custom properties and utility classes.
State transitions use a CSS `fadeSlideIn` animation that triggers on mount. Dark mode
is handled via `@media (prefers-color-scheme: dark)`.

### State & edge case handling

| Scenario | Behaviour |
|----------|-----------|
| Normal claim | `idle → loading → assigned` |
| Pool exhausted | Server returns `no_codes_left`; UI shows `empty` state with a "Try again" prompt |
| Network / server error on claim | `error` state with the server message; user can retry from idle |
| Successful mark-as-used | `assigned → marking → used`; confirmation names the consumed code |
| Failed mark-as-used | Returns to `assigned` with an **inline error banner** — the user keeps their code and can retry without losing it |
| Double-submit | Impossible: the "Mark as used" button is only rendered in `assigned` state, which transitions to `marking` on first click before any response arrives |
| Accessibility | `role="status"` / `role="alert"` for screen-reader announcements; focus shifts programmatically (`useEffect + ref.focus()`) to the new content after each state change; spinner is `aria-hidden` with a live-region text label; all interactive elements have visible `:focus-visible` rings |

### How this would work in a real shared-use setup

The critical requirement is that two simultaneous users never receive the same code.

**Database layer**  
Replace the in-memory array with a `promo_codes` table. The claim endpoint should
use a database-level atomic operation — either `SELECT ... FOR UPDATE SKIP LOCKED`
(PostgreSQL) or an optimistic-concurrency `UPDATE ... WHERE status = 'available'`
with a row-count check. This prevents two requests racing to claim the same row.

**Session / identity**  
Attach the claimed code to the authenticated user's session or user record so they
can retrieve it again after a page refresh. A `claimed_by` foreign key on the code
row is sufficient.

**Code expiry**  
Add a `claimed_at` timestamp and a background job that releases codes claimed but
never marked used within a grace period (e.g. 24 h).

**Audit log**  
Append-only `code_events` table (`claimed`, `used`, `expired`) for usage reporting
without mutating the primary row.

**Scale**  
The API itself is stateless — horizontal scaling works as long as all instances share
the same database. A Redis `SETNX` lock is an alternative for very high-throughput
scenarios where database row-locking is a bottleneck.
