# Functional Specification: Plump Scorekeeper PWA

## 1. Purpose

The application is an offline-capable Progressive Web App for keeping score in the card game Plump. It replaces handwritten score sheets by helping players set up a game, enter bids, enter tricks taken, calculate round scores automatically, and view the current leaderboard.

The app has no backend. All game data is stored locally on the device.

## 2. Scope

### 2.1 In Scope

The application shall support:

1. Creating a new Plump game.
2. Adding, editing, reordering, and removing players before a game starts.
3. Configuring the game’s round structure.
4. Selecting a scoring rule.
5. Entering bids for each player per round.
6. Entering tricks taken for each player per round.
7. Automatically calculating round scores.
8. Showing total scores and round history.
9. Saving the current game locally.
10. Resuming an unfinished game after closing or refreshing the app.
11. Starting over by deleting/resetting the current game.
12. Supporting small and large screens.
13. Supporting English and Swedish localization based on device/browser settings.
14. Working without network access after the app has been loaded/installed.

### 2.2 Out of Scope

The application shall not require or provide:

1. User accounts.
2. Login or authentication.
3. Cloud synchronization.
4. Multiplayer networking.
5. Backend APIs.
6. Online game rooms.
7. Push notifications.
8. Payment or subscription handling.
9. General card dealing or gameplay simulation.
10. Automatic detection of who won each trick.

## 3. Target Users

The primary users are people playing Plump in person who want a simple scorekeeping aid on a phone, tablet, or desktop device.

Typical users may include:

1. Families playing at home.
2. Friends playing around a table.
3. Players who use house rules and want scoring handled consistently.

## 4. Product Principles

The app shall follow these principles:

1. It shall be simple enough to use during an active card game without distracting from the game.
2. It shall prioritize fast input over detailed configuration.
3. It shall clearly show what round the players are currently in.
4. It shall prevent obvious scoring mistakes where possible.
5. It shall support house rules through named scoring options.
6. It shall work offline.
7. It shall adapt gracefully to both mobile and larger screens.

## 5. Core Concepts

### 5.1 Player

A player represents one participant in the game.

A player has:

1. A stable local identifier.
2. A display name.
3. An ordering position.
4. A cumulative score calculated from completed rounds.

### 5.2 Game

A game represents one scorekeeping session.

A game has:

1. A list of players.
2. A selected scoring rule.
3. A round structure.
4. A list of completed rounds.
5. The current round state, if the game is in progress.
6. A lifecycle state.

### 5.3 Round

A round represents one deal of cards.

A round has:

1. A round number.
2. The number of cards dealt to each player.
3. A bid for each player.
4. A tricks-taken value for each player.
5. A calculated score for each player.
6. A completion state.

### 5.4 Bid

A bid is the number of tricks a player predicts they will take during the round.

### 5.5 Tricks Taken

Tricks taken is the number of tricks a player actually took during the round.

### 5.6 Scoring Rule

A scoring rule defines how round points are calculated from a player's bid and actual tricks taken.

## 6. Game Lifecycle

The game shall move through the following states:

1. **Setup**  
   The user adds players, chooses the scoring rule, and configures the round structure.

2. **Bidding**  
   The user enters each player's bid for the current round.

3. **Result Entry**  
   The user enters each player's actual tricks taken for the current round.

4. **Round Summary**  
   The app shows the calculated score for the completed round and updated totals.

5. **Game Complete**  
   The app shows final standings after the final configured round.

The app shall persist the current lifecycle state locally so the user can resume the game from the same point.

## 7. Setup Behavior

### 7.1 Add Players

The app shall allow the user to add players before the game starts.

Rules:

1. A game must have at least two players before it can start.
2. Player names must not be empty.
3. Duplicate player names should be allowed only if the app can still clearly distinguish the players, but the app should warn the user when duplicates are entered.
4. The app shall trim leading and trailing whitespace from player names.

### 7.2 Edit Players

Before the game starts, the app shall allow the user to:

1. Rename players.
2. Remove players.
3. Reorder players.

After the game has started, player list changes should be restricted to avoid corrupting score history.

At minimum, after start:

1. Renaming a player should be allowed.
2. Removing a player should not be allowed unless the app explicitly supports preserving historical scores safely.
3. Reordering players may be allowed as a display preference, but it must not change historical round data.

### 7.3 Scoring Rule Selection

Before starting a game, the user shall select a scoring rule.

The app shall provide at least the following scoring rule:

**Family Rule: trailing zero / leading one**

1. If the player guessed incorrectly, the score is 0.
2. If the player guessed 0 and took 0 tricks, the score is 10.
3. If the player guessed 1 and took 1 trick, the score is 11.
4. If the player guessed 2 or more and took exactly that number of tricks, the score is the bid multiplied by 10.

The app may also support additional scoring rules, but they are not required for the first version.

### 7.4 Round Structure Configuration

The app shall allow the user to define the number of cards used in each round.

The first version may support one simple configuration:

1. The user selects the maximum number of cards.
2. The app generates a sequence from 1 up to the maximum and optionally back down to 1.

The app should clearly show the generated round list before the game starts.

Example:

If the maximum is 5 and the user chooses up-and-down rounds, the card sequence is:

1, 2, 3, 4, 5, 4, 3, 2, 1

The app shall allow the first version to keep this simple and avoid supporting every possible local Plump variation.

## 8. Bidding Behavior

### 8.1 Enter Bids

For each round, the app shall ask the user to enter one bid per player.

Rules:

1. Each bid must be a whole number.
2. Each bid must be greater than or equal to 0.
3. Each bid must be less than or equal to the number of cards in the round.
4. All players must have a bid before the user can proceed to result entry.

### 8.2 Bid Sum Feedback

The app shall show:

1. The sum of all bids.
2. The number of available tricks in the round.
3. Whether the total bids equal the number of available tricks.

The app shall not necessarily prevent equal total bids, because Plump house rules vary. However, it should make the condition visible.

Example message:

“Total bids: 6 of 7 tricks”

or in Swedish:

“Totala bud: 6 av 7 stick”

## 9. Result Entry Behavior

### 9.1 Enter Tricks Taken

For each round, the app shall ask the user to enter how many tricks each player took.

Rules:

1. Tricks taken must be a whole number.
2. Tricks taken must be greater than or equal to 0.
3. Tricks taken must be less than or equal to the number of cards in the round.
4. All players must have a tricks-taken value before the round can be completed.
5. The sum of tricks taken across all players must equal the number of cards in the round.

The app shall prevent saving the round if the sum of tricks taken is invalid.

### 9.2 Score Preview

While entering results, the app should show a preview of each player's calculated score when enough information is available.

The app shall make it clear which players guessed correctly and which players missed their bid.

## 10. Scoring Behavior

### 10.1 Required Scoring Rule: Family Rule

The required scoring rule shall be:

| Bid | Tricks Taken | Score |
|---:|---:|---:|
| 0 | 0 | 10 |
| 1 | 1 | 11 |
| 2 | 2 | 20 |
| 3 | 3 | 30 |
| 4 | 4 | 40 |
| Any | Different from bid | 0 |

General behavior:

1. If bid does not equal tricks taken, score is 0.
2. If bid equals tricks taken and bid is 0, score is 10.
3. If bid equals tricks taken and bid is 1, score is 11.
4. If bid equals tricks taken and bid is 2 or greater, score is bid × 10.

### 10.2 Score Totals

The app shall calculate each player's total score as the sum of that player's completed round scores.

Totals shall update after each completed round.

### 10.3 Tie Handling

The app shall allow tied scores.

When showing rankings:

1. Players with higher scores appear before players with lower scores.
2. Players with equal scores may share the same rank or remain in their configured display order.
3. The app shall not require a tie-break rule.

## 11. Round Summary

After a round is completed, the app shall show a round summary containing:

1. Round number.
2. Number of cards.
3. Each player’s bid.
4. Each player’s tricks taken.
5. Each player’s round score.
6. Each player’s updated total score.

The user shall be able to continue to the next round from the summary.

## 12. Scoreboard Behavior

The app shall provide a scoreboard view showing:

1. All players.
2. Current total score for each player.
3. Player ranking or ordering.
4. Completed round history.

The scoreboard shall be available during the game and after the game is complete.

On small screens, the scoreboard may prioritize totals and provide round history through expandable details.

On large screens, the scoreboard may show more round history at once.

## 13. Round History

The app shall store and display completed rounds.

For each completed round, the history shall include:

1. Round number.
2. Number of cards.
3. Player bids.
4. Player tricks taken.
5. Player scores.

The app should allow the user to inspect previous rounds.

Editing completed rounds is optional for the first version. If editing is supported, the app must recalculate all affected totals after changes.

## 14. Local Persistence

The app shall store the current game locally on the device.

Persistence requirements:

1. The app shall save game state automatically after meaningful changes.
2. The app shall restore the latest unfinished game when reopened.
3. The app shall allow the user to start a new game.
4. Starting a new game shall require confirmation if an unfinished game exists.
5. The app shall not require internet access to read or write saved game data.

The app should store enough information to resume from:

1. Setup.
2. Bidding.
3. Result entry.
4. Round summary.
5. Game complete state.

## 15. Offline and PWA Behavior

The app shall be installable as a Progressive Web App.

The app shall support:

1. App name and icon for installation.
2. Launching from the device home screen or app launcher.
3. Offline loading after the app has been visited or installed.
4. Local state persistence while offline.

When offline, all core scorekeeping functionality shall remain available.

The app shall not require network access for normal use.

## 16. Responsive Layout Requirements

The app shall support both small and large screens.

### 16.1 Small Screens

Small-screen behavior shall prioritize one task at a time.

On phones, the app should:

1. Use a single-column layout.
2. Show the current step prominently.
3. Use large tap targets for player inputs and action buttons.
4. Avoid wide tables that require horizontal scrolling where possible.
5. Provide compact summaries with expandable details.
6. Keep primary actions near the bottom or clearly visible.

Typical small-screen flow:

1. Setup.
2. Bidding.
3. Result entry.
4. Round summary.
5. Scoreboard.

### 16.2 Large Screens

Large-screen behavior shall make better use of available space.

On tablets and desktops, the app may:

1. Use a two-column layout.
2. Show current round input on one side and scoreboard on the other.
3. Show more round history without expansion.
4. Keep navigation and game status visible.

### 16.3 Orientation Changes

The app shall remain usable when the device orientation changes.

The app shall preserve entered data during orientation changes.

## 17. Localization Requirements

The app shall support English and Swedish.

### 17.1 Language Selection

The app shall choose its initial language based on device/browser language settings.

Rules:

1. If the preferred device/browser language is Swedish, the app shall use Swedish.
2. Otherwise, the app shall use English.
3. The app may provide a manual language switch, but it is not required for the first version.

### 17.2 Supported Languages

The app shall support:

1. English.
2. Swedish.

### 17.3 Localized Content

The app shall localize user-facing text, including:

1. App title.
2. Navigation labels.
3. Buttons.
4. Form labels.
5. Validation messages.
6. Round and scoreboard labels.
7. Scoring rule names and descriptions.
8. Confirmation dialogs.
9. Empty-state messages.
10. Offline or saved-state messages.

### 17.4 Language Examples

English examples:

1. “New game”
2. “Add player”
3. “Round 3”
4. “Cards”
5. “Bid”
6. “Tricks taken”
7. “Total bids: 6 of 7 tricks”
8. “Save round”
9. “Start new game?”

Swedish examples:

1. “Nytt spel”
2. “Lägg till spelare”
3. “Runda 3”
4. “Kort”
5. “Bud”
6. “Tagna stick”
7. “Totala bud: 6 av 7 stick”
8. “Spara runda”
9. “Starta nytt spel?”

## 18. Validation and Error Handling

The app shall validate user input before allowing the user to proceed.

### 18.1 Setup Validation

The app shall prevent starting a game when:

1. There are fewer than two players.
2. Any player has an empty name.
3. No scoring rule is selected.
4. The round structure is invalid.

### 18.2 Bidding Validation

The app shall prevent moving to result entry when:

1. Any player is missing a bid.
2. Any bid is not a whole number.
3. Any bid is below 0.
4. Any bid is greater than the number of cards in the round.

### 18.3 Result Validation

The app shall prevent completing a round when:

1. Any player is missing tricks taken.
2. Any tricks-taken value is not a whole number.
3. Any tricks-taken value is below 0.
4. Any tricks-taken value is greater than the number of cards in the round.
5. The sum of all tricks taken does not equal the number of cards in the round.

### 18.4 Persistence Errors

If local data cannot be saved or restored, the app shall show a clear user-facing message.

The message should explain that the app could not save or restore the game on this device.

The app shall avoid losing already-entered data where possible.

## 19. Confirmation Behavior

The app shall ask for confirmation before destructive actions, including:

1. Starting a new game when an unfinished game exists.
2. Resetting the current game.
3. Deleting local game data.
4. Removing a player during setup.

Confirmation text shall be localized.

## 20. Accessibility Requirements

The app shall be usable with basic accessibility tools and practices.

The app shall provide:

1. Clear labels for inputs.
2. Buttons with meaningful names.
3. Sufficient visual contrast.
4. Keyboard-accessible controls on devices with keyboards.
5. Visible focus indicators.
6. Error messages associated with the relevant inputs.
7. Layout that does not rely only on color to communicate success or error states.

## 21. Empty States

The app shall provide helpful empty states.

Examples:

1. No players added yet.
2. No completed rounds yet.
3. No saved game found.
4. Game complete.

Empty-state messages shall be localized.

## 22. Data Model Requirements

The app shall store enough local data to reconstruct the full game state.

At minimum, the stored game state shall include:

1. Game identifier.
2. Game creation date/time.
3. Game lifecycle state.
4. Selected language or detected language, if persisted.
5. Selected scoring rule.
6. Player list.
7. Round configuration.
8. Completed rounds.
9. Current round draft data, including unsaved bids or tricks taken.

The app shall not store personal information beyond player display names entered by the user.

## 23. Privacy Requirements

The app shall keep all game data local to the device.

The app shall not send player names, scores, or game history to any backend service.

The app shall not require analytics, tracking, or third-party services for core functionality.

## 24. Non-Functional Requirements

### 24.1 Performance

The app shall respond immediately to normal scorekeeping actions.

The app shall support typical Plump games with several players and many rounds without noticeable delay.

### 24.2 Reliability

The app shall preserve entered data across reloads and accidental app closures.

### 24.3 Simplicity

The app shall avoid unnecessary configuration in the first version.

The default path should allow the user to start a game quickly.

### 24.4 Maintainability

The scoring behavior shall be separated conceptually from the user interface so that additional scoring rules can be added later without changing unrelated behavior.

The localization content shall be separated conceptually from game logic so that translations can be reviewed independently.

## 25. Example User Flow

1. User opens the app.
2. The app detects Swedish device settings and displays Swedish text.
3. User taps “Nytt spel”.
4. User adds players: Anna, Bo, Clara.
5. User selects the family scoring rule.
6. User chooses a maximum of 5 cards and an up-and-down round sequence.
7. User starts the game.
8. Round 1 begins with 1 card.
9. User enters each player's bid.
10. The app shows total bids compared with available tricks.
11. User enters each player's tricks taken.
12. The app validates that the total tricks taken equals 1.
13. The app calculates scores using the family rule.
14. The app shows the round summary and updated totals.
15. User continues to the next round.
16. User closes the app.
17. Later, user reopens the app and resumes the same game.

## 26. Acceptance Criteria

The first version shall be considered functionally complete when:

1. A user can create a game with at least two players.
2. A user can configure a simple round sequence.
3. A user can select the family scoring rule.
4. A user can enter bids for all players in a round.
5. A user can enter tricks taken for all players in a round.
6. The app prevents invalid trick totals from being saved.
7. The app calculates scores correctly using the family rule.
8. The app shows updated total scores after each completed round.
9. The app shows completed round history.
10. The app saves the current game locally.
11. The app restores the current game after reload.
12. The app works on a phone-sized screen.
13. The app works on a tablet/desktop-sized screen.
14. The app displays Swedish when the device/browser language is Swedish.
15. The app displays English otherwise.
16. The app can be installed or launched as a PWA.
17. The app remains usable without network access after initial load/install.

## 27. Assumptions

1. The app is intended for local, in-person Plump games.
2. One device is used as the scorekeeper during a game.
3. The first version only needs to support local persistence on the current device.
4. The required scoring rule is the family rule described in this specification.
5. Additional scoring rules can be added later.
6. The app does not need to enforce every possible Plump bidding restriction because house rules vary.
7. English is the fallback language when Swedish is not detected.
