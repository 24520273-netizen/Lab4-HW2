import { SWIPE_TYPES } from "../domain/swipeDeck";

export default function SwipeControls({
  onSwipe,
  onUndo,
  hasCard,
  canUndo
}) {
  return (
    <div className="swipe-controls" role="group" aria-label="Swipe controls">
      <button
        type="button"
        className="action dislike"
        disabled={!hasCard}
        onClick={() => onSwipe(SWIPE_TYPES.DISLIKE)}
        aria-label="Dislike current profile"
      >
        <span aria-hidden="true">X</span>
        Dislike
      </button>

      <button
        type="button"
        className="action super-like"
        disabled={!hasCard}
        onClick={() => onSwipe(SWIPE_TYPES.SUPER_LIKE)}
        aria-label="Super like current profile"
      >
        <span aria-hidden="true">&#9733;</span>
        Super Like
      </button>

      <button
        type="button"
        className="action like"
        disabled={!hasCard}
        onClick={() => onSwipe(SWIPE_TYPES.LIKE)}
        aria-label="Like current profile"
      >
        <span aria-hidden="true">&#9829;</span>
        Like
      </button>

      <button
        type="button"
        className="action undo"
        disabled={!canUndo}
        onClick={onUndo}
        aria-label="Undo last swipe"
      >
        <span aria-hidden="true">&#8630;</span>
        Undo
      </button>
    </div>
  );
}