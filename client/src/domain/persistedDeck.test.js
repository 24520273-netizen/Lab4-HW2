import { describe, expect, it } from "vitest";
import { deriveScore, undoSwipe } from "./swipeDeck";
import { applyPersistedSwipe, hydrateDeck } from "./persistedDeck";

const profiles = [
  { id: "p1", name: "Minh Anh" },
  { id: "p2", name: "Thanh Truc" },
  { id: "p3", name: "Gia Han" }
];

const records = [
  { _id: "a1", profileId: "p1", type: "LIKE" },
  { _id: "a2", profileId: "p2", type: "DISLIKE" }
];

describe("Persisted Deck Integration", () => {
  it("creates a deck with empty history", () => {
    const deck = hydrateDeck(profiles, []);

    expect(deck.queue).toEqual(profiles);
    expect(deck.history).toEqual([]);
  });

  it("restores persisted swipe history", () => {
    const deck = hydrateDeck(profiles, records);

    expect(deck.queue).toEqual([profiles[2]]);
    expect(deck.history).toHaveLength(2);
    expect(deck.history[1].swipeId).toBe("a2");
  });

  it("restores the correct derived score", () => {
    const deck = hydrateDeck(profiles, records);

    expect(deriveScore(deck.history)).toBe(5);
  });

  it("supports LIFO Undo after hydration", () => {
    const deck = hydrateDeck(profiles, records);
    const undone = undoSwipe(deck);

    expect(undone.queue).toEqual([
      profiles[1],
      profiles[2]
    ]);

    expect(deriveScore(undone.history)).toBe(10);
  });

  it("rejects an out-of-order record", () => {
    expect(() => hydrateDeck(profiles, [records[1]])).toThrow(
      "Persisted swipe order mismatch"
    );
  });

  it("rejects invalid persisted actions", () => {
    expect(() => hydrateDeck(profiles, [
      { _id: "bad", profileId: "p1", type: "INVALID" }
    ])).toThrow();
  });

  it("rejects invalid API response data", () => {
    expect(() => hydrateDeck(null, [])).toThrow();
  });

  it("rejects duplicate persisted actions", () => {
    expect(() => hydrateDeck(profiles, [
      records[0],
      records[0]
    ])).toThrow();
  });

  it("allows applying a newly persisted swipe", () => {
    const deck = hydrateDeck(profiles, []);
    const updated = applyPersistedSwipe(deck, records[0]);

    expect(updated.queue[0].id).toBe("p2");
    expect(updated.history[0].swipeId).toBe("a1");
  });
});