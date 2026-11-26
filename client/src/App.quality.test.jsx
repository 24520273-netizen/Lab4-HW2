// @vitest-environment jsdom

import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import App from "./App";
import {
  createSwipe,
  resetMockBackend
} from "./test/mockBackend";

vi.mock("./services/swipeApi", async () => import("./test/mockBackend.js"));

beforeEach(resetMockBackend);
afterEach(cleanup);

async function renderReady() {
  render(<App />);
  await screen.findByRole("heading", {
    name: "Minh Anh, 21"
  });
}

describe("Accessibility and Reliability Audit", () => {
  it("provides a skip-to-content link", async () => {
    await renderReady();

    expect(screen.getByRole("link", {
      name: "Skip to content"
    })).toHaveAttribute("href", "#main-content");

    expect(screen.getByRole("main"))
      .toHaveAttribute("id", "main-content");
  });

  it("allows focusing the active profile card", async () => {
    await renderReady();

    const card = screen.getByRole("article", {
      name: /Minh Anh.*profile/
    });

    expect(card).toHaveAttribute("tabindex", "0");
    expect(card).toHaveAttribute(
      "aria-describedby",
      "keyboard-hint"
    );
  });

  it("documents keyboard shortcuts", async () => {
    await renderReady();

    const hint = document.getElementById("keyboard-hint");

    expect(hint).toHaveTextContent("Backspace = Undo");
    expect(hint).toHaveTextContent("Right = Like");
  });

  it("provides accessible swipe buttons", async () => {
    await renderReady();

    for (const name of [
      "Dislike current profile",
      "Like current profile",
      "Super like current profile",
      "Undo last swipe"
    ]) {
      expect(screen.getByRole("button", { name }))
        .toBeInTheDocument();
    }
  });

  it("allows keyboard swiping while the card is focused", async () => {
    await renderReady();

    const card = screen.getByRole("article", {
      name: /Minh Anh.*profile/
    });

    card.focus();

    fireEvent.keyDown(card, { key: "ArrowRight" });

    expect(await screen.findByRole("heading", {
      name: "Thanh Truc, 22"
    })).toBeInTheDocument();
  });

  it("disables controls and announces pending requests", async () => {
    await renderReady();

    let resolveRequest;

    createSwipe.mockImplementationOnce(() => {
      return new Promise((resolve) => {
        resolveRequest = resolve;
      });
    });

    const like = screen.getByRole("button", {
      name: "Like current profile"
    });

    fireEvent.click(like);

    expect(like).toBeDisabled();

    expect(screen.getByRole("region", {
      name: "Profile deck"
    })).toHaveAttribute("aria-busy", "true");

    expect(screen.getByRole("status"))
      .toHaveTextContent("Saving your action");

    await act(async () => {
      resolveRequest({
        _id: "saved-p1",
        profileId: "p1",
        type: "LIKE"
      });
    });

    expect(await screen.findByRole("heading", {
      name: "Thanh Truc, 22"
    })).toBeInTheDocument();
  });

  it("keeps the current card after a failed save", async () => {
    await renderReady();

    createSwipe.mockRejectedValueOnce(
      new Error("Temporary API failure")
    );

    fireEvent.click(screen.getByRole("button", {
      name: "Like current profile"
    }));

    expect(await screen.findByRole("alert"))
      .toHaveTextContent("Temporary API failure");

    expect(screen.getByRole("heading", {
      name: "Minh Anh, 21"
    })).toBeInTheDocument();

    expect(screen.getByText("Compatibility Score").parentElement)
      .toHaveTextContent("0");
  });
});