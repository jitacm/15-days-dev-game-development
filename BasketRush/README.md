# BasketRush – Fruit Catcher Game

**JIT ACM 15 Days Dev Challenge 2026 · Game Development**

Move a wooden basket across the garden, catch falling fruit and keep your round going. Each catch earns **10 points**. The **fifth miss** ends the round.

[Play locally](#how-to-run-locally) · [Learn the controls](#game-controls) · [Find a contribution](#contribution-opportunities) · [Review the testing checklist](#testing-checklist)

## Project Overview

BasketRush is a single-player arcade game that runs in a browser. Apples, oranges and watermelon slices fall in straight lines. The player decides when to move, when to hold position and which fruit to aim for next.

The garden, fruit and basket are drawn on one HTML canvas. The title, buttons, score and instructions are HTML elements around or above that canvas. This separation lets contributors work on the interface without changing the rules, or experiment with gameplay without rebuilding the page.

## Problem Statement

Build a fruit-catching game that feels consistent across screen sizes and display refresh rates. A player should be able to predict where a fruit will land, move the basket underneath it and understand immediately whether the catch counted.

The main challenge is timing. Several fruits can be visible at once. Each must be tracked independently, scored at most once and removed after a catch or miss. A new round must start cleanly, even after several restarts.

## Project Objectives

- Translate keyboard input into smooth movement within the garden boundaries.
- Use elapsed time to keep motion consistent across typical frame rates.
- Generate varied fruit positions while keeping the falling speed and spawn interval predictable.
- Distinguish a catch at the rim from a fruit passing beside the basket.
- Keep the score, missed-fruit counter and final result consistent.
- Give contributors small, independent areas to explore, from SVG illustration to collision detection.

## Existing Features

| Area | Current behavior |
| --- | --- |
| Start screen | Shows the garden, fruit illustrations, movement instructions and start button. |
| Basket | Starts in the center and stops at either edge of the canvas. |
| Fruit | Randomly selects one of three types and a horizontal position inside the playfield. |
| Timing | Creates the first fruit at the start of a round and another every 1.25 seconds of game time. |
| Catch detection | Tests horizontal alignment as the bottom of a fruit crosses the rim. |
| Scoreboard | Displays points and the number of misses out of five. |
| End screen | Shows the final score and offers a fresh round. |
| Layout | Scales the garden proportionally and wraps the instructions on narrow screens. |

### Fruit guide

| Fruit | Appearance | Points per catch |
| --- | --- | ---: |
| Apple | Red with a green leaf | 10 |
| Orange | Round with a yellow highlight | 10 |
| Watermelon | Red slice with a green rind | 10 |

All three types use the same movement and collision rules. The shape of the illustration does not change the catch area.

## Technology Stack

| Technology | Role |
| --- | --- |
| HTML5 | Page structure, canvas, score displays and round controls |
| CSS3 | Responsive sizing, typography, button transitions and layout |
| Vanilla JavaScript | Round state, keyboard input, movement, timing and scoring |
| Canvas 2D API | Draws the garden, active fruit and basket each frame |
| requestAnimationFrame() | Schedules updates in sync with browser rendering |
| SVG | Five local illustrations that scale with the playfield |

The game has no package installation, build step, backend, account or API key requirement. All artwork is stored locally.

## Gameplay Instructions

1. Open the game with a keyboard connected. Wait for **Start Game** to appear.
2. Select **Start Game**. The basket begins at the center of the bottom edge.
3. Watch the lowest fruit first. Each fruit keeps its horizontal position as it falls.
4. Hold a movement key until the basket opening is below the fruit. Release the key to stop.
5. Check the score after the catch and move toward the next fruit.
6. After five misses, read the final score and select **Restart Game** to try again.

**Playing tip** — If the next fruit is already below the rim, move toward the following one. A late sideways movement cannot recover a fruit that has passed the opening.

## Game Controls

| Action | Primary control | Alternative |
| --- | --- | --- |
| Move left | Left arrow | A |
| Move right | Right arrow | D |
| Stop | Release movement keys | Hold opposite directions together |
| Begin a round | Select Start Game | Activate the focused button with Enter |
| Play again | Select Restart Game | Activate the focused button with Enter |

Holding two keys for the same direction does not double the speed. If the browser window loses focus, held keys are cleared. Press a movement key again after returning. The layout adapts to small screens, but basket movement currently requires a keyboard.

## Game Rules

- Every round begins with zero points and zero misses.
- A fruit is caught when its bottom crosses the rim and its horizontal center is within the basket width. The left and right boundaries count.
- A caught fruit disappears immediately and awards 10 points once.
- A fruit that passes the rim outside the basket keeps falling. It counts as a miss when it has completely left the bottom of the canvas.
- Misses accumulate throughout the round. A successful catch leaves the miss count unchanged.
- On the fifth miss, movement and spawning stop. The final score remains visible until restart.
- Restart clears active fruit, held keys, counters and timing data. Scores are kept only for the current round.

**Example round** — Catching four apples, two oranges and one watermelon earns 70 points. With four misses, the round is still active. If the next fruit is missed, the final score is 70.

## Project Structure

```text
BasketRush/
├── index.html
├── style.css
├── script.js
├── assets/
│   ├── basket.svg
│   ├── apple.svg
│   ├── orange.svg
│   ├── watermelon.svg
│   └── background.svg
└── README.md
```

### Where to make changes

- **index.html** contains the playfield, counters, title panel and instructions.
- **style.css** controls the page background, garden frame, scoreboard, buttons and small-screen layout.
- **script.js** contains the game rules, active objects, event listeners and animation loop.
- **assets/** contains the individual fruit illustrations, wooden basket and complete garden scene.
- **README.md** documents the current behavior and proposed work.

### How a round works

| State | What happens | What changes the state |
| --- | --- | --- |
| START | Illustrations load and the first scene is drawn. | Start Game begins play. |
| PLAYING | Input, movement, spawning, collisions and drawing run each frame. | The fifth miss ends play. |
| GAME_OVER | The result is shown and no new frame is scheduled. | Restart Game begins a fresh round. |

### Function guide

| Function | Responsibility |
| --- | --- |
| `initializeGame()` | Loads and decodes each SVG, draws the first scene and enables the start button. |
| `startGame()` | Resets the round, creates the first fruit and starts one animation loop. |
| `createFruit()` | Adds a fruit object with a type, horizontal position, vertical position and size. |
| `updateBasket()` | Reads held keys, calculates displacement and limits the basket to the canvas. |
| `checkCollision()` | Compares the old and new fruit positions with the basket rim. |
| `updateFruits()` | Moves fruit and removes each caught or missed item from the active array. |
| `updateScore()` | Writes the current points and misses to the page. |
| `updateGame()` | Coordinates movement, the miss limit and the spawn timer. |
| `drawFruits()` and `drawBasket()` | Draw the corresponding illustrations at their current positions. |
| `renderGame()` | Repaints the background and draws the objects appropriate to the current state. |
| `gameLoop()` | Calculates elapsed seconds, updates the game, renders it and checks whether to request another frame. |
| `endGame()` | Changes the state, clears held keys and reveals the result. |
| `restartGame()` | Starts a new round only from the game-over screen. |

### Coordinates and timing

The canvas uses a 960 × 560 coordinate system. Its top-left corner is the origin. Moving right increases x, and falling increases y. CSS scales the visible scene while the internal coordinates stay fixed.

The basket is 160 units wide, so its left edge can travel from 0 to 800. Fruit falls at 185 units per second. At 60 frames per second a fruit moves about 3.08 units per frame. At 30 frames per second it moves about 6.17 units per frame. Both cover the same distance in one second of regular play.

The loop limits a single update to 0.1 seconds to avoid large jumps after browser delays. The spawn timer uses the same elapsed time as movement. Look for the `rules` and `basket` objects near the beginning of the script to inspect the values.

## How to Run Locally

### Requirements

Use a current browser with JavaScript enabled and a keyboard for movement. Keep the five SVG files together in the assets directory.

### Open directly

1. Navigate to the BasketRush folder.
2. Open `index.html` in your browser.
3. Confirm the garden appears, the score reads 0 and the misses display reads 0 / 5.
4. Select **Start Game** and try both sets of movement keys.

### Use an existing local static server

Serve the directory containing BasketRush and open the path `/BasketRush/index.html` on that server. If BasketRush itself is the server root, open `/index.html`. Refresh the page after saving changes.

### Troubleshooting

| Symptom | What to check |
| --- | --- |
| The garden or a fruit is missing | Check all five SVG filenames, including capitalization, and their paths relative to index.html. |
| The button stays on Loading | Confirm JavaScript is enabled and script.js is present. Check the browser console for the first error. |
| The basket does not move | Start a round, focus the game window and press an arrow key. A touch-only screen cannot steer the basket. |
| A fruit passes the basket without scoring | Watch the fruit center as its bottom crosses the rim. Overlapping the basket later does not count. |
| Changes appear stale | Reload the page and confirm the browser is displaying the copy you edited. |

## Future Enhancements

The following features are open for community development. Each row contains ideas that can be proposed separately.

| Area | Ideas |
| --- | --- |
| Fruit and obstacles | New fruit varieties, individual point values, golden fruit, bombs and harmful objects |
| Difficulty | Increasing fall speed, dynamic progression and selectable difficulty levels |
| Rewards | Combos, consecutive catch rewards and a life or heart system |
| Power-ups | Slow motion, wider baskets, double points, fruit magnets, extra lives and temporary shields |
| Modes | Endless play, time attack, survival, challenges and multiple levels |
| Visual feedback | Catch animations, particles, animated scores and a redesigned results screen |
| Personalization | Garden backgrounds, basket styles, character selection and day or night themes |
| Progress | LocalStorage high scores, local leaderboards, achievements, badges and gameplay statistics |
| Controls and display | Pause and resume, touch input, mouse movement, fullscreen and accessibility improvements |
| Audio and preferences | Sound effects, background music, volume controls and game settings |

## Contribution Opportunities

Choose one change that you can demonstrate and test independently. These examples include a starting point and an observable result for reviewers.

| Suggested issue | Where to begin | How to verify the change |
| --- | --- | --- |
| Illustrate a pear | Fruit SVGs, fruitTypes and createFruit() | The pear appears at random, stays inside the field and scores once. |
| Improve keyboard focus visibility | Button styles and heading panel | A keyboard user can identify the focused button on both screens. |
| Add a catch indicator | Successful catch branch and renderGame() | One indicator appears per catch and disappears without affecting the score. |
| Remember the best score | endGame() and the results panel | A lower score leaves the previous best intact. The game still works if storage is unavailable. |
| Add touch steering | Input handlers and updateBasket() | The basket follows a finger at different canvas sizes and stays in bounds. |
| Introduce pause and resume | State transitions and gameLoop() | Fruit and spawn timing freeze together. Repeated resumes never multiply the game speed. |
| Add a timed basket expansion | Basket dimensions, collision checks and reset logic | The visible rim matches the catch area near both edges and returns to normal after restart. |

For a first contribution, try a single illustration or a focused interface improvement. For a change that affects several mechanics, describe the intended behavior in an issue before writing code. For example, a new obstacle needs a clear rule for both catching and avoiding it.

## Contribution Guidelines

1. **Check existing work.** Review open issues and pull requests for similar changes. If reporting a bug, include the browser, screen size, steps to reproduce, expected result and actual result.
2. **Define the scope.** Describe one player-facing improvement or one reproducible fix. Identify any rule changes and explain how a reviewer can verify them.
3. **Work on a focused branch.** Use a descriptive name such as `feature/pear-fruit` or `fix/basket-boundary`. Keep unrelated formatting and neighboring projects out of the change.
4. **Follow the existing structure.** Keep markup, styling and game logic separate. Use descriptive names, keep drawing functions free of scoring logic and reuse the existing animation loop.
5. **Check artwork and dependencies.** Use original or appropriately licensed assets. Include attribution when required. Keep the game playable with native browser features.
6. **Test a complete round.** Check the change during play, at game over and after restart. Repeat the relevant checks below.
7. **Update the documentation.** If controls or rules change, update the on-screen instructions and the relevant README sections together.
8. **Open a pull request.** Summarize the change, link the related issue if available and include test results. Add a screenshot or short recording for visual changes. Mention any known limitations.

### Testing checklist

- [ ] Open the page and verify all five illustrations appear.
- [ ] Start a round and verify both counters begin at zero.
- [ ] Hold each movement key against an edge, then reverse direction.
- [ ] Hold opposite directions together, release one key and check that movement resumes correctly.
- [ ] Observe several spawns and confirm positions vary while speed remains constant.
- [ ] Catch each fruit type and verify exactly 10 points per catch.
- [ ] Move underneath a fruit after it passes the rim and verify no late points are awarded.
- [ ] Let four fruits leave the field and confirm the round continues.
- [ ] Miss a fifth fruit and compare the final score with the scoreboard.
- [ ] Restart several times and check the basket position, counters, fall speed and spawn interval.
- [ ] Resize the window and verify the canvas proportions and readable controls.
- [ ] Check the browser console for errors and confirm the game loads without external requests.

### Pull request description

Include a brief answer to each question so another contributor can reproduce your result.

- What changed for the player?
- Which files or game mechanics are affected?
- How can a reviewer test the change?
- Which browsers and screen sizes did you check?
- Are there edge cases or follow-up tasks still open?
### First-Time Contributor Tips

- **Start small:** Pick one focused item from the **Contribution Opportunities** table above (for example, improving keyboard focus visibility or adding a single catch indicator) rather than combining several mechanics in one PR.
- **Check the coordinate system:** The canvas uses a fixed `960 × 540` internal coordinate system scaled by CSS. Keep collision and boundary checks tied to internal coordinates rather than screen pixels.
- **Keep assets local:** All five SVG illustrations live in `assets/` (`basket.svg`, `apple.svg`, `orange.svg`, `watermelon.svg`, `background.svg`). Verify exact filenames and capitalization so the game loads cleanly without external requests.
- **Document visual changes:** For styling or layout edits, note the browser and viewport size you tested alongside your PR description.
