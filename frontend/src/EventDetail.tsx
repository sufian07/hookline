import { useEffect, useState } from "react";
import { AttemptLine } from "./AttemptLine";
import type { Client, EventDetail as Detail } from "./api";
import { canReplay, messageOf } from "./format";
import { StatusBadge } from "./StatusBadge";
import { TimeAgo } from "./TimeAgo";
import { useRefresh } from "./useRefresh";

export function EventDetail({ client, id, canWrite = true }: { client: Client; id: number; canWrite?: boolean }) {
  const [event, setEvent] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setEvent(null);
    setError(null);
    client
      .getEvent(id)
      .then((loaded) => !cancelled && setEvent(loaded))
      .catch((e: unknown) => !cancelled && setError(messageOf(e)));
    return () => {
      cancelled = true;
    };
  }, [client, id]);

  const moving = event?.deliveries.some((d) => d.status === "pending" || d.status === "delivering") ?? false;
  useRefresh(() => {
    // A failed refresh is not worth an error message: the page keeps what it has and tries again.
    client.getEvent(id).then((latest) => setEvent((current) => (current?.id === latest.id ? latest : current)), () => {});
  }, moving);

  async function replay(deliveryId: number) {
    setError(null);
    try {
      const updated = await client.replay(deliveryId);
      setEvent((current) =>
        current && {
          ...current,
          deliveries: current.deliveries.map((d) => (d.id === updated.id ? { ...d, ...updated } : d)),
        },
      );
    } catch (e) {
      setError(messageOf(e));
    }
  }

  return (
    <section>
      <p>
        <a href="#/events">← Events</a>
      </p>
      <h1>Event #{id}</h1>
      {error && <p role="alert" className="error">{error}</p>}
      {event && (
        <>
          <dl className="facts">
            <div>
              <dt>Type</dt>
              <dd className="mono">{event.event_type}</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>{event.source_name}</dd>
            </div>
            <div>
              <dt>Received</dt>
              <dd>
                <TimeAgo at={event.received_at} />
              </dd>
            </div>
            <div>
              <dt>Idempotency key</dt>
              <dd className="mono">{event.idempotency_key}</dd>
            </div>
          </dl>
          <h2>Deliveries</h2>
          {event.deliveries.length === 0 && <p className="muted">No subscriptions matched this event.</p>}
          {event.deliveries.map((delivery) => (
            <div className="card" key={delivery.id}>
              <div className="row">
                <StatusBadge status={delivery.status} />
                <span className="grow">
                  Delivery {delivery.id} to <span className="mono">{delivery.subscription_url}</span>
                </span>
                <span className="muted">
                  {delivery.attempts_count} of {delivery.attempt_limit} attempts
                </span>
                {canWrite && canReplay(delivery.status) && (
                  <button type="button" aria-label={`Replay delivery ${delivery.id}`} onClick={() => replay(delivery.id)}>
                    Replay
                  </button>
                )}
              </div>
              <AttemptLine
                attempts={delivery.attempts}
                status={delivery.status}
                nextAttemptAt={delivery.next_attempt_at}
              />
              {delivery.attempts.length > 0 && (
                <table aria-label={`Attempts for delivery ${delivery.id}`}>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Response</th>
                      <th>Error</th>
                      <th className="wide">Duration</th>
                      <th>At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {delivery.attempts.map((attempt) => (
                      <tr key={attempt.number}>
                        <td>{attempt.number}</td>
                        <td>{attempt.response_code ?? "—"}</td>
                        <td className="mono">{attempt.error ?? "—"}</td>
                        <td className="wide">{attempt.duration_ms} ms</td>
                        <td>
                          <span className="wide">{attempt.created_at.slice(0, 10)} </span>
                          {attempt.created_at.slice(11, 19)} UTC
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ))}
          <h2>Payload</h2>
          <pre>{JSON.stringify(event.payload, null, 2)}</pre>
        </>
      )}
    </section>
  );
}
