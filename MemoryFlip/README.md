# MemoryFlip – Memory Card Matching Game

**JIT ACM 15 Days Dev Challenge 2026 · Game Development**

Sixteen cards hide eight pairs of fruit. Can you clear the board in eight moves?

[Run the game](#how-to-run-locally) · [Understand the logic](#card-matching-mechanism) · [Choose a contribution](#contribution-opportunities) · [Test your changes](#manual-test-checklist)

## Project Overview

MemoryFlip is a single-player browser game. Each turn reveals two cards. A matching pair stays visible, while an incorrect pair turns back over. Remembering where you saw a fruit helps you make a better choice on your next turn.

The project uses native browser features and keeps the interface, appearance and game logic in separate files. You can change how a card looks without changing how a match is decided.

## Problem Statement

Build a memory game in which each choice has a predictable result, even when the player taps quickly or starts a new round during a comparison.

The board must always contain two copies of each fruit. A player should never be able to match a card with itself, uncover a third card while waiting for a mismatch to close or earn two matches from the same pair. The result must reflect the number of valid attempts made during the current round.

## Project Objectives

- Give players a way to practise concentration, visual recall and planning.
- Generate a different arrangement for each round while preserving all eight pairs.
- Keep the move count and matched-pair count consistent with the visible board.
- Teach contributors how to manage input and delayed actions safely in JavaScript.
- Keep the game easy to run offline and simple to extend through focused contributions.

## Existing Features

| Feature | What the player sees |
| --- | --- |
| Starting board | Four rows of four face-down cards, each showing a question mark |
| Shuffle | A freshly shuffled deck when starting or restarting |
| Card reveal | A short flip transition that reveals a fruit |
| Match | Both cards stay visible with mint backgrounds and check marks |
| Mismatch | Both fruits remain exposed briefly before turning back over |
| Counters | Moves and matched pairs appear above the grid |
| Restart | A fresh round is available even during the mismatch delay |
| Completion | A congratulatory dialog shows the final move count and a Play Again button |

The deck contains two copies of each of these symbols.

| Apple | Banana | Grapes | Watermelon | Strawberry | Pineapple | Kiwi | Cherry |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| 🍎 | 🍌 | 🍇 | 🍉 | 🍓 | 🍍 | 🥝 | 🍒 |

## Technology Stack

| Technology | Role |
| --- | --- |
| HTML5 | Holds the instructions, counters, board, buttons and completion dialog |
| CSS3 | Defines the lavender palette, responsive layout, card faces and transitions |
| Vanilla JavaScript | Creates the deck, handles selections, updates counters and ends the round |
| Native browser APIs | Provide events, DOM updates, the dialog and the mismatch delay |
| Unicode and SVG | Supply the fruit symbols and the original overlapping-card favicon |

## Programming Concepts Covered

### Arrays and objects

An array is an ordered list. The `symbols` array contains eight different fruit emoji. Joining two copies produces the full deck. Each card becomes an object that keeps related information together.

| Property | Example | Meaning |
| --- | --- | --- |
| `id` | 3 | Position in the shuffled array, starting at zero |
| `symbol` | 🍒 | Fruit used to compare the card with another card |
| `isFlipped` | true | The fruit face is currently visible |
| `isMatched` | false | The card has yet to become part of a confirmed pair |

Two cherry cards have different IDs but the same symbol. The game uses identity to reject a repeated selection and symbol equality to recognise a pair.

### DOM manipulation and event handling

The Document Object Model, or DOM, represents the elements on the page. The game creates a button for each object in the deck. Updating a card changes its CSS classes, disabled state and accessible label.

A single click listener on the board handles selections. When someone taps the question mark inside a card, the handler finds the surrounding button and reads its ID. This technique is called **event delegation**. The listener stays in place when the game replaces all sixteen buttons.

### Conditional statements and game state

An `if` statement lets the game decide whether to accept a selection. For example, when `isProcessing` is true, the function returns immediately. It leaves the board and counters unchanged.

Game state is the information needed to continue the round. The selected cards, counters, availability of input and pending timeout all belong to that state. Resetting every part together prevents an earlier round from changing a new one.

### Array randomization and Fisher–Yates shuffle

Imagine placing all sixteen cards in a row.

1. Pick a random position from the entire row, including the last position.
2. Swap the selected card with the last card. That last position is now settled.
3. Move one position left and choose from the remaining unsettled cards.
4. Repeat until only one position remains.

The algorithm swaps existing entries, so it cannot create a third apple or lose a kiwi. A card can stay where it started. Even two identical complete layouts are possible by chance, although very unlikely.

### CSS Grid and transitions

CSS Grid divides the board into four equal columns. The browser flows the sixteen buttons into four rows. Each button keeps a square shape as its width changes.

Each button contains two faces. The fruit face starts rotated away from the player. The `revealed` class rotates the inner element by half a turn. CSS hides the reverse side of each face and animates the change. JavaScript decides which card is visible, independently of the animation.

### Delayed actions

`setTimeout()` schedules a function to run later. When a pair differs, the game schedules one callback after approximately 800 milliseconds and stores its identifier in `mismatchTimer`.

`clearTimeout()` cancels that callback when the player restarts. Without cancellation, a delayed action from the old board could hide a card selected on the new board.

## Gameplay Instructions

1. Select **Start Game** to activate a shuffled board.
2. Click or tap any face-down card. Remember the fruit and its position.
3. Choose another hidden card. The move counter increases by one.
4. If the fruit matches, both cards stay open. Otherwise, watch both positions before the cards close.
5. Keep finding pairs until the matched counter reaches **8/8**.
6. Review your total moves and select **Play Again** for a new round.

Select **Restart Game** during play to discard the current attempt and begin again immediately.

## Game Rules

- Each round starts at zero moves and zero matched pairs.
- Only two different, eligible cards form a move. Selecting a single card costs no move.
- Both correct and incorrect attempts count as one move.
- Tapping an exposed card again has no effect. A matched card stays revealed for the rest of the round.
- Additional taps during a mismatch delay are ignored. They are never queued for the next turn.
- The eighth match ends the round. The minimum possible total is eight moves.
- There is no time limit or move limit. Fewer moves indicate a more efficient round.

## Card Matching Mechanism

Suppose the top-left card shows an apple and the card beside it shows grapes.

| Action | Moves | Pairs | Board response |
| --- | ---: | ---: | --- |
| Select the apple | 0 | 0/8 | Apple is visible |
| Tap the same apple again | 0 | 0/8 | Nothing changes |
| Select the grapes | 1 | 0/8 | Both cards are visible briefly |
| Tap a third card immediately | 1 | 0/8 | The third card stays hidden |
| Wait for the two cards to close | 1 | 0/8 | Another selection is allowed |
| Find both apples | 2 | 1/8 | Both apples stay visible |

The move count changes in `flipCard()` only after the second valid selection. The match count changes in `handleMatch()` only after a successful comparison. Keeping these updates separate makes it easier to locate a counting error.

## Project Structure

```text
MemoryFlip/
├── index.html
├── style.css
├── script.js
├── assets/
│   └── favicon.svg
└── README.md
```

| File | Where to start |
| --- | --- |
| `index.html` | Change the game description, instructions, statistics or completion message. |
| `style.css` | Adjust reusable colors, board spacing, face styles and the narrow-screen layout. |
| `script.js` | Review the symbol list, shuffle, event handling and round lifecycle. |
| `assets/favicon.svg` | Inspect the vector artwork shared by the browser icon and game header. |
| `README.md` | Keep the rules, setup steps and test checklist consistent with the game. |

## How to Run Locally

### Open directly

1. Open the MemoryFlip folder.
2. Open `index.html` in a modern browser.
3. Confirm you see sixteen question marks, zero moves and zero matched pairs.
4. Select **Start Game** and reveal two cards.

No dependency installation, backend server or internet connection is required. The stylesheet, script and icon use relative paths. Keep them in the locations shown above.

### Use VS Code Live Server

If Live Server is already available in VS Code, open the folder, right-click `index.html` and choose **Open with Live Server**. Save a file to refresh the preview. A page reload returns the game to the start screen.

### Troubleshooting

| Symptom | Check |
| --- | --- |
| Cards do not respond | Start the round, wait for an active mismatch to close and try a hidden card. |
| Fruit appears as empty squares | Check whether your device has an emoji font that includes all eight fruits. |
| Page appears unstyled | Confirm style.css sits beside index.html and that the filename matches exactly. |
| Board is missing | Verify script.js loads and inspect the first error in the browser console. |
| Changes disappear after refresh | The current round exists only in memory. A refresh starts a new session. |

## Application Workflow

| Stage | Functions | What happens |
| --- | --- | --- |
| Page load | `initializeGame()` | Registers controls once and displays the inactive board. |
| New round | `startGame()`, `restartGame()` | Cancels the old timeout, clears selections and counters, and activates play. |
| Deck creation | `createCards()`, `shuffleCards()` | Duplicates the symbols, shuffles the deck and assigns IDs. |
| Display | `renderBoard()`, `updateCard()` | Builds the buttons or updates a single card. |
| Selection | `flipCard()`, `checkMatch()` | Validates input, reveals cards and compares the selected symbols. |
| Pair resolution | `handleMatch()`, `handleMismatch()`, `resetSelection()` | Keeps a match or closes a mismatch, then releases the input lock. |
| Statistics | `updateMoves()`, `updateMatchedPairs()` | Copies the current counts to the display. |
| Completion | `checkGameCompletion()`, `showGameOver()` | Stops play after eight matches and displays the result. |

### State to inspect when debugging

- `cards` stores the board in display order.
- `firstCard` and `secondCard` refer to the current selection. Both return to null between attempts.
- `moves` counts attempts. `matchedPairs` counts successful attempts.
- `isGameActive` controls whether the board accepts play at all.
- `isProcessing` temporarily blocks new selections during a comparison.
- `mismatchTimer` identifies the pending callback. It returns to null after cancellation or execution.

## Current Limitations

The game supports one player, one 4×4 layout and one fruit deck. Results are limited to the current round. There is no saved progress, score history, stopwatch or leaderboard. Emoji appearance depends on the device and operating system. Card buttons use standard browser controls, with room for more keyboard and screen reader support.

## Future Enhancements

These ideas are available for discussion. Each can be scoped as an independent issue.

| Area | Possible improvements |
| --- | --- |
| Board design | Smaller practice boards, larger grids, custom dimensions and progressive levels |
| Game mechanics | Hints, preview rounds, move limits, timed rounds, combos, lives and daily challenges |
| Scoring | Accuracy, star ratings, personal records, achievements and rankings |
| Themes | Animals, space, mathematics, programming symbols, custom artwork and dark mode |
| Multiplayer | Local turns, named players, separate scores or a computer opponent |
| Interface | Pause and resume, settings, a tutorial, progress feedback and victory effects |
| Audio | Optional flip and match sounds with mute and volume controls |
| Storage | Saved rounds, preferences, local history and data export |
| Statistics | Average moves, completion times, winning streaks and performance charts |
| Accessibility | Arrow-key navigation, announcements, reduced motion, contrast options and translations |
| Reliability | Automated tests, shuffle validation and browser compatibility checks |

## Contribution Opportunities

### Beginner

| Task | Starting point | How to verify it |
| --- | --- | --- |
| Improve small-screen instructions | Header markup and mobile styles | At 320 px wide, instructions are readable and the board fits without sideways scrolling. |
| Support reduced motion | Card transition rules | With reduced motion enabled, faces change immediately and matching still works. |
| Document an edge case | Manual tests and troubleshooting | Another participant can reproduce the scenario from the written steps alone. |

### Intermediate

| Task | Starting point | How to verify it |
| --- | --- | --- |
| Add keyboard movement between cards | Board event handling | Arrow keys move predictably at row boundaries without revealing a card. |
| Add a second card theme | Symbol list and deck creation | Each theme contains eight distinct pairs. Restarting never mixes themes. |
| Keep a personal best | Completion handler | A worse round leaves the record unchanged. Disabled storage does not stop play. |
| Test shuffling | Deck creation and randomization | Repeated shuffles preserve all symbols and produce varied positions. |

### Advanced

| Task | Design question | How to verify it |
| --- | --- | --- |
| Support configurable grids | How should the deck size, layout and target count stay consistent? | Every supported board has an even card count and ends at the correct target. |
| Build local two-player turns | What happens to the active player on a match or mismatch? | Each pair belongs to one player and the final totals agree with the board. |
| Restore interrupted rounds | What should happen if a round is saved during a mismatch? | Restoring cannot leave the board locked or award the same pair twice. |

## Contribution Guidelines

1. **Find or propose an issue.** Check existing issues and pull requests for overlapping work. For a bug, include reproduction steps, expected behavior, actual behavior, browser and screen size.
2. **Define one outcome.** For a new mechanic, explain how it affects selection, counters, completion and restart. For a visual improvement, describe the problem it solves for the player.
3. **Create a focused branch.** Use a descriptive name such as `fix/mismatch-reset` or `feature/keyboard-navigation`. Keep unrelated projects and formatting changes out of the branch.
4. **Make the change.** Keep visual styling in CSS and game rules in JavaScript. Reuse the existing state and event listeners when possible. Explain any new delayed action and how it gets cancelled.
5. **Verify the behavior.** Run the relevant checks below. Include the original failing scenario when fixing a bug.
6. **Update the documentation.** Keep the instructions, feature list and current limitations aligned with the new behavior.
7. **Submit a pull request.** Explain the problem, summarize the change, link the related issue and list the checks you performed. Include a screenshot for layout changes or a short recording for interactions.
8. **Respond to review.** Address feedback in the same branch and rerun affected checks after edits.

### Manual test checklist

- [ ] Load the page offline and confirm the icon, styles and sixteen hidden cards appear.
- [ ] Start a round and verify both counters begin at zero.
- [ ] Select one card twice. It stays visible and the move count remains zero.
- [ ] Select a different fruit. Check that one move is counted and both hide after about 800 ms.
- [ ] Tap several other cards during the delay. No extra card should open.
- [ ] Match two identical fruits. Verify both check marks, one additional move and one additional pair.
- [ ] Try both matched cards again. Neither counter should change.
- [ ] Restart with one card exposed. Confirm all cards return face down.
- [ ] Restart during a mismatch, then immediately reveal a new card. Wait one second and verify that it stays open.
- [ ] Restart several times. Select two cards and confirm only one move is recorded.
- [ ] Complete the board. Count two copies of each fruit and compare the final move total with the board counter.
- [ ] Select Play Again. Confirm the new round is active with zero moves and zero matches.
- [ ] Try a narrow phone, tablet and desktop layout. Check tapping, spacing and horizontal overflow.
- [ ] Inspect the browser console for errors and confirm the game makes no external requests.

### Pull request checklist

- [ ] The change addresses a single issue or clearly defined improvement.
- [ ] The description includes steps a reviewer can follow.
- [ ] New round state resets correctly on Restart Game and Play Again.
- [ ] Existing controls and counters still work.
- [ ] Documentation reflects any changed behavior.
- [ ] Testing notes distinguish verified behavior from remaining checks.
