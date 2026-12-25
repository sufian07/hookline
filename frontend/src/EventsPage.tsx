import { useState, type FormEvent } from "react";
import type { Client } from "./api";
import { StatusBadge } from "./StatusBadge";
import { TimeAgo } from "./TimeAgo";
import { usePagedList } from "./usePagedList";

export function EventsPage({ client }: { client: Client }) {
  const [draft, setDraft] = useState("");
  const [eventType, setEventType] = useState("");
  const list = usePagedList((filter: { event_type: string }, before) => client.listEvents({ ...filter, before }), {
    event_type: eventType,
  });

  function applyFilter(e: FormEvent) {
    e.preventDefault();
    setEventType(draft.trim());
  }

  return (
    <section>
      <h1>Events</h1>
      <p className="lead">Each webhook is stored once, then sent to every subscriber that wants it.</p>
      <form className="toolbar" onSubmit={applyFilter}>
        <label>
          Event type
          <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="order.paid" />
        </label>
        <button type="submit">Filter</button>
      </form>
      {list.error && <p role="alert" className="error">{list.error}</p>}
      {!list.loading && !list.error && list.items.length === 0 && <p className="muted">No events yet.</p>}
      {list.items.length > 0 && (
        <table className="stack">
          <thead>
            <tr>
              <th>Event</th>
              <th>Type</th>
              <th className="wide">Source</th>
              <th className="wide">Idempotency key</th>
              <th>Received</th>
              <th>Deliveries</th>
            </tr>
          </thead>
          <tbody>
            {list.items.map((event) => (
              <tr key={event.id}>
                <td>
                  <a href={`#/events/${event.id}`}>#{event.id}</a>
                </td>
                <td>{event.event_type}</td>
                <td className="wide">{event.source_name}</td>
                <td className="mono wide">{event.idempotency_key}</td>
                <td>
                  <TimeAgo at={event.received_at} />
                </td>
                <td>
                  <span className="badges">
                    {event.deliveries.map((delivery) => (
                      <StatusBadge key={delivery.id} status={delivery.status} />
                    ))}
                  </span>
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
