# ShapeLock – Geometric Alignment Puzzle

JIT ACM 15 Days Dev Challenge 2026 · Game Development 

## Table of contents

[Project Overview](#project-overview) · [Problem Statement](#problem-statement) · [Project Objectives](#project-objectives) · [Gameplay Overview](#gameplay-overview) · [Existing Features](#existing-features) · [Technology Stack](#technology-stack) · [Programming Concepts Covered](#programming-concepts-covered) · [Project Structure](#project-structure) · [File Descriptions](#file-descriptions) · [Game Architecture](#game-architecture) · [Data Structures](#data-structures) · [Core JavaScript Functions](#core-javascript-functions) · [Game Controls](#game-controls) · [Game Rules](#game-rules) · [Scoring System](#scoring-system) · [How to Run Locally](#how-to-run-locally) · [Gameplay Instructions](#gameplay-instructions) · [Current Limitations](#current-limitations) · [Future Enhancements](#future-enhancements) · [Contribution Opportunities](#contribution-opportunities) · [Testing Guidelines](#testing-guidelines) · [Contribution Guidelines](#contribution-guidelines) · [Browser Compatibility](#browser-compatibility) · [Asset Information and Attribution](#asset-information-and-attribution)

## Project Overview

ShapeLock is a spatial puzzle for players who enjoy fitting shapes and for learners who want to see how a small coordinate model becomes an interactive board. Solid polygons are pieces. Dotted polygons show their destinations. The two layers can occupy the same square without sharing the same purpose.

## Problem Statement

A position alone cannot identify a solution. A triangle pointing up and the same triangle pointing right occupy equal cells but have different orientations. A rectangular bar presents the opposite challenge because two different angles can describe an identical outline. The program must distinguish these cases while keeping locked pieces out of later moves.

## Project Objectives

- Model a square board with integer coordinates.
- Translate keys and taps into equivalent commands.
- Reject blocked destinations before changing state.
- Represent angle in quarter turns.
- Compare shapes according to rotational symmetry.
- Lock matches and advance through three puzzles.
- Keep completed level points when retrying.

## Gameplay Overview

Begin with a triangle and a bar. Later layouts introduce a bent elbow, arrow and asymmetric kite. The board remains six cells wide and six cells high. The selected piece has a shaded square around it. Once placed, it gains a mint background and selection passes to another movable piece.

## Existing Features

- Three authored layouts contain two, three and four pieces respectively.
- The board shows the goal outlines before starting, so you can plan a route.
- On-screen directions and keyboard commands call the same movement functions.
- A level result changes the primary action to Next Level or Play Again.

## Technology Stack

| Technology | Role in this game |
| --- | --- |
| HTML5 | The instructions, level heading, board container, movement pad and round actions. |
| CSS3 | Grid lines, selection borders, translation transitions and narrow-screen controls. |
| Vanilla JavaScript | Variables store the active level and the number of accepted actions. |
| SVG and the DOM | Polygon markup is drawn directly inside DOM elements instead of repainting a canvas. |

## Programming Concepts Covered

Variables store the active level and the number of accepted actions. Arrays describe layouts, while each object holds the changing position of a piece. A loop creates both outlines and playable buttons. Conditional statements check boundaries and occupation before updating the DOM. The expression `(turn - goal) % period === 0` checks equivalent angles. Negative differences work too because only a zero remainder matters.

## Project Structure

```text
ShapeLock/
├── index.html
├── style.css
├── script.js
├── README.md
├── CONTRIBUTING.md
└── assets/
    └── favicon.svg
```

## File Descriptions

| File | Responsibility |
| --- | --- |
| `index.html` | The instructions, level heading, board container, movement pad and round actions. |
| `style.css` | Grid lines, selection borders, translation transitions and narrow-screen controls. |
| `script.js` | The script creates pieces, handles movement and checks progress. |
| `assets/favicon.svg` | The icon combines a bar, triangle and base in a violet tile. |
| `README.md` | Player guide, design notes, and reproducible gameplay checks. |
| `CONTRIBUTING.md` | Development workflow, review expectations, and a catalogue of proposed changes. |

## Game Architecture

The script creates pieces, handles movement and checks progress. Button events select an object by reference. Arrow keys and on-screen controls call the same functions. Rendering converts a column into a percentage with `100 × x / 6`, and does the same for the row. State changes immediately while CSS eases movement. There is no frame timer to reset. Restart rebuilds the current layout and clears its moves. Completion blocks input before the next board loads.

## Data Structures

```js
const piece = { name: "bar", x: 1, y: 4, tx: 5, ty: 4, goal: 1, turn: 0, locked: false };
```

Coordinates start at the upper left. Positive x goes right and positive y goes down. The t prefix marks target coordinates. The live object also holds a reference to its button. The shape dictionary supplies polygon vertices, color and symmetry period. A period of two means a half turn looks identical.

## Core JavaScript Functions

| Function and parameters | Purpose | Returns |
| --- | --- | --- |
| `createPieces()` | Construct fresh objects for the current layout. | Piece array |
| `loadLevel(index)` | Load a zero-based layout and reset moves. | No return value |
| `selectPiece(piece)` | Highlight an unlocked object. | No return value |
| `movePiece(dx,dy)` | Attempt a displacement by one cell. | No return value |
| `rotatePiece()` | Advance clockwise by 90 degrees. | No return value |
| `checkPlacement()` | Count a valid action and test the goal. | No return value |
| `updateScore()` | Recalculate points from locked and prior pieces. | No return value |
| `checkLevelCompletion()` | Enable progression after every lock. | No return value |

## Game Controls

Click or tap a solid piece to select it. Use the arrow keys or direction buttons to move. Press **R** or tap **↻ 90°** to turn clockwise. Browser shortcuts that use Ctrl, Alt or Cmd, such as **Alt+←** for Back, are left alone. Restart Level is available during play. On a phone, the controls sit beneath the board.

## Game Rules

- Coordinates must remain between zero and five inclusive.
- Two solid pieces cannot share a square. A dotted goal does not block travel.
- A lock requires the piece’s own destination and an equivalent angle.
- A locked piece cannot move again in the current attempt.
- All locks finish a level. There is no failure timer or move ceiling.

## Scoring System

Each locked shape earns 100 points. The counter counts successful translations and turns, including the action that completes a placement. Selection and rejected inputs cost no moves. Two completed shapes and one new lock on the next board give `(2 + 1) × 100 = 300`. A clean finish across all layouts yields 900 points.

## How to Run Locally

Open **ShapeLock/index.html** in a modern browser with JavaScript enabled. There is no dependency installation, build step, backend, or internet requirement. Keep the files together so the relative paths still resolve.

For live editing, open the game directory in VS Code and use **Open with Live Server** on `index.html` if the extension is available. Refreshing the page discards the current session. If controls do not respond, check the first console error and verify the script filenames against the tree above.

## Gameplay Instructions

1. Select Start Game and locate the dotted triangle.
2. Move four cells right and rotate once. Confirm the first lock.
3. Move the bar four cells right and rotate once. A vertical bar fits in either direction.
4. Continue through the next layouts. Route around occupied cells before locking pieces.
5. Read your final score and use Play Again for a fresh sequence.

## Current Limitations

All pieces occupy a single logical square regardless of silhouette. You cannot drag shapes, undo an action or restore a previous session. The score rewards completion equally across routes.

## Future Enhancements

New puzzles can explore tighter paths or more symmetry classes. A level validator could check bounds, unique starts and goals, orientation periods and reachable placement sequences. For a useful proof, replay the proposed route through the same occupancy checks as the player.

## Contribution Opportunities

**Beginner — Board contrast.** Dotted goals fade on dim displays. Increase outline separation while retaining the piece palette.

**Intermediate — Rotation animation.** Angle changes appear instant. Animate turns clockwise including the wrap to zero.

**Advanced — Puzzle validator.** A legal layout can still trap a piece. Search placement orders and return a playable witness.

## Testing Guidelines

| Action or setup | Expected result |
| --- | --- |
| Try moving left from column zero. | The move counter stays unchanged. |
| Reach the triangle goal without turning. | The piece remains movable. |
| Turn the bar three times before reaching its vertical target. | The half-turn equivalence is accepted. |
| Restart after a lock on level two. | The score returns to 200 and current moves reset. |
| Finish the third board. | The final score is 900 and motion stops. |

## Contribution Guidelines

See the [contribution guide](CONTRIBUTING.md) for 25 proposed improvements, local Git commands, and review checks. Contributions can span mechanics, visuals, tests, and documentation. New proposals are welcome. When reporting a problem, include the starting state, the exact actions you took, and the result you expected.

## Browser Compatibility

Target current Chrome, Edge, Firefox, and Safari. Check both a narrow touch viewport and a desktop window before reporting compatibility. Test at normal zoom and again with enlarged text. Record browser version, input device, and viewport dimensions when describing layout differences. The puzzle relies on the CSS rotate property and SVG polygons.

## Asset Information and Attribution

The icon combines a bar, triangle and base in a violet tile. Polygon markup is drawn directly inside DOM elements instead of repainting a canvas. All artwork ships locally. No external font, sprite pack, audio track, or remote image is required.
