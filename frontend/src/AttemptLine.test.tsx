import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { AttemptLine } from "./AttemptLine";
import { formatSpan } from "./format";
import { attempt } from "./test/fakes";

const failed = attempt({ number: 1, response_code: 503, created_at: "2026-11-26T08:30:00Z" });
const timedOut = attempt({
  number: 2,
  response_code: null,
  error: "Net::ReadTimeout",
  created_at: "2026-11-26T08:30:28Z",
});
const accepted = attempt({ number: 3, response_code: 200, created_at: "2026-11-26T08:31:28Z" });

function casts(container: HTMLElement) {
  return [...container.querySelectorAll("li")].map((li) => [li.className.replace("cast ", ""), li.textContent]);
}

it("shows each attempt with the wait before it", () => {
  const { container } = render(<AttemptLine status="delivered" attempts={[failed, timedOut, accepted]} />);

  expect(casts(container)).toEqual([
    ["missed", "503"],
    ["missed", "+28 stimeout"],
    ["caught", "+1 min200"],
  ]);
});

it("shows when the next try is due", () => {
  const now = Date.parse("2026-11-26T08:30:10Z");
  const props = { status: "pending" as const, attempts: [failed], now };

  const waiting = render(<AttemptLine {...props} nextAttemptAt="2026-11-26T08:30:30Z" />);
  expect(casts(waiting.container)[1]).toEqual(["next", "in 20 snext try"]);

  const overdue = render(<AttemptLine {...props} nextAttemptAt="2026-11-26T08:30:05Z" />);
  expect(casts(overdue.container)[1]).toEqual(["next", "due nownext try"]);
});

it("ends a dead delivery by giving up", () => {
  const { container } = render(<AttemptLine status="dead" attempts={[failed]} />);

  expect(casts(container)[1]).toEqual(["snapped", "gave up"]);
});

it("keeps time spans short", () => {
  expect([0, 59_000, 90_000, 5_400_000, 172_800_000].map(formatSpan)).toEqual(["0 s", "59 s", "2 min", "1.5 h", "2 d"]);
});
