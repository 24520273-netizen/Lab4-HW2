// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import App from "./App";
import { resetMockBackend } from "./test/mockBackend";

vi.mock("./services/swipeApi", async () => import("./test/mockBackend.js"));

afterEach(cleanup);
beforeEach(resetMockBackend);

const press = (key, options = {}) => {
  fireEvent.keyDown(document, { key, ...options });
};

const score = () => screen.getByText("Compatibility Score").parentElement;

describe("Keyboard Swipe Controls", () => {
  it("ArrowLeft dislikes the current profile", async () => {
    await renderReady();
    press("ArrowLeft");

    expect(await screen.findByRole("heading", { name: "Thanh Truc, 22" })).toBeInTheDocument();
    await waitFor(() => expect(score()).toHaveTextContent("-5"));
  });

  it("ArrowRight likes the current profile", async () => {
    await renderReady();
    press("ArrowRight");

    expect(await screen.findByRole("heading", { name: "Thanh Truc, 22" })).toBeInTheDocument();
    await waitFor(() => expect(score()).toHaveTextContent("10"));
  });

  it("ArrowUp super likes the current profile", async () => {
    await renderReady();
    press("ArrowUp");

    await waitFor(() => expect(score()).toHaveTextContent("-5"));
    expect(screen.getByText("SUPER LIKE")).toBeInTheDocument();
  });

  it("Backspace undoes the most recent swipe", async () => {
    await renderReady();

    press("ArrowRight");
    await screen.findByRole("heading", { name: "Thanh Truc, 22" });
    press("ArrowLeft");
    await screen.findByRole("heading", { name: "Gia Han, 20" });
    press("Backspace");

    expect(await screen.findByRole("heading", { name: "Thanh Truc, 22" })).toBeInTheDocument();
    await waitFor(() => expect(score()).toHaveTextContent("10"));
  });

  it("ignores shortcuts inside editable elements", async () => {
    await renderReady();

    for (const tag of ["input", "textarea", "select", "div"]) {
      const element = document.createElement(tag);

      if (tag === "div") {
        element.setAttribute("contenteditable", "true");
      }

      document.body.appendChild(element);

      fireEvent.keyDown(element, { key: "ArrowRight" });
      fireEvent.keyDown(element, { key: "Backspace" });

      element.remove();
    }

    expect(await screen.findByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
    await waitFor(() => expect(score()).toHaveTextContent("0"));
  });

  it("ignores repeated and modified keydown events", async () => {
    await renderReady();

    press("ArrowRight", { repeat: true });
    press("ArrowRight", { ctrlKey: true });
    press("ArrowRight", { altKey: true });
    press("ArrowRight", { metaKey: true });

    await waitFor(() => expect(score()).toHaveTextContent("0"));

    press("ArrowRight");

    await waitFor(() => expect(score()).toHaveTextContent("10"));
  });

  it("handles Backspace safely with empty history", async () => {
    await renderReady();
    press("Backspace");

    expect(await screen.findByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
    await waitFor(() => expect(score()).toHaveTextContent("0"));
  });
});
async function renderReady() {
  render(<App />);
  await screen.findByRole("heading", { name: "Minh Anh, 21" });
}