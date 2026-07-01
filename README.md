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

| Process                 | URL                     |
| ----------------------- | ----------------------- |
| Mock API server         | `http://localhost:3001` |
| Vite dev server (React) | `http://localhost:5173` |

Open `http://localhost:5173` in your browser.

To run them separately:

```bash
npm run server   # Express mock only
npm run client   # Vite only
```

---

## Project Structure

```
├── server/
│   └── index.js                  # Express mock API (in-memory pool)
├── src/
│   ├── components/
│   │   ├── Button/
│   │   │   ├── Button.tsx        # Reusable button (variant: primary | secondary | outline)
│   │   │   └── Button.css
│   │   ├── CardHeader/
│   │   │   ├── CardHeader.tsx    # Logo, title, subtitle
│   │   │   └── CardHeader.css
│   │   ├── IdleState/
│   │   │   └── IdleState.tsx     # "Get a code" prompt
│   │   ├── LoadingState/
│   │   │   ├── LoadingState.tsx  # Spinner shown while fetching or marking
│   │   │   └── LoadingState.css
│   │   ├── AssignedState/
│   │   │   ├── AssignedState.tsx # Code display + "Mark as used" button
│   │   │   └── AssignedState.css
│   │   ├── StatusIcon/
│   │   │   ├── StatusIcon.tsx    # Shared icon circle (success / warning / error)
│   │   │   └── StatusIcon.css
│   │   ├── UsedState/
│   │   │   └── UsedState.tsx     # Success confirmation
│   │   ├── EmptyState/
│   │   │   └── EmptyState.tsx    # Pool exhausted
│   │   └── ErrorState/
│   │       └── ErrorState.tsx    # Generic error with retry
│   ├── api.ts                    # Typed fetch wrappers (claimCode, markAsUsed)
│   ├── App.tsx                   # State machine + component composition
│   ├── App.css                   # Page layout, card shell, shared typography
│   ├── index.css                 # Global reset
│   └── main.tsx                  # Entry point
├── public/
│   └── favicon.svg
├── vite.config.ts                # Proxies /api → localhost:3001
└── package.json
```

---

## API Reference

| Method | Path                 | Description                                   |
| ------ | -------------------- | --------------------------------------------- |
| `POST` | `/api/codes/claim`   | Claims the next available code and returns it |
| `POST` | `/api/codes/:id/use` | Marks a claimed code as consumed              |

POST is used for both endpoints because they mutate server state — GET requests can be cached or replayed by browsers and proxies, which could hand out the same code twice.

---

## How It Works

### State machine

`App.tsx` drives the UI with a single status enum rather than separate boolean flags:

```
idle → loading → assigned → marking → used
                          ↘ (error on mark) → assigned (retry)
     ↘ (no codes left) → empty
     ↘ (server error)  → error
```

Each status maps to exactly one rendered component, so impossible combinations
(e.g. "loading AND showing a code") cannot exist at the type level.

### Component breakdown

| Component       | Responsibility                                                                  |
| --------------- | ------------------------------------------------------------------------------- |
| `Button`        | Reusable button with `variant` prop (`primary`, `secondary`, `outline`); owns all button styles |
| `CardHeader`    | Static logo, title, and subtitle                                                |
| `IdleState`     | Entry point — "Get a code" button                                               |
| `LoadingState`  | Spinner with accessible live region                                             |
| `AssignedState` | Displays the claimed code; "Mark as used" button; inline error on retry failure |
| `StatusIcon`    | Reusable coloured circle icon shared by Used / Empty / Error states             |
| `UsedState`     | Success confirmation with code name                                             |
| `EmptyState`    | Pool exhausted message                                                          |
| `ErrorState`    | Generic server/network error with retry                                         |

### Edge cases

| Scenario                        | Behaviour                                                                                                                                                                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pool exhausted                  | Server returns `no_codes_left`; UI shows `empty` state                                                                                                                                                                |
| Network / server error on claim | `error` state; user can retry from idle                                                                                                                                                                               |
| Failed mark-as-used             | Returns to `assigned` with an inline error banner — user keeps their code and can retry                                                                                                                               |
| Double-submit                   | Structurally impossible: the button only exists in `assigned` state, which transitions to `marking` before any response arrives                                                                                       |
| Accessibility                   | `role="status"` / `role="alert"` on state wrappers; focus shifts programmatically after each transition; spinner is `aria-hidden` with a live-region text label; all interactive elements have `:focus-visible` rings |

### Adding more codes

Open `server/index.js` and extend the `codes` array, then restart the server:

```js
const codes = [
  { id: "1", code: "SUMMER25", status: "available" },
  // add more entries here
];
```

The pool resets every time the server restarts (in-memory only).

---

## Production Considerations

**Database layer** — Replace the in-memory array with a `promo_codes` table. Use
`SELECT ... FOR UPDATE SKIP LOCKED` (PostgreSQL) or an optimistic
`UPDATE ... WHERE status = 'available'` with a row-count check to prevent two
requests claiming the same code simultaneously.

**Session / identity** — Attach the claimed code to the user's session or record
via a `claimed_by` foreign key so they can retrieve it after a page refresh.

**Code expiry** — Add a `claimed_at` timestamp and a background job that releases
codes claimed but never marked used within a grace period (e.g. 24 h).

**Audit log** — An append-only `code_events` table (`claimed`, `used`, `expired`)
supports usage reporting without mutating the primary row.

**Scale** — The API is stateless; horizontal scaling works as long as all instances
share the same database. Redis `SETNX` is an alternative for very high-throughput
scenarios where row-locking becomes a bottleneck.
