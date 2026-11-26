import { describe, expect, it } from "vitest";
import {
  SWIPE_TYPES,
  createDeck,
  getCurrentCard,
  swipeCard,
  undoSwipe,
  deriveScore
} from "./swipeDeck";

const profiles = [
  { id: "p1", name: "An" },
  { id: "p2", name: "Binh" },
  { id: "p3", name: "Chi" }
];

describe("Swipe Deck Domain", () => {
  it("initializes queue and empty history", () => {
    const state = createDeck(profiles);
    expect(state.queue).toEqual(profiles);
    expect(state.history).toEqual([]);
  });

  it("returns the first profile", () => {
    expect(getCurrentCard(createDeck(profiles))).toEqual(profiles[0]);
  });

  it("removes exactly one profile after a swipe", () => {
    const state = swipeCard(
      createDeck(profiles),
      SWIPE_TYPES.LIKE,
      "p1"
    );

    expect(state.queue).toEqual(profiles.slice(1));
    expect(state.history).toHaveLength(1);
  });

  it("preserves FIFO queue order", () => {
    let state = createDeck(profiles);
    state = swipeCard(state, SWIPE_TYPES.LIKE, "p1");
    state = swipeCard(state, SWIPE_TYPES.DISLIKE, "p2");

    expect(getCurrentCard(state)).toEqual(profiles[2]);
  });

  it("records the correct profile and action", () => {
    const state = swipeCard(
      createDeck(profiles),
      SWIPE_TYPES.SUPER_LIKE,
      "p1"
    );

    expect(state.history[0]).toEqual({
      profile: profiles[0],
      type: SWIPE_TYPES.SUPER_LIKE
    });
  });

  it("restores the last swiped profile using LIFO", () => {
    let state = createDeck(profiles);
    state = swipeCard(state, SWIPE_TYPES.LIKE, "p1");
    state = swipeCard(state, SWIPE_TYPES.DISLIKE, "p2");
    state = undoSwipe(state);

    expect(state.queue).toEqual([profiles[1], profiles[2]]);
    expect(state.history).toHaveLength(1);
  });

  it("restores original order after multiple undos", () => {
    let state = createDeck(profiles);
    state = swipeCard(state, SWIPE_TYPES.LIKE, "p1");
    state = swipeCard(state, SWIPE_TYPES.DISLIKE, "p2");
    state = undoSwipe(undoSwipe(state));

    expect(state.queue).toEqual(profiles);
    expect(state.history).toEqual([]);
  });

  it("does nothing when undo history is empty", () => {
    const state = createDeck(profiles);
    expect(undoSwipe(state)).toBe(state);
  });

  it("derives zero score from empty history", () => {
    expect(deriveScore([])).toBe(0);
  });

  it("derives asymmetric score from history", () => {
    expect(deriveScore([
      { type: SWIPE_TYPES.LIKE },
      { type: SWIPE_TYPES.LIKE },
      { type: SWIPE_TYPES.DISLIKE },
      { type: SWIPE_TYPES.SUPER_LIKE }
    ])).toBe(10);
  });

  it("updates derived score after undo", () => {
    let state = createDeck(profiles);
    state = swipeCard(state, SWIPE_TYPES.LIKE, "p1");
    state = swipeCard(state, SWIPE_TYPES.DISLIKE, "p2");

    expect(deriveScore(state.history)).toBe(5);

    state = undoSwipe(state);

    expect(deriveScore(state.history)).toBe(10);
  });

  it("handles an exhausted deck", () => {
    let state = createDeck(profiles);

    for (const profile of profiles) {
      state = swipeCard(state, SWIPE_TYPES.LIKE, profile.id);
    }

    expect(state.queue).toEqual([]);
    expect(getCurrentCard(state)).toBeNull();
    expect(state.history).toHaveLength(3);
  });

  it("ignores swipes when the queue is empty", () => {
    const state = createDeck([]);
    expect(swipeCard(state, SWIPE_TYPES.LIKE, "p1")).toBe(state);
  });

  it("rejects unsupported action types", () => {
    const state = createDeck(profiles);
    expect(swipeCard(state, "INVALID", "p1")).toBe(state);
  });

  it("prevents duplicate or stale profile swipes", () => {
    const state = swipeCard(
      createDeck(profiles),
      SWIPE_TYPES.LIKE,
      "p1"
    );

    const duplicate = swipeCard(state, SWIPE_TYPES.LIKE, "p1");

    expect(duplicate).toBe(state);
    expect(duplicate.history).toHaveLength(1);
  });

  it("does not mutate the previous state", () => {
    const original = createDeck(profiles);
    const updated = swipeCard(original, SWIPE_TYPES.LIKE, "p1");

    expect(original.queue).toEqual(profiles);
    expect(original.history).toEqual([]);
    expect(updated).not.toBe(original);
  });

  it("does not store score as independent state", () => {
    const state = createDeck(profiles);
    expect(state).not.toHaveProperty("score");
  });

  it("allows swiping a restored profile again", () => {
    let state = createDeck(profiles);
    state = swipeCard(state, SWIPE_TYPES.LIKE, "p1");
    state = undoSwipe(state);
    state = swipeCard(state, SWIPE_TYPES.DISLIKE, "p1");

    expect(state.history).toHaveLength(1);
    expect(deriveScore(state.history)).toBe(-5);
  });
});