import { useEffect, useRef } from "react";
import { SWIPE_TYPES } from "../domain/swipeDeck";

const SWIPE_THRESHOLD = 50;

export function useSwipePointer({ profileId, onSwipe }) {
  const gestureRef = useRef(null);

  useEffect(() => {
    return () => {
      gestureRef.current = null;
    };
  }, []);

  function onPointerDown(event) {
    if (
      !profileId ||
      typeof onSwipe !== "function" ||
      event.isPrimary === false ||
      (event.pointerType === "mouse" && event.button !== 0) ||
      gestureRef.current
    ) {
      return;
    }

    gestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      profileId
    };

    if (typeof event.currentTarget.setPointerCapture === "function") {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  }

  function onPointerUp(event) {
    const start = gestureRef.current;

    if (!start || start.pointerId !== event.pointerId) {
      return;
    }

    gestureRef.current = null;

    const dx = event.clientX - start.startX;
    const dy = event.clientY - start.startY;

    if (
      !Number.isFinite(dx) ||
      !Number.isFinite(dy) ||
      Math.abs(dx) <= SWIPE_THRESHOLD ||
      Math.abs(dx) <= Math.abs(dy)
    ) {
      return;
    }

    const action = dx > 0
      ? SWIPE_TYPES.LIKE
      : SWIPE_TYPES.DISLIKE;

    onSwipe(action, start.profileId);
  }

  function cancelGesture(event) {
    if (gestureRef.current?.pointerId === event.pointerId) {
      gestureRef.current = null;
    }
  }

  return {
    onPointerDown,
    onPointerUp,
    onPointerCancel: cancelGesture,
    onLostPointerCapture: cancelGesture
  };
}