# Development Plan: Plump Scorekeeper PWA

## 1. Purpose

This development plan describes how to implement the Plump Scorekeeper PWA from the functional specification. The app is a backend-free, offline-capable scorekeeper for the card game Plump, with local persistence, responsive layout, and English/Swedish localization.

The plan is optimized for iterative implementation in small steps. Each step should be possible to complete, test, and review independently.

## 2. Technology Choices

### 2.1 Frontend Framework

Use **React + TypeScript**.

Reasoning:

- Suitable for a small interactive app with multi-step state.
- TypeScript makes game state, scoring rules, and validation easier to keep safe.
- React works well for responsive component composition.

### 2.2 Build Tool

Use **Vite**.

Reasoning:

- Minimal setup.
- Fast development server.
- Good support for PWA plugins and static deployment.

### 2.3 PWA Support

Use **vite-plugin-pwa**.

Reasoning:

- Handles manifest generation and service worker registration.
- Keeps offline support simple.
- Avoids writing a custom service worker in the first version.

### 2.4 Persistence

Use **localStorage** for the first version.

Reasoning:

- The data model is small.
- One active game is enough for the first version.
- Simpler than IndexedDB.
- Easy to inspect and test.

If future versions support multiple saved games, export/import, or larger histories, the persistence layer can be migrated to IndexedDB without changing the domain model.

### 2.5 Testing

Use **Vitest + React Testing Library**.

Reasoning:

- Works naturally with Vite.
- Supports fast unit tests for scoring and validation.
- React Testing Library supports user-oriented UI tests.

### 2.6 Styling

Use plain CSS with CSS modules or a small global stylesheet.

Reasoning:

- The app is small.
- Avoids unnecessary framework dependencies.
- Easier to keep responsive behavior explicit.

## 3. Target Project Structure

```text
plump-scorekeeper/
  index.html
  package.json
  vite.config.ts
  tsconfig.json
  public/
    icons/
      icon-192.png
      icon-512.png
  src/
    main.tsx
    App.tsx
    App.css
    domain/
      gameTypes.ts
      scoring.ts
      validation.ts
      roundSequence.ts
      totals.ts
    persistence/
      gameStorage.ts
    localization/
      language.ts
      messages.ts
      useMessages.ts
    components/
      SetupScreen.tsx
      BiddingScreen.tsx
      ResultEntryScreen.tsx
      RoundSummaryScreen.tsx
      Scoreboard.tsx
      RoundHistory.tsx
      ConfirmDialog.tsx
    __tests__/
      scoring.test.ts
      validation.test.ts
      roundSequence.test.ts
      persistence.test.ts
      app-flow.test.tsx
```

## 4. Core Domain Model

Create TypeScript types that represent the app state independently from the UI.

```ts
type GamePhase =
  | 'setup'
  | 'bidding'
  | 'result-entry'
  | 'round-summary'
  | 'complete';

type Player = {
  id: string;
  name: string;
};

type ScoringRuleId = 'family-trailing-zero-leading-one';

type RoundDefinition = {
  roundNumber: number;
  cards: number;
};

type CompletedRound = {
  roundNumber: number;
  cards: number;
  bids: Record<string, number>;
  tricks: Record<string, number>;
  scores: Record<string, number>;
};

type CurrentRoundDraft = {
  roundNumber: number;
  cards: number;
  bids: Record<string, number | null>;
  tricks: Record<string, number | null>;
};

type Game = {
  id: string;
  createdAt: string;
  phase: GamePhase;
  players: Player[];
  scoringRuleId: ScoringRuleId;
  roundDefinitions: RoundDefinition[];
  completedRounds: CompletedRound[];
  currentRound: CurrentRoundDraft | null;
};
```

## 5. Implementation Steps

## Step 1 — Create the Vite React TypeScript project

Status: Completed — 2026-04-27

### Goal

Create the basic application skeleton and verify that it runs locally.

### Deliverables

- Vite React TypeScript app.
- Basic app title: `Plump Scorekeeper`.
- Initial CSS reset and responsive viewport setup.
- Test setup with Vitest and React Testing Library.

### Suggested Commands

```bash
npm create vite@latest plump-scorekeeper -- --template react-ts
cd plump-scorekeeper
npm install
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

### Verification

```bash
npm run dev
npm run build
npm test
```

### Expected Result

The app starts locally, builds successfully, and has a working empty test suite.

---

## Step 2 — Add domain types and family scoring rule

Status: Completed — 2026-04-27

### Goal

Implement the core domain types and the required family scoring rule.

### Deliverables

- `src/domain/gameTypes.ts`
- `src/domain/scoring.ts`
- Unit tests for scoring.

### Required Scoring Behavior

Family rule:

- Wrong guess: `0` points.
- Correct `0`: `10` points.
- Correct `1`: `11` points.
- Correct `2` or more: `bid × 10`.

### Example Test Cases

| Bid | Tricks | Expected Score |
|---:|---:|---:|
| 0 | 0 | 10 |
| 1 | 1 | 11 |
| 2 | 2 | 20 |
| 5 | 5 | 50 |
| 2 | 3 | 0 |
| 3 | 2 | 0 |

### Verification

```bash
npm test -- scoring
npm run build
```

### Expected Result

The family scoring rule is deterministic and covered by tests.

---

## Step 3 — Add round sequence generation

Status: Completed — 2026-04-27

### Goal

Generate the configured list of rounds for a game.

### Deliverables

- `src/domain/roundSequence.ts`
- Unit tests for round generation.

### Required Behavior

Support at least:

1. Increasing sequence from `1` to maximum cards.
2. Up-and-down sequence from `1` to maximum cards and back down to `1`, without repeating the maximum twice.

Example for max `5`:

```text
1, 2, 3, 4, 5, 4, 3, 2, 1
```

### Verification

```bash
npm test -- roundSequence
npm run build
```

### Expected Result

Round definitions are generated consistently and safely reject invalid maximum-card values.

---

## Step 4 — Add validation logic

Status: Implemented, pending local verification — 2026-04-27

### Goal

Implement validation independent from UI components.

### Deliverables

- `src/domain/validation.ts`
- Unit tests for setup, bidding, and result-entry validation.

### Required Validation

Setup validation:

- At least two players.
- No empty player names.
- Round sequence must contain at least one round.
- A scoring rule must be selected.

Bidding validation:

- One bid per player.
- Bid must be an integer.
- Bid must be `0` or greater.
- Bid must not exceed the number of cards in the round.

Result validation:

- One tricks-taken value per player.
- Tricks taken must be an integer.
- Tricks taken must be `0` or greater.
- Tricks taken must not exceed the number of cards in the round.
- Sum of tricks taken must equal the number of cards in the round.

### Verification

```bash
npm test -- validation
npm run build
```

### Expected Result

Invalid game states are rejected before the UI flow depends on them.

---

## Step 5 — Add localization foundation

Status: Implemented, pending local verification — 2026-04-27

### Goal

Add English and Swedish localization with language detection from browser/device settings.

### Deliverables

- `src/localization/messages.ts`
- `src/localization/language.ts`
- `src/localization/useMessages.ts`
- Tests for language detection fallback.

### Required Behavior

- Swedish browser/device language displays Swedish.
- All other languages default to English.
- User-facing strings are retrieved from localization messages, not hardcoded in components.

### Suggested Message Groups

- App title and navigation.
- Setup labels.
- Bidding labels.
- Result-entry labels.
- Scoreboard labels.
- Validation messages.
- Confirmation messages.
- Empty states.

### Verification

```bash
npm test -- language
npm run build
```

### Expected Result

The app can render either English or Swedish text based on detected language.

---

## Step 6 — Build setup screen

Status: Implemented, pending local verification

### Goal

Allow the user to configure a game before it starts.

### Deliverables

- `src/components/SetupScreen.tsx`
- Player add, edit, remove, and reorder behavior.
- Scoring rule selection.
- Round maximum-card input.
- Round sequence type selection.
- Start game action.
- UI tests for setup behavior.

### Required Behavior

The user can:

1. Add at least two players.
2. Rename players.
3. Remove players before the game starts.
4. Reorder players before the game starts.
5. Select the family scoring rule.
6. Configure maximum cards.
7. Choose increasing or up-and-down round sequence.
8. Start a valid game.

### Verification

```bash
npm test -- SetupScreen
npm run build
```

### Expected Result

A valid game can be created from the UI, and invalid setup states show localized validation messages.

---

## Step 7 — Build bidding screen

Status: Implemented, pending local verification — 2026-04-27

### Goal

Allow bid entry for the current round.

### Deliverables

- `src/components/BiddingScreen.tsx`
- Bid input per player.
- Total bid feedback.
- Validation before moving to result entry.
- UI tests for bidding behavior.

### Required Behavior

The screen shows:

- Current round number.
- Number of cards.
- One bid input per player.
- Total bids compared with available tricks.
- A continue action to result entry.

The app should highlight invalid bids and block progression until all bids are valid.

### Verification

```bash
npm test -- BiddingScreen
npm run build
```

### Expected Result

The user can enter valid bids and move to result entry without losing data.

---

## Step 8 — Build result-entry screen

Status: Completed — 2026-04-27

### Goal

Allow entry of actual tricks taken and preview calculated scores.

### Deliverables

- `src/components/ResultEntryScreen.tsx`
- Tricks-taken input per player.
- Live total-tricks feedback.
- Live score preview when possible.
- Save round action.
- UI tests for result validation.

### Required Behavior

The screen shows:

- Current round number.
- Number of cards.
- Each player’s bid.
- Input for tricks taken.
- Calculated score preview.
- Validation that total tricks taken equals cards in the round.

### Verification

```bash
npm test -- ResultEntryScreen
npm run build
```

### Expected Result

The app prevents invalid trick totals and calculates preview scores correctly.

---

## Step 9 — Complete rounds and calculate totals

Status: Completed — 2026-04-27

### Goal

Persist completed round data in app state and calculate running totals.

### Deliverables

- `src/domain/totals.ts`
- Round completion transition logic.
- Total score calculation.
- Unit tests for totals and completed-round state.

### Required Behavior

When a round is saved:

1. Scores are calculated from bids and tricks taken.
2. A completed round is appended to game history.
3. Totals are recalculated from all completed rounds.
4. The app moves to round summary.
5. If no rounds remain, the app can move to game complete after summary.

### Verification

```bash
npm test -- totals
npm run build
```

### Expected Result

Round data and total scores are correct across multiple rounds.

---

## Step 10 — Build round summary, scoreboard, and history

Status: Completed — 2026-04-27

### Goal

Show the user what happened in the completed round and the current standings.

### Deliverables

- `src/components/RoundSummaryScreen.tsx`
- `src/components/Scoreboard.tsx`
- `src/components/RoundHistory.tsx`
- Continue-to-next-round behavior.
- Game-complete behavior.
- UI tests for summary and scoreboard.

### Required Behavior

Round summary shows:

- Round number.
- Number of cards.
- Each player’s bid.
- Each player’s tricks taken.
- Each player’s round score.
- Each player’s updated total.

Scoreboard shows:

- All players.
- Current total score.
- Ranking or configured order.
- Completed round history.

### Verification

```bash
npm test -- RoundSummaryScreen Scoreboard RoundHistory
npm run build
```

### Expected Result

The user can see updated standings and continue until the game is complete.

---

## Step 11 — Add local persistence

Status: Completed — 2026-04-27

### Goal

Persist and restore the current game locally.

### Deliverables

- `src/persistence/gameStorage.ts`
- Automatic save after meaningful state changes.
- Restore saved game on app start.
- Reset/delete saved game action.
- Tests for storage serialization and migration-safe parsing.

### Required Behavior

The app shall:

1. Save the current game locally.
2. Restore the game after reload.
3. Handle missing saved data.
4. Handle invalid/corrupt saved data gracefully.
5. Confirm before replacing an unfinished game.

### Verification

```bash
npm test -- persistence
npm run build
```

Manual check:

1. Start a game.
2. Enter bids.
3. Refresh the browser.
4. Confirm the app resumes at the same state.

### Expected Result

A user can close or refresh the app without losing the current game.

---

## Step 12 — Add confirmation and reset flows

Status: Implemented, pending local verification — 2026-04-27

### Goal

Prevent accidental destructive actions.

### Deliverables

- `src/components/ConfirmDialog.tsx`
- Reset current game confirmation.
- New game while unfinished confirmation.
- Remove player confirmation during setup.
- UI tests for confirmation behavior.

### Required Behavior

The app asks for confirmation before:

1. Starting a new game when an unfinished game exists.
2. Resetting the current game.
3. Deleting saved local data.
4. Removing a player during setup.

### Verification

```bash
npm test -- ConfirmDialog
npm run build
```

### Expected Result

Destructive actions are deliberate and reversible until confirmed.

---

## Step 13 — Add responsive layouts

Status: Completed — 2026-04-27

### Goal

Make the app comfortable on both small and large screens.

### Deliverables

- Responsive CSS for phone, tablet, and desktop widths.
- Single-column small-screen layout.
- Two-column large-screen game layout where useful.
- Usable wide and narrow scoreboard/history presentation.

### Required Behavior

Small screens:

- Current step is prominent.
- Inputs are stacked vertically.
- Tap targets are large.
- Tables are avoided or made horizontally safe.
- Round history may be collapsed.

Large screens:

- Current round input and scoreboard may appear side by side.
- More history may be visible at once.
- Game status remains easy to find.

### Verification

```bash
npm run build
npm test
```

Manual checks:

1. Test at approximately 375px width.
2. Test at approximately 768px width.
3. Test at approximately 1280px width.
4. Rotate a mobile viewport and confirm data is preserved.

### Expected Result

The app is usable on phone, tablet, and desktop layouts.

---

## Step 14 — Add PWA manifest and offline support

Status: Completed — 2026-04-27

### Goal

Make the app installable and usable offline after initial load/install.

### Deliverables

- `vite-plugin-pwa` configuration.
- App manifest with localized-friendly app name.
- App icons.
- Service worker registration.
- Offline cache for static assets.

### Required Behavior

The app shall:

1. Be installable where the platform supports PWA installation.
2. Launch with the configured app name and icon.
3. Load offline after initial visit/install.
4. Continue to read and write local scorekeeping data offline.

### Verification

```bash
npm run build
npm run preview
```

Manual checks:

1. Open app in a browser.
2. Confirm install prompt or installability in browser tools.
3. Load the app once.
4. Switch browser dev tools to offline mode.
5. Reload the app.
6. Confirm the app still loads and the current game is available.

### Expected Result

The app behaves like a small offline-capable installed app.

---

## Step 15 — Add accessibility and keyboard pass

Status: Completed — 2026-04-27

### Goal

Ensure the app is usable with keyboard navigation and assistive technologies.

### Deliverables

- Proper labels for all inputs.
- Meaningful button names.
- Visible focus styles.
- Validation messages associated with fields or sections.
- No color-only status indicators.
- Keyboard-accessible dialogs.

### Verification

```bash
npm run build
npm test
```

Manual checks:

1. Navigate setup using keyboard only.
2. Enter bids using keyboard only.
3. Enter results using keyboard only.
4. Open and close confirmation dialog using keyboard.
5. Confirm screen reader labels are meaningful using browser accessibility tools.

### Expected Result

The app is accessible enough for normal form-based usage and does not block keyboard users.

---

## Step 16 — Add end-to-end style user-flow tests

Status: Implemented, pending local verification — 2026-04-27

### Goal

Cover the most important complete scorekeeping flow.

### Deliverables

- `src/__tests__/app-flow.test.tsx`
- Test covering a complete small game.
- Test covering Swedish language rendering.
- Test covering restore-after-reload logic at the application boundary.

### Suggested Flow Test

1. Add players Anna and Bo.
2. Choose max cards `2` and increasing sequence.
3. Start game.
4. Round 1: bids and tricks.
5. Save round.
6. Verify totals.
7. Continue to round 2.
8. Complete final round.
9. Verify game complete and final scores.

### Verification

```bash
npm test
npm run build
```

### Expected Result

The core user journey is covered by automated tests.

---

## Step 17 — Final polish and release readiness

Status: Completed — 2026-04-27

### Goal

Prepare the app for practical use and static deployment.

### Deliverables

- Clean empty states.
- Final Swedish and English message review.
- Page title and metadata.
- App icon verification.
- README with local development and deployment instructions.
- Optional static deployment instructions.

### Verification

```bash
npm test
npm run build
npm run preview
```

Manual release checklist:

1. Create new game.
2. Complete at least three rounds.
3. Refresh mid-bidding and confirm restore.
4. Refresh mid-result-entry and confirm restore.
5. Complete game.
6. Start new game after confirmation.
7. Test Swedish browser language.
8. Test English fallback.
9. Test offline reload.
10. Test small and large screen layouts.

### Expected Result

The app is ready for local use and static hosting.

## 6. Suggested Implementation Order Summary

1. Project setup.
2. Domain model and scoring.
3. Round sequence generation.
4. Validation.
5. Localization foundation.
6. Setup screen.
7. Bidding screen.
8. Result-entry screen.
9. Round completion and totals.
10. Summary, scoreboard, and history.
11. Local persistence.
12. Confirmation/reset flows.
13. Responsive layout.
14. PWA/offline support.
15. Accessibility pass.
16. Full user-flow tests.
17. Final polish and release readiness.

## 7. Build and Test Commands

Use these commands throughout development:

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

If linting is added:

```bash
npm run lint
```

## 8. Assumptions

1. The app has no backend.
2. The first version stores one current game locally.
3. The first version supports the family scoring rule only.
4. English and Swedish are the only required languages.
5. Swedish is selected automatically when the browser/device language starts with `sv`.
6. English is the fallback language.
7. One device acts as the scorekeeper during a game.
8. Data export/import is not required in the first version.
9. Editing completed rounds is optional and can be deferred.
10. The app is intended for static hosting or local installation as a PWA.

## 9. Future Enhancements

The following features are intentionally deferred:

1. Multiple saved games.
2. Export/import game history.
3. Manual language switch.
4. Additional scoring rules.
5. Editing completed rounds.
6. Player statistics across games.
7. Shareable results image or summary.
8. Cloud sync.
9. Multiplayer score entry.
10. IndexedDB persistence.
