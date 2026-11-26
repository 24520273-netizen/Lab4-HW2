// @vitest-environment jsdom

import { StrictMode } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import { useSwipeKeyboard } from "./useSwipeKeyboard";

describe("Keyboard listener lifecycle", () => {
  it("does not duplicate listeners and cleans up on unmount", () => {
    const onSwipe = vi.fn();
    const onUndo = vi.fn();

    function Harness() {
      useSwipeKeyboard({
        onSwipe,
        onUndo,
        hasCard: true,
        canUndo: false
      });

      return <div>Keyboard harness</div>;
    }

    const { unmount } = render(
      <StrictMode>
        <Harness />
      </StrictMode>
    );

    fireEvent.keyDown(document, { key: "ArrowRight" });

    expect(onSwipe).toHaveBeenCalledTimes(1);
    expect(onSwipe).toHaveBeenCalledWith("LIKE");

    unmount();

    fireEvent.keyDown(document, { key: "ArrowRight" });

    expect(onSwipe).toHaveBeenCalledTimes(1);
  });
});