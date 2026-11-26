import { useCallback, useEffect, useRef, useState } from "react";
import {
  createDeck,
  deriveScore,
  getCurrentCard,
  undoSwipe
} from "./domain/swipeDeck";
import {
  applyPersistedSwipe,
  hydrateDeck
} from "./domain/persistedDeck";
import {
  createSwipe,
  deleteSwipe,
  getProfiles,
  getSwipes
} from "./services/swipeApi";
import { useSwipeKeyboard } from "./hooks/useSwipeKeyboard";
import ProfileCard from "./components/ProfileCard";
import SwipeControls from "./components/SwipeControls";
import SwipeHistory from "./components/SwipeHistory";
import "./App.css";

export default function App() {
  const [deck, setDeck] = useState(() => createDeck([]));
  const [phase, setPhase] = useState("loading");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  const deckRef = useRef(deck);
  const profilesRef = useRef([]);
  const busyRef = useRef(false);
  const mountedRef = useRef(false);
  const mutationControllerRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      mutationControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadDeck() {
      try {
        const [profiles, records] = await Promise.all([
          getProfiles(controller.signal),
          getSwipes(controller.signal)
        ]);

        const restored = hydrateDeck(profiles, records);

        if (!active) return;

        profilesRef.current = profiles;
        deckRef.current = restored;
        setDeck(restored);
        setError("");
        setPhase("ready");
      } catch (loadError) {
        if (!active || loadError.name === "AbortError") return;

        setError(`Unable to load deck: ${loadError.message}`);
        setPhase("error");
      }
    }

    loadDeck();

    return () => {
      active = false;
      controller.abort();
    };
  }, [retryKey]);

  const reconcile = useCallback(async (originalError, signal) => {
    if (!mountedRef.current) return;

    try {
      const records = await getSwipes(signal);
      const restored = hydrateDeck(profilesRef.current, records);

      if (!mountedRef.current) return;

      deckRef.current = restored;
      setDeck(restored);
      setError(
        `Request failed: ${originalError.message}. History synchronized with server.`
      );
    } catch (syncError) {
      if (!mountedRef.current) return;

      setError(
        `Unable to verify server state: ${syncError.message}. Retry loading before continuing.`
      );
      setPhase("error");
    }
  }, []);

  const handleSwipe = useCallback(async (type, expectedProfileId) => {
    if (phase !== "ready" || busyRef.current) return;

    const current = getCurrentCard(deckRef.current);

    if (!current) return;

    if (expectedProfileId && expectedProfileId !== current.id) {
      return;
    }

    busyRef.current = true;
    setPending(true);
    setError("");

    const controller = new AbortController();
    mutationControllerRef.current = controller;

    try {
      const record = await createSwipe(
        current.id,
        type,
        controller.signal
      );

      if (!mountedRef.current) return;

      const next = applyPersistedSwipe(deckRef.current, record);

      deckRef.current = next;
      setDeck(next);
    } catch (swipeError) {
      if (mountedRef.current) {
        await reconcile(swipeError, controller.signal);
      }
    } finally {
      busyRef.current = false;
      mutationControllerRef.current = null;

      if (mountedRef.current) {
        setPending(false);
      }
    }
  }, [phase, reconcile]);

  const handleUndo = useCallback(async () => {
    if (phase !== "ready" || busyRef.current) return;

    const latest = deckRef.current.history.at(-1);

    if (!latest) return;

    if (!latest.swipeId) {
      setError("Missing persisted swipe ID. Reload the deck.");
      return;
    }

    busyRef.current = true;
    setPending(true);
    setError("");

    const controller = new AbortController();
    mutationControllerRef.current = controller;

    try {
      await deleteSwipe(latest.swipeId, controller.signal);

      if (!mountedRef.current) return;

      const next = undoSwipe(deckRef.current);

      deckRef.current = next;
      setDeck(next);
    } catch (undoError) {
      if (mountedRef.current) {
        await reconcile(undoError, controller.signal);
      }
    } finally {
      busyRef.current = false;
      mutationControllerRef.current = null;

      if (mountedRef.current) {
        setPending(false);
      }
    }
  }, [phase, reconcile]);

  const currentCard = getCurrentCard(deck);
  const score = deriveScore(deck.history);

  const controlsEnabled = phase === "ready" && !pending;
  const hasCard = controlsEnabled && Boolean(currentCard);
  const canUndo = controlsEnabled && deck.history.length > 0;

  useSwipeKeyboard({
    onSwipe: handleSwipe,
    onUndo: handleUndo,
    hasCard,
    canUndo
  });

  function retryLoading() {
    if (busyRef.current) return;

    setError("");
    setPhase("loading");
    setRetryKey((value) => value + 1);
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <div className="brand">HEART<span>SYNC</span></div>
        <span className="edition">UIT WEB APPLICATION</span>
      </header>

      <main id="main-content" className="main-content" tabIndex={-1}>
        <section className="intro">
          <span className="eyebrow">THE CARD-SWIPE EXPERIENCE</span>
          <h1>Hẹn Hò Nhưng Không Yêu</h1>
          <p>Make your choice. Every swipe tells a story.</p>
        </section>

        <section className="stats" aria-label="Deck statistics" aria-live="polite">
          <div className="stat">
            <span>Compatibility Score</span>
            <strong className={score < 0 ? "negative" : "positive"}>
              {score}
            </strong>
          </div>

          <div className="stat">
            <span>Remaining Cards</span>
            <strong>{deck.queue.length}</strong>
          </div>

          <div className="stat">
            <span>Total Swipes</span>
            <strong>{deck.history.length}</strong>
          </div>
        </section>

        <div className="deck-layout">
          <section className="deck-panel" aria-label="Profile deck" aria-busy={pending}>
            {phase === "loading" && (
              <div className="status-panel" role="status">
                <h2>Loading profiles...</h2>
                <p>Connecting to the database.</p>
              </div>
            )}

            {phase === "error" && (
              <div className="status-panel">
                <h2>Connection unavailable</h2>
                <p role="alert">{error}</p>
                <button
                  type="button"
                  className="retry-button"
                  onClick={retryLoading}
                >
                  Retry loading
                </button>
              </div>
            )}

            {phase === "ready" && (
              <>
                {deck.queue.length === 0 && deck.history.length === 0 ? (
                  <div className="status-panel">
                    <h2>No profiles available</h2>
                    <p>The database does not contain any profiles yet.</p>
                  </div>
                ) : (
                  <ProfileCard
                    profile={currentCard}
                    onSwipe={handleSwipe}
                  />
                )}

                <SwipeControls
                  onSwipe={handleSwipe}
                  onUndo={handleUndo}
                  hasCard={hasCard}
                  canUndo={canUndo}
                />

                <p id="keyboard-hint" className="keyboard-hint">
                  Keyboard: Left = Dislike · Right = Like · Up = Super Like · Backspace = Undo
                </p>

                <p className="deck-note" role="status" aria-live="polite">
                  {pending
                    ? "Saving your action..."
                    : "Choose carefully. You can always undo your last swipe."}
                </p>

                {error && <p className="request-error" role="alert">{error}</p>}
              </>
            )}
          </section>

          <SwipeHistory history={deck.history} />
        </div>
      </main>

      <footer>HEARTSYNC &middot; Lab 4 Homework 2 &middot; UIT</footer>
    </div>
  );
}