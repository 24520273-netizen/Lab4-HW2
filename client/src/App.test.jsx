// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import App from "./App";

afterEach(cleanup);

describe("Card Swipe Interface", () => {
  it("renders the first profile and initial statistics", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Undo last swipe" })).toBeDisabled();
  });

  it("advances to the next profile after Like", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Like current profile" }));

    expect(screen.getByRole("heading", { name: "Thanh Truc, 22" })).toBeInTheDocument();
    expect(screen.getByText("Compatibility Score").parentElement).toHaveTextContent("10");
  });

  it("subtracts points after Dislike", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Dislike current profile" }));

    expect(screen.getByText("Compatibility Score").parentElement).toHaveTextContent("-5");
  });

  it("applies the non-LIKE score to Super Like", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Super like current profile" }));

    expect(screen.getByText("Compatibility Score").parentElement).toHaveTextContent("-5");
    expect(screen.getByText("SUPER LIKE")).toBeInTheDocument();
  });

  it("restores the previous card and score after undo", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Like current profile" }));
    await user.click(screen.getByRole("button", { name: "Undo last swipe" }));

    expect(screen.getByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
    expect(screen.getByText("Compatibility Score").parentElement).toHaveTextContent("0");
    expect(screen.getByText("No swipe actions yet.")).toBeInTheDocument();
  });

  it("shows the empty deck and disables swipe controls", async () => {
    const user = userEvent.setup();
    render(<App />);

    const like = screen.getByRole("button", { name: "Like current profile" });

    for (let i = 0; i < 6; i += 1) {
      await user.click(like);
    }

    expect(screen.getByRole("heading", { name: "No more profiles" })).toBeInTheDocument();
    expect(like).toBeDisabled();

    const history = screen.getByRole("region", { name: "Swipe History" });

    expect(within(history).getAllByRole("listitem")).toHaveLength(6);
    expect(screen.getByRole("button", { name: "Undo last swipe" })).toBeEnabled();
  });
});