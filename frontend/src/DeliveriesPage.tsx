import { useState } from "react";
import type { Client, DeliveryStatus } from "./api";
import { canReplay, formatTime, messageOf } from "./format";
import { StatusBadge } from "./StatusBadge";
import { TimeAgo } from "./TimeAgo";
import { usePagedList } from "./usePagedList";

const STATUSES: { value: DeliveryStatus; label: string }[] = [
  { value: "dead", label: "Dead" },
  { value: "pending", label: "Pending" },
  { value: "delivering", label: "Delivering" },
  { value: "delivered", label: "Delivered" },
];

export function DeliveriesPage({ client, canWrite = true }: { client: Client; canWrite?: boolean }) {
  const [status, setStatus] = useState<DeliveryStatus>("dead");
  const [actionError, setActionError] = useState<string | null>(null);
  const list = usePagedList((filter: { status: DeliveryStatus }, before) => client.listDeliveries({ ...filter, before }), {
    status,
  });

  async function replay(id: number) {
    setActionError(null);
    try {
      const updated = await client.replay(id);
      list.setItems((items) => items.map((d) => (d.id === id ? updated : d)));
    } catch (e) {
      setActionError(messageOf(e));
    }
  }

  const error = actionError ?? list.error;

  return (
    <section>
      <h1>Deliveries</h1>
      <p className="lead">Dead ones used up every try. Fix the receiver, then replay them.</p>
      <div className="tabs" role="group" aria-label="Status">
        {STATUSES.map((s) => (
          <button key={s.value} type="button" aria-pressed={status === s.value} onClick={() => setStatus(s.value)}>
            {s.label}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="error">{error}</p>}
      {!list.loading && !list.error && list.items.length === 0 && <p className="muted">Nothing here.</p>}
      {list.items.length > 0 && (
        <table className="stack">
          <thead>
            <tr>
              <th>Delivery</th>
              <th>Event</th>
              <th className="wide">Subscription</th>
              <th>Status</th>
              <th>Attempts</th>
              <th className="wide">{status === "pending" ? "Next attempt" : "Last change"}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.items.map((delivery) => (
              <tr key={delivery.id}>
                <td>{delivery.id}</td>
                <td>
                  <a href={`#/events/${delivery.event_id}`}>#{delivery.event_id}</a>
                </td>
                <td className="wide">{delivery.subscription_id}</td>
                <td>
                  <StatusBadge status={delivery.status} />
                </td>
                <td>
                  {delivery.attempts_count} / {delivery.attempt_limit}
                </td>
                <td className="wide">
                  {delivery.status === "pending" ? formatTime(delivery.next_attempt_at) : <TimeAgo at={delivery.updated_at} />}
                </td>
                <td>
                  {canWrite && canReplay(delivery.status) && (
                    <button type="button" aria-label={`Replay delivery ${delivery.id}`} onClick={() => replay(delivery.id)}>
                      Replay
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {list.hasMore && (
        <button type="button" onClick={list.loadMore} disabled={list.loading}>
          Load more
        </button>
      )}
    </section>
  );
}
