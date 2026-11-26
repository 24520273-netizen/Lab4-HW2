// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import App from "./App";

afterEach(cleanup);

const press = (key, options = {}) => {
  fireEvent.keyDown(document, { key, ...options });
};

const score = () => screen.getByText("Compatibility Score").parentElement;

describe("Keyboard Swipe Controls", () => {
  it("ArrowLeft dislikes the current profile", () => {
    render(<App />);
    press("ArrowLeft");

    expect(screen.getByRole("heading", { name: "Thanh Truc, 22" })).toBeInTheDocument();
    expect(score()).toHaveTextContent("-5");
  });

  it("ArrowRight likes the current profile", () => {
    render(<App />);
    press("ArrowRight");

    expect(screen.getByRole("heading", { name: "Thanh Truc, 22" })).toBeInTheDocument();
    expect(score()).toHaveTextContent("10");
  });

  it("ArrowUp super likes the current profile", () => {
    render(<App />);
    press("ArrowUp");

    expect(score()).toHaveTextContent("-5");
    expect(screen.getByText("SUPER LIKE")).toBeInTheDocument();
  });

  it("Backspace undoes the most recent swipe", () => {
    render(<App />);

    press("ArrowRight");
    press("ArrowLeft");
    press("Backspace");

    expect(screen.getByRole("heading", { name: "Thanh Truc, 22" })).toBeInTheDocument();
    expect(score()).toHaveTextContent("10");
  });

  it("ignores shortcuts inside editable elements", () => {
    render(<App />);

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

    expect(screen.getByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
    expect(score()).toHaveTextContent("0");
  });

  it("ignores repeated and modified keydown events", () => {
    render(<App />);

    press("ArrowRight", { repeat: true });
    press("ArrowRight", { ctrlKey: true });
    press("ArrowRight", { altKey: true });
    press("ArrowRight", { metaKey: true });

    expect(score()).toHaveTextContent("0");

    press("ArrowRight");

    expect(score()).toHaveTextContent("10");
  });

  it("handles Backspace safely with empty history", () => {
    render(<App />);
    press("Backspace");

    expect(screen.getByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
    expect(score()).toHaveTextContent("0");
  });
});