import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { EventDetail } from "./EventDetail";
import { delivery, event, fakeClient } from "./test/fakes";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

function detail(status: "pending" | "delivered") {
  return {
    ...event({ id: 5 }),
    payload: {},
    deliveries: [{ ...delivery({ id: 9, status }), subscription_url: "https://receiver.example.com/hooks", attempts: [] }],
  };
}

it("keeps an event up to date until every delivery is settled", async () => {
  const getEvent = vi
    .fn()
    .mockResolvedValueOnce(detail("pending"))
    .mockRejectedValueOnce(new Error("Network down"))
    .mockResolvedValueOnce(detail("delivered"));
  render(<EventDetail id={5} client={fakeClient({ getEvent })} />);
  await act(() => vi.advanceTimersByTimeAsync(0));
  expect(screen.getByText("pending")).toBeInTheDocument();

  await act(() => vi.advanceTimersByTimeAsync(10_000));
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();

  await act(() => vi.advanceTimersByTimeAsync(10_000));
  expect(screen.getByText("delivered")).toBeInTheDocument();

  await act(() => vi.advanceTimersByTimeAsync(60_000));
  expect(getEvent).toHaveBeenCalledTimes(3);
});
