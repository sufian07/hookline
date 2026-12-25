import type { CSSProperties } from "react";
import type { Attempt, DeliveryStatus } from "./api";
import { formatSpan } from "./format";
import { Fish, Float, Hook } from "./Tackle";

interface Props {
  attempts: Attempt[];
  status: DeliveryStatus;
  nextAttemptAt?: string;
  now?: number;
}

// Square root keeps the growing gaps visible without letting an hour squash the first seconds.
function stretch(ms: number): CSSProperties {
  return { flexGrow: Math.sqrt(Math.max(1, ms / 1000)) };
}

function caught(attempt: Attempt): boolean {
  return attempt.response_code !== null && attempt.response_code >= 200 && attempt.response_code < 300;
}

function shortError(error: string | null): string {
  if (!error) return "no answer";
  return /timeout/i.test(error) ? "timeout" : "error";
}

// One delivery drawn as a fishing line: every attempt is a cast, and the space between two casts
// is the wait between them. The attempts table says the same in words, so this is hidden from it.
export function AttemptLine({ attempts, status, nextAttemptAt, now = Date.now() }: Props) {
  const wait = nextAttemptAt ? Date.parse(nextAttemptAt) - now : 0;

  return (
    <div className="water" aria-hidden="true">
      <ol className="line" style={{ maxWidth: `${(attempts.length + 1) * 11}rem` }}>
        {attempts.map((attempt, index) => {
          const previous = attempts[index - 1];
          const gap = previous ? Date.parse(attempt.created_at) - Date.parse(previous.created_at) : null;
          return (
            <li
              key={attempt.number}
              className={caught(attempt) ? "cast caught" : "cast missed"}
              style={gap === null ? undefined : stretch(gap)}
            >
              {gap !== null && <span className="gap">+{formatSpan(gap)}</span>}
              <span className="drop">
                {caught(attempt) ? <Fish /> : <Hook />}
                <b>{attempt.response_code ?? shortError(attempt.error)}</b>
              </span>
            </li>
          );
        })}
        {status === "pending" && (
          <li className="cast next">
            <span className="gap">{wait > 0 ? `in ${formatSpan(wait)}` : "due now"}</span>
            <span className="drop">
              <Float />
              <b>next try</b>
            </span>
          </li>
        )}
        {status === "delivering" && (
          <li className="cast next">
            <span className="drop">
              <Float />
              <b>sending</b>
            </span>
          </li>
        )}
        {status === "dead" && (
          <li className="cast snapped">
            <span className="gap">gave up</span>
          </li>
        )}
      </ol>
    </div>
  );
}
