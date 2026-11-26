// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import App from "./App";
import {
  createSwipe,
  deleteSwipe,
  getProfiles,
  getSwipes,
  resetMockBackend
} from "./test/mockBackend";

vi.mock("./services/swipeApi", async () => import("./test/mockBackend.js"));

beforeEach(resetMockBackend);
afterEach(cleanup);

async function renderReady() {
  render(<App />);
  await screen.findByRole("heading", { name: "Minh Anh, 21" });
}

describe("Full-stack frontend integration", () => {
  it("shows a loading state before API hydration", () => {
    render(<App />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading profiles"
    );
  });

  it("loads profiles and history from the API", async () => {
    await renderReady();

    expect(getProfiles).toHaveBeenCalled();
    expect(getSwipes).toHaveBeenCalled();
    expect(screen.getByText("Remaining Cards").parentElement)
      .toHaveTextContent("6");
  });

  it("persists a Like action before updating the card", async () => {
    await renderReady();

    fireEvent.click(screen.getByRole("button", {
      name: "Like current profile"
    }));

    await screen.findByRole("heading", {
      name: "Thanh Truc, 22"
    });

    expect(createSwipe).toHaveBeenCalledTimes(1);
    expect(createSwipe).toHaveBeenCalledWith(
      "p1", "LIKE", expect.anything()
    );
    expect(screen.getByText("Compatibility Score").parentElement)
      .toHaveTextContent("10");
  });

  it("restores persisted history after remount", async () => {
    const first = render(<App />);

    await screen.findByRole("heading", { name: "Minh Anh, 21" });

    fireEvent.click(screen.getByRole("button", {
      name: "Like current profile"
    }));

    await screen.findByRole("heading", { name: "Thanh Truc, 22" });

    first.unmount();

    render(<App />);

    await screen.findByRole("heading", { name: "Thanh Truc, 22" });

    expect(screen.getByText("Compatibility Score").parentElement)
      .toHaveTextContent("10");
    expect(screen.getByText("Remaining Cards").parentElement)
      .toHaveTextContent("5");
  });

  it("prevents duplicate requests while a swipe is pending", async () => {
    await renderReady();

    const original = createSwipe.getMockImplementation();
    let finish;

    createSwipe.mockImplementationOnce((profileId, type) => {
      return new Promise((resolve) => {
        finish = async () => {
          resolve(await original(profileId, type));
        };
      });
    });

    const like = screen.getByRole("button", {
      name: "Like current profile"
    });

    fireEvent.click(like);
    fireEvent.click(like);

    expect(createSwipe).toHaveBeenCalledTimes(1);
    expect(like).toBeDisabled();

    await act(async () => {
      await finish();
    });

    await screen.findByRole("heading", { name: "Thanh Truc, 22" });
  });

  it("reconciles history after an ambiguous network failure", async () => {
    await renderReady();

    const original = createSwipe.getMockImplementation();

    createSwipe.mockImplementationOnce(async (profileId, type) => {
      await original(profileId, type);
      throw new TypeError("Network interrupted");
    });

    fireEvent.click(screen.getByRole("button", {
      name: "Like current profile"
    }));

    await screen.findByRole("heading", { name: "Thanh Truc, 22" });

    expect(screen.getByRole("alert"))
      .toHaveTextContent("History synchronized with server");
    expect(screen.getByText("Compatibility Score").parentElement)
      .toHaveTextContent("10");
  });

  it("Undo deletes the persisted record", async () => {
    await renderReady();

    fireEvent.click(screen.getByRole("button", {
      name: "Like current profile"
    }));

    await screen.findByRole("heading", { name: "Thanh Truc, 22" });

    fireEvent.click(screen.getByRole("button", {
      name: "Undo last swipe"
    }));

    await screen.findByRole("heading", { name: "Minh Anh, 21" });

    expect(deleteSwipe).toHaveBeenCalledTimes(1);
    expect(await getSwipes()).toHaveLength(0);
    expect(screen.getByText("Compatibility Score").parentElement)
      .toHaveTextContent("0");
  });

  it("recovers when the initial API request fails", async () => {
    getProfiles.mockRejectedValueOnce(new Error("Backend offline"));

    render(<App />);

    expect(await screen.findByRole("alert"))
      .toHaveTextContent("Backend offline");

    fireEvent.click(screen.getByRole("button", {
      name: "Retry loading"
    }));

    await screen.findByRole("heading", { name: "Minh Anh, 21" });

    expect(getProfiles).toHaveBeenCalledTimes(2);
  });

  it("displays an empty database state", async () => {
    getProfiles.mockResolvedValueOnce([]);

    render(<App />);

    expect(await screen.findByRole("heading", {
      name: "No profiles available"
    })).toBeInTheDocument();
  });

  it("keeps the persisted state after a rejected Undo", async () => {
    await renderReady();

    fireEvent.click(screen.getByRole("button", {
      name: "Like current profile"
    }));

    await screen.findByRole("heading", { name: "Thanh Truc, 22" });

    deleteSwipe.mockRejectedValueOnce(new Error("Server rejected Undo"));

    fireEvent.click(screen.getByRole("button", {
      name: "Undo last swipe"
    }));

    await waitFor(() => {
      expect(screen.getByRole("alert"))
        .toHaveTextContent("Server rejected Undo");
    });

    expect(screen.getByRole("heading", {
      name: "Thanh Truc, 22"
    })).toBeInTheDocument();

    expect(screen.getByText("Compatibility Score").parentElement)
      .toHaveTextContent("10");
  });
});