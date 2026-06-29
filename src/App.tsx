import { useState, useRef, useEffect } from "react";
import { claimCode, markAsUsed, type ClaimedCode } from "./api";
import CardHeader from "./components/CardHeader/CardHeader";
import IdleState from "./components/IdleState/IdleState";
import LoadingState from "./components/LoadingState/LoadingState";
import AssignedState from "./components/AssignedState/AssignedState";
import UsedState from "./components/UsedState/UsedState";
import EmptyState from "./components/EmptyState/EmptyState";
import ErrorState from "./components/ErrorState/ErrorState";
import "./App.css";

type Status =
  | "idle"
  | "loading"
  | "assigned"
  | "marking"
  | "used"
  | "empty"
  | "error";

interface AppState {
  status: Status;
  code: ClaimedCode | null;
  error: string | null;
}

const INITIAL: AppState = { status: "idle", code: null, error: null };

export default function App() {
  const [state, setState] = useState<AppState>(INITIAL);
  const codeRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "assigned") codeRef.current?.focus();
    if (["used", "empty", "error"].includes(state.status))
      messageRef.current?.focus();
  }, [state.status]);

  async function handleGetCode() {
    setState({ status: "loading", code: null, error: null });
    try {
      const data = await claimCode();
      setState({ status: "assigned", code: data, error: null });
    } catch (err: unknown) {
      const apiErr = err as { error?: string; message?: string };
      if (apiErr.error === "no_codes_left") {
        setState({ status: "empty", code: null, error: null });
      } else {
        setState({
          status: "error",
          code: null,
          error: apiErr.message ?? "Something went wrong.",
        });
      }
    }
  }

  async function handleMarkUsed() {
    if (!state.code) return;
    const saved = state.code;
    setState((s) => ({ ...s, status: "marking", error: null }));
    try {
      await markAsUsed(saved.id);
      setState({ status: "used", code: saved, error: null });
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      setState({
        status: "assigned",
        code: saved,
        error: apiErr.message ?? "Failed to mark as used. Please try again.",
      });
    }
  }

  const { status, code, error } = state;

  return (
    <main className="page">
      <div className="card" role="region" aria-label="Promo code manager">
        <CardHeader />

        <div className="card-body">
          {status === "idle" && <IdleState onGetCode={handleGetCode} />}

          {(status === "loading" || status === "marking") && (
            <LoadingState
              label={
                status === "loading" ? "Finding your code…" : "Marking as used…"
              }
            />
          )}

          {status === "assigned" && code && (
            <AssignedState
              code={code}
              error={error}
              onMarkUsed={handleMarkUsed}
              codeRef={codeRef}
            />
          )}

          {status === "used" && code && (
            <UsedState
              code={code.code}
              onReset={() => setState(INITIAL)}
              messageRef={messageRef}
            />
          )}

          {status === "empty" && (
            <EmptyState
              onReset={() => setState(INITIAL)}
              messageRef={messageRef}
            />
          )}

          {status === "error" && (
            <ErrorState
              message={error}
              onReset={() => setState(INITIAL)}
              messageRef={messageRef}
            />
          )}
        </div>
      </div>
    </main>
  );
}
