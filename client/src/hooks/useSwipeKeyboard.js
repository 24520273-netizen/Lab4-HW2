import { useEffect } from "react";
import { SWIPE_TYPES } from "../domain/swipeDeck";

function isEditableTarget(target) {
  if (!(target instanceof Element)) {
    return false;
  }

  return Boolean(
    target.closest(
      'input, textarea, select, [contenteditable], [role="textbox"]'
    )
  );
}

export function useSwipeKeyboard({
  onSwipe,
  onUndo,
  hasCard,
  canUndo
}) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        isEditableTarget(event.target)
      ) {
        return;
      }

      const actions = {
        ArrowLeft: SWIPE_TYPES.DISLIKE,
        ArrowRight: SWIPE_TYPES.LIKE,
        ArrowUp: SWIPE_TYPES.SUPER_LIKE
      };

      if (event.key === "Backspace") {
        event.preventDefault();

        if (canUndo) {
          onUndo();
        }

        return;
      }

      const action = actions[event.key];

      if (action && hasCard) {
        event.preventDefault();
        onSwipe(action);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onSwipe, onUndo, hasCard, canUndo]);
}