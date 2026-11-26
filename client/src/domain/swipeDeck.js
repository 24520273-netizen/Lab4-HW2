export const SWIPE_TYPES = Object.freeze({
  LIKE: "LIKE",
  DISLIKE: "DISLIKE",
  SUPER_LIKE: "SUPER_LIKE"
});

const validTypes = new Set(Object.values(SWIPE_TYPES));

export function createDeck(profiles) {
  return {
    queue: [...profiles],
    history: []
  };
}

export function getCurrentCard(state) {
  return state.queue[0] ?? null;
}

export function swipeCard(state, type, profileId) {
  const current = getCurrentCard(state);

  if (!current || !validTypes.has(type)) {
    return state;
  }

  if (current.id !== profileId) {
    return state;
  }

  const action = {
    profile: current,
    type
  };

  return {
    queue: state.queue.slice(1),
    history: [...state.history, action]
  };
}

export function undoSwipe(state) {
  if (state.history.length === 0) {
    return state;
  }

  const lastAction = state.history.at(-1);

  return {
    queue: [lastAction.profile, ...state.queue],
    history: state.history.slice(0, -1)
  };
}

export function deriveScore(history) {
  return history.reduce((score, action) => {
    return score + (action.type === SWIPE_TYPES.LIKE ? 10 : -5);
  }, 0);
}