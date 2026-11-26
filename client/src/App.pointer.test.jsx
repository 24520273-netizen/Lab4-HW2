// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import App from "./App";

afterEach(cleanup);

function getCard() {
  return screen.getByRole("article", { name: /profile/i });
}

function pointerDown(card, x, y = 100, options = {}) {
  fireEvent.pointerDown(card, {
    pointerId: 1,
    pointerType: "mouse",
    isPrimary: true,
    button: 0,
    clientX: x,
    clientY: y,
    ...options
  });
}

function pointerUp(card, x, y = 100, options = {}) {
  fireEvent.pointerUp(card, {
    pointerId: 1,
    pointerType: "mouse",
    isPrimary: true,
    button: 0,
    clientX: x,
    clientY: y,
    ...options
  });
}

function drag(fromX, toX, fromY = 100, toY = 100, options = {}) {
  const card = getCard();
  pointerDown(card, fromX, fromY, options);
  pointerUp(card, toX, toY, options);
}

function score() {
  return screen.getByText("Compatibility Score").parentElement;
}

describe("Pointer Swipe Controls", () => {
  it("swipes right when dx exceeds 50", () => {
    render(<App />);
    drag(100, 170);

    expect(screen.getByRole("heading", { name: "Thanh Truc, 22" })).toBeInTheDocument();
    expect(score()).toHaveTextContent("10");
  });

  it("swipes left when dx is less than -50", () => {
    render(<App />);
    drag(170, 100);

    expect(screen.getByRole("heading", { name: "Thanh Truc, 22" })).toBeInTheDocument();
    expect(score()).toHaveTextContent("-5");
  });

  it("does not swipe at exactly 50px", () => {
    render(<App />);
    drag(100, 150);
    drag(150, 100);

    expect(screen.getByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
    expect(score()).toHaveTextContent("0");
  });

  it("does not swipe below threshold", () => {
    render(<App />);
    drag(100, 149);
    drag(149, 100);

    expect(screen.getByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
  });

  it("ignores mostly vertical gestures", () => {
    render(<App />);
    drag(100, 180, 100, 250);

    expect(screen.getByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
  });

  it("cancels interrupted gestures", () => {
    render(<App />);
    const card = getCard();

    pointerDown(card, 100);
    fireEvent.pointerCancel(card, { pointerId: 1 });
    pointerUp(card, 180);

    expect(screen.getByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
  });

  it("resets gestures after lost pointer capture", () => {
    render(<App />);
    const card = getCard();

    pointerDown(card, 100);
    fireEvent.lostPointerCapture(card, { pointerId: 1 });
    pointerUp(card, 180);

    expect(screen.getByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
  });

  it("ignores mismatched pointer IDs", () => {
    render(<App />);
    const card = getCard();

    pointerDown(card, 100, 100, { pointerId: 1 });
    pointerUp(card, 180, 100, { pointerId: 2 });

    expect(screen.getByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
  });

  it("ignores pointerup without pointerdown", () => {
    render(<App />);
    pointerUp(getCard(), 180);

    expect(screen.getByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
  });

  it("prevents duplicate pointerup swipes", () => {
    render(<App />);
    const card = getCard();

    pointerDown(card, 100);
    pointerUp(card, 180);
    pointerUp(card, 180);

    expect(screen.getByRole("heading", { name: "Thanh Truc, 22" })).toBeInTheDocument();
    expect(screen.getByText("Total Swipes").parentElement).toHaveTextContent("1");
  });

  it("supports touch pointer events", () => {
    render(<App />);
    drag(100, 170, 100, 100, { pointerType: "touch" });

    expect(score()).toHaveTextContent("10");
  });

  it("ignores non-primary pointers", () => {
    render(<App />);
    drag(100, 180, 100, 100, {
      pointerId: 2,
      isPrimary: false
    });

    expect(score()).toHaveTextContent("0");
  });

  it("does not apply an old gesture to the next card", () => {
    render(<App />);
    const card = getCard();

    pointerDown(card, 100);

    fireEvent.click(
      screen.getByRole("button", { name: "Like current profile" })
    );

    pointerUp(card, 180);

    expect(screen.getByRole("heading", { name: "Thanh Truc, 22" })).toBeInTheDocument();
    expect(screen.getByText("Total Swipes").parentElement).toHaveTextContent("1");
  });

  it("allows undo after pointer swipe", () => {
    render(<App />);
    drag(100, 180);

    fireEvent.click(
      screen.getByRole("button", { name: "Undo last swipe" })
    );

    expect(screen.getByRole("heading", { name: "Minh Anh, 21" })).toBeInTheDocument();
    expect(score()).toHaveTextContent("0");
  });
});