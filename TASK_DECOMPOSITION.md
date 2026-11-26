# Task Decomposition

## Project
Full-Stack Interactive Card-Swipe Deck
Hen Ho Nhung Khong Yeu Edition

## Commit Plan

| ID | Task | Verification | Status |
|---|---|---|---|
| 01 | Project initialization | Lint, test, build | PASS |
| 02 | Architecture and contracts | Documentation review | PASS |
| 03 | Domain contract tests | 18 expected failing tests | PASS |
| 04 | Queue, LIFO undo and score | 18/18 domain tests passed | PASS |
| 05 | Responsive card deck | Component tests | TODO |
| 06 | Keyboard controls | Keyboard and cleanup tests | TODO |
| 07 | Pointer gestures | 14 pointer tests and browser verification | PASS |
| 08 | Express and Mongoose models | Tests and real MongoDB connection | PASS |
| 09 | REST API and persistence | Real MongoDB integration and Undo tests | PASS |
| 10 | Frontend-backend integration | API, recovery, reload and browser tests | PASS |
| 11 | Accessibility and reliability | Browser and mobile audit | TODO |
| 12 | Final documentation | Final lint, test, build and evidence checklist | PASS |

## Domain Contracts
- Profiles have stable IDs and deterministic ordering.
- The queue exposes the first available profile.
- A successful swipe removes exactly one profile.
- History stores successful actions chronologically.
- Undo restores the latest profile to the queue front.
- Undo follows LIFO ordering.
- Empty history undo changes nothing.
- Score is derived exclusively from history.
- LIKE adds 10 points.
- DISLIKE and SUPER_LIKE subtract 5 points.
- Failed requests preserve the current state.

## Keyboard Contracts
- ArrowLeft: DISLIKE.
- ArrowRight: LIKE.
- ArrowUp: SUPER_LIKE.
- Backspace: Undo.
- Ignore shortcuts inside editable elements.
- Ignore repeated keydown events.
- Clean up listeners on unmount.

## Pointer Contracts
- pointerdown records the starting position.
- dx > 50: LIKE.
- dx < -50: DISLIKE.
- Absolute dx <= 50: no action.
- Cancelled gestures produce no action.
- One gesture produces at most one swipe.

## Backend Contracts
- Express and Mongoose 8.
- Read MONGODB_URI from the environment.
- Fail startup when MONGODB_URI is missing.
- Connect using async/await.
- Do not use deprecated connection flags.
- GET /api/profiles returns ordered profiles using lean().
- POST /api/swipe validates profileId and type.
- Valid creation returns HTTP 201.
- Invalid payload returns HTTP 400.
- Unknown profile returns HTTP 404.
- Duplicate active swipe returns HTTP 409.
- Unexpected server error returns HTTP 500.
- GET /api/swipes restores persisted history.
- DELETE /api/swipe/:id undoes only the latest swipe.

## Implementation Assumptions
- SUPER_LIKE is an implementation-defined action.
- Its score follows the slide's non-LIKE rule.
- History and undo endpoints extend the slide requirements.
- A shared single-user demo deck is used.
- Authentication is outside the required scope.

## Integration Contracts
- Load profiles and history before enabling controls.
- Lock interactions during pending mutations.
- Apply local mutations only after API success.
- Recover persisted history after ambiguous network failures.
- Reload reconstructs the remaining queue and score.
- Enforce unique active swipes in the database.

## Required Verification
- Keyboard left, right, up and Backspace.
- Pointer left, right, threshold and cancellation.
- Queue order and LIFO undo.
- Empty history undo.
- Derived score and score after undo.
- Duplicate swipe prevention.
- GET profiles and valid/invalid POST swipe.
- MongoDB persistence and connection failure.
- Frontend API failure.
- Responsive design and accessibility.
- React listener cleanup.
- Final lint, test and build.