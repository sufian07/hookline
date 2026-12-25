import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { ApiError } from "./api";
import { App } from "./App";
import { fakeClient } from "./test/fakes";

const lookAround = { name: "Look around the demo" };

it("lets a visitor into a public demo without typing a token", async () => {
  const client = fakeClient({ session: vi.fn().mockResolvedValue({ role: "viewer" }) });
  const makeClient = vi.fn(() => client);
  render(<App makeClient={makeClient} findDemo={() => Promise.resolve("public-viewer")} />);

  await userEvent.click(await screen.findByRole("button", lookAround));

  expect(await screen.findByText(/Read-only demo/)).toBeInTheDocument();
  expect(makeClient).toHaveBeenCalledWith("public-viewer");
});

it("offers only the sign-in form when this is not a demo", async () => {
  const findDemo = vi.fn().mockResolvedValue(null);
  render(<App makeClient={vi.fn(() => fakeClient())} findDemo={findDemo} />);

  expect(screen.getByLabelText("Access token")).toBeInTheDocument();
  await vi.waitFor(() => expect(findDemo).toHaveBeenCalled());
  expect(screen.queryByRole("button", lookAround)).not.toBeInTheDocument();
});

it("says why the demo could not be opened", async () => {
  const client = fakeClient({ session: vi.fn().mockRejectedValue(new ApiError(429, "rate limit exceeded")) });
  render(<App makeClient={vi.fn(() => client)} findDemo={() => Promise.resolve("public-viewer")} />);

  await userEvent.click(await screen.findByRole("button", lookAround));

  expect(await screen.findByRole("alert")).toHaveTextContent("rate limit exceeded");
  expect(screen.getByRole("button", lookAround)).toBeEnabled();
});
