import { useEffect, useState, type ReactNode } from "react";
import type { Attempt, Role } from "./api";
import { AttemptLine } from "./AttemptLine";
import { messageOf } from "./format";
import { Brand } from "./Tackle";

interface Props {
  findDemo: () => Promise<string | null>;
  verify: (token: string) => Promise<Role>;
  onAccept: (token: string, role: Role) => void;
  children: ReactNode;
}

const EXAMPLE: Attempt[] = [
  { number: 1, response_code: 503, error: null, duration_ms: 90, created_at: "2026-01-01T09:00:00Z" },
  { number: 2, response_code: null, error: "Net::ReadTimeout", duration_ms: 5000, created_at: "2026-01-01T09:00:28Z" },
  { number: 3, response_code: 503, error: null, duration_ms: 80, created_at: "2026-01-01T09:01:21Z" },
  { number: 4, response_code: 200, error: null, duration_ms: 120, created_at: "2026-01-01T09:03:15Z" },
];

export function Landing({ findDemo, verify, onAccept, children }: Props) {
  const [demoToken, setDemoToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void findDemo().then((token) => !cancelled && setDemoToken(token));
    return () => {
      cancelled = true;
    };
  }, [findDemo]);

  async function lookAround(token: string) {
    setBusy(true);
    setError(null);
    try {
      onAccept(token, await verify(token));
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  }

  return (
    <main className="landing">
      <Brand />
      <div className="pitch">
        <h1>No webhook gets away</h1>
        <p className="lead">
          Hookline takes in signed webhooks, stores each one once, and keeps casting until the receiver takes it.
        </p>
        {demoToken && (
          <p>
            <button type="button" className="primary" disabled={busy} onClick={() => lookAround(demoToken)}>
              Look around the demo
            </button>
            <span className="muted">Made-up shop events. No sign-in, nothing you can break.</span>
          </p>
        )}
        {error && <p role="alert" className="error">{error}</p>}
      </div>
      <figure>
        <AttemptLine attempts={EXAMPLE} status="delivered" />
        <figcaption className="muted">
          An example delivery. The receiver was down, so Hookline waited longer after each try, then got through.
        </figcaption>
      </figure>
      {children}
    </main>
  );
}
