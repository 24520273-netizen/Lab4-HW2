// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import App from "./App";
import { resetMockBackend } from "./test/mockBackend";

vi.mock("./services/swipeApi", async () => import("./test/mockBackend.js"));

afterEach(cleanup);
beforeEach(resetMockBackend);

describe("Card Swipe Interface", () => {
  it("renders the first profile and initial statistics", async () => {
    await renderReady();

    expect(await screen.findByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Undo last swipe" })).toBeDisabled();
  });

  it("advances to the next profile after Like", async () => {
    const user = userEvent.setup();
    await renderReady();

    await user.click(screen.getByRole("button", { name: "Like current profile" }));

    expect(await screen.findByRole("heading", { name: "Thanh Truc, 22" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("Compatibility Score").parentElement).toHaveTextContent("10"));
  });

  it("subtracts points after Dislike", async () => {
    const user = userEvent.setup();
    await renderReady();

    await user.click(screen.getByRole("button", { name: "Dislike current profile" }));

    await waitFor(() => expect(screen.getByText("Compatibility Score").parentElement).toHaveTextContent("-5"));
  });

  it("applies the non-LIKE score to Super Like", async () => {
    const user = userEvent.setup();
    await renderReady();

    await user.click(screen.getByRole("button", { name: "Super like current profile" }));

    await waitFor(() => expect(screen.getByText("Compatibility Score").parentElement).toHaveTextContent("-5"));
    expect(screen.getByText("SUPER LIKE")).toBeInTheDocument();
  });

  it("restores the previous card and score after undo", async () => {
    const user = userEvent.setup();
    await renderReady();

    await user.click(screen.getByRole("button", { name: "Like current profile" }));
    await screen.findByRole("heading", { name: "Thanh Truc, 22" });
    await user.click(screen.getByRole("button", { name: "Undo last swipe" }));

    expect(await screen.findByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("Compatibility Score").parentElement).toHaveTextContent("0"));
    expect(screen.getByText("No swipe actions yet.")).toBeInTheDocument();
  });

  it("shows the empty deck and disables swipe controls", async () => {
    const user = userEvent.setup();
    await renderReady();

    const like = screen.getByRole("button", { name: "Like current profile" });

    for (let i = 0; i < 6; i += 1) {
      await user.click(like);
      await waitFor(() => expect(screen.getByText("Total Swipes").parentElement).toHaveTextContent(String(i + 1)));
    }

    expect(await screen.findByRole("heading", { name: "No more profiles" })).toBeInTheDocument();
    expect(like).toBeDisabled();

    const history = screen.getByRole("region", { name: "Swipe History" });

    expect(within(history).getAllByRole("listitem")).toHaveLength(6);
    expect(screen.getByRole("button", { name: "Undo last swipe" })).toBeEnabled();
  });
});
async function renderReady() {
  render(<App />);
  await screen.findByRole("heading", { name: "Minh Anh, 21" });
}