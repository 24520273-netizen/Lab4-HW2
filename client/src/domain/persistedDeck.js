import {
  SWIPE_TYPES,
  createDeck,
  swipeCard
} from "./swipeDeck";

const validTypes = new Set(Object.values(SWIPE_TYPES));

export function applyPersistedSwipe(deck, record) {
  if (
    !record ||
    typeof record._id !== "string" ||
    typeof record.profileId !== "string" ||
    !validTypes.has(record.type)
  ) {
    throw new Error("Invalid persisted swipe record");
  }

  const next = swipeCard(
    deck,
    record.type,
    record.profileId
  );

  if (next === deck) {
    throw new Error("Persisted swipe order mismatch");
  }

  const history = [
    ...next.history.slice(0, -1),
    {
      ...next.history.at(-1),
      swipeId: record._id
    }
  ];

  return {
    ...next,
    history
  };
}

export function hydrateDeck(profiles, records) {
  if (!Array.isArray(profiles) || !Array.isArray(records)) {
    throw new Error("Invalid deck API response");
  }

  return records.reduce(
    (deck, record) => applyPersistedSwipe(deck, record),
    createDeck(profiles)
  );
}