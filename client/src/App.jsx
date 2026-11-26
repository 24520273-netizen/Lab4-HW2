import { useCallback, useState } from "react";
import { profiles } from "./data/profiles";
import { useSwipeKeyboard } from "./hooks/useSwipeKeyboard";
import {
  createDeck,
  getCurrentCard,
  swipeCard,
  undoSwipe,
  deriveScore
} from "./domain/swipeDeck";
import ProfileCard from "./components/ProfileCard";
import SwipeControls from "./components/SwipeControls";
import SwipeHistory from "./components/SwipeHistory";
import "./App.css";

export default function App() {
  const [deck, setDeck] = useState(() => createDeck(profiles));

  const currentCard = getCurrentCard(deck);
  const score = deriveScore(deck.history);

  const handleSwipe = useCallback((type, expectedProfileId) => {
    const profileId = expectedProfileId ?? currentCard?.id;

    if (!profileId) return;

    setDeck((previous) =>
      swipeCard(previous, type, profileId)
    );
  }, [currentCard]);

  const handleUndo = useCallback(() => {
    setDeck((previous) => undoSwipe(previous));
  }, []);

  useSwipeKeyboard({
    onSwipe: handleSwipe,
    onUndo: handleUndo,
    hasCard: Boolean(currentCard),
    canUndo: deck.history.length > 0
  });

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand">HEART<span>SYNC</span></div>
        <span className="edition">UIT WEB APPLICATION</span>
      </header>

      <main className="main-content">
        <section className="intro">
          <span className="eyebrow">THE CARD-SWIPE EXPERIENCE</span>
          <h1>{"H\u1EB9n H\u00F2 Nh\u01B0ng Kh\u00F4ng Y\u00EAu"}</h1>
          <p>Make your choice. Every swipe tells a story.</p>
        </section>

        <section className="stats" aria-label="Deck statistics" aria-live="polite">
          <div className="stat">
            <span>Compatibility Score</span>
            <strong className={score < 0 ? "negative" : "positive"}>{score}</strong>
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
          <section className="deck-panel" aria-label="Profile deck">
            <ProfileCard profile={currentCard} onSwipe={handleSwipe} />

            <SwipeControls
              onSwipe={handleSwipe}
              onUndo={handleUndo}
              hasCard={Boolean(currentCard)}
              canUndo={deck.history.length > 0}
            />

            <p className="deck-note">Choose carefully. You can always undo your last swipe.</p>
          </section>

          <SwipeHistory history={deck.history} />
        </div>
      </main>

      <footer>HEARTSYNC &middot; Lab 4 Homework 2 &middot; UIT</footer>
    </div>
  );
}