# FactoryFlow – Industrial Production Management Game

JIT ACM 15 Days Dev Challenge 2026 · Game Development 

## Table of contents

[Project Overview](#project-overview) · [Problem Statement](#problem-statement) · [Project Objectives](#project-objectives) · [Gameplay Overview](#gameplay-overview) · [Existing Features](#existing-features) · [Technology Stack](#technology-stack) · [Programming Concepts Covered](#programming-concepts-covered) · [Project Structure](#project-structure) · [File Descriptions](#file-descriptions) · [Game Architecture](#game-architecture) · [Data Structures](#data-structures) · [Core JavaScript Functions](#core-javascript-functions) · [Game Controls](#game-controls) · [Game Rules](#game-rules) · [Scoring System](#scoring-system) · [How to Run Locally](#how-to-run-locally) · [Gameplay Instructions](#gameplay-instructions) · [Current Limitations](#current-limitations) · [Future Enhancements](#future-enhancements) · [Contribution Opportunities](#contribution-opportunities) · [Testing Guidelines](#testing-guidelines) · [Contribution Guidelines](#contribution-guidelines) · [Browser Compatibility](#browser-compatibility) · [Asset Information and Attribution](#asset-information-and-attribution)

## Project Overview

FactoryFlow is a production management game for learners exploring resource planning and asynchronous updates. Start with 1,000 virtual coins, buy raw materials and turn them into finished goods. Your objective is a cash balance of at least 5,000 coins.

## Problem Statement

Purchasing stock can reduce cash before a sale becomes possible. Two machines share a metal supply but finish at different times. The interface must prevent spending the same unit twice, reward completed production exactly once and distinguish an empty wallet from a factory with no remaining actions.

## Project Objectives

- Maintain separate cash and inventory records.
- Validate purchases against available currency.
- Check complete recipes before deducting materials.
- Allow independent machine deadlines.
- Show countdowns and progress during work.
- Sell finished products at fixed prices.
- Recognize victory and blocked inventory states.
- Clear outstanding work on restart.

## Gameplay Overview

The materials depot sells wood, metal and plastic by the unit. The timber press makes storage boxes. The polymer mold makes utility containers. The shipping dock shows finished inventory. Purchasing, starting and selling are separate decisions. Running both stations together can reduce the time spent waiting.

## Existing Features

- Purchase buttons buy 1, 5, 10 or 25 units and show the total cost.
- Machine cards show requirements, durations, operating state and progress.
- Active gears rotate while jobs are running.
- Sale controls activate when finished stock is available.
- The balance and inventory refresh after every transaction.

## Technology Stack

| Technology | Role in this game |
| --- | --- |
| HTML5 | The factory header, welcome message, materials depot, machine area and shipping dock. |
| CSS3 | The industrial panels, striped crates, gear animation and stacked mobile dashboard. |
| Vanilla JavaScript | The game uses arrays of material, product and machine objects. |
| SVG and native progress elements | Inline SVG gears, CSS crate patterns and native progress bars render the workshop without a canvas loop for decoration. |

## Programming Concepts Covered

The game uses arrays of material, product and machine objects. Recipe keys match material IDs. A loop checks the inventory against required quantities. Conditional statements stop purchases and sales that would make values negative. Functions update DOM controls after mutations. Native progress elements display a fraction between zero and one, computed from remaining milliseconds divided by job duration.

## Project Structure

```text
FactoryFlow/
├── index.html
├── style.css
├── script.js
├── README.md
├── CONTRIBUTING.md
├── machines.js
├── purchasing.js
├── tests/
│   └── purchasing.test.js
└── assets/
    └── favicon.svg
```

## File Descriptions

| File | Responsibility |
| --- | --- |
| `index.html` | The factory header, welcome message, materials depot, machine area and shipping dock. |
| `style.css` | The industrial panels, striped crates, gear animation and stacked mobile dashboard. |
| `script.js` | The main script handles purchasing, processing, selling and round evaluation. |
| `assets/favicon.svg` | The factory icon depicts a stepped roof and chimney. |
| `README.md` | Player guide, design notes, and reproducible gameplay checks. |
| `CONTRIBUTING.md` | Development workflow, review expectations, and a catalogue of proposed changes. |
| `machines.js` | Material prices, product recipes, durations, and machine records. |
| `purchasing.js` | Batch sizes, batch cost and purchase rules, without page code. |
| `tests/purchasing.test.js` | Automated checks for the purchase rules. |

## Game Architecture

The main script handles purchasing, processing, selling and round evaluation. A station stores its own finish time when production begins. Both deadlines use the same monotonic browser clock. The shared animation callback checks every active station and requests another frame only while work remains. A completed station becomes idle before its output enters stock. Restart cancels the existing frame, resets records and keeps the original event handlers.

## Data Structures

```js
const box = { id: "box", name: "Storage Box", recipe: { wood: 2, metal: 1 }, seconds: 5, price: 70, quantity: 0 };
```

The recipe describes one production run. Quantity refers to unsold output. Material records use price for purchase cost, while product records use it for sale income. A machine references its product and stores duration in milliseconds. Its running flag prevents an additional start during processing.

## Core JavaScript Functions

| Function and parameters | Purpose | Returns |
| --- | --- | --- |
| `purchaseMaterial(item)` | Buy the chosen batch when all of it is affordable. | No return value |
| `quotePurchase(price, quantity, coins)` | Price a batch and check it against the balance. | Cost and whether it is allowed |
| `checkMaterialAvailability(product)` | Check the complete recipe. | Boolean |
| `startProduction(machine)` | Consume ingredients and record the deadline. | No return value |
| `updateProductionProgress()` | Refresh active jobs. | No return value |
| `completeProduction(machine)` | Add one finished item. | No return value |
| `sellProduct(product)` | Trade one unit for cash. | No return value |
| `checkWinCondition()` | Compare cash with the target. | Boolean |
| `checkGameOver()` | Check for exhausted options. | Boolean |
| `resetFactory()` | Cancel work and restore starting inventory. | No return value |

## Game Controls

Use a mouse or tap the visible Buy, Start Production and Sell buttons. Standard keyboard focus and activation work on enabled controls. Each station has a separate start button. Restart Factory is available during production. Play Again resets a finished session.

## Game Rules

- Wood costs 10, metal 20 and plastic 15 coins each. Larger batches have no discount.
- A batch is bought in full or not at all. Restarting returns the batch size to one unit.
- A box consumes two wood and one metal for five seconds.
- A container consumes two plastic and one metal for eight seconds.
- Only finished inventory can be sold.
- Reach 5,000 coins to win. If nothing can be bought, made or sold and no work is running, the session ends.

## Scoring System

Box profit is `70 − (2 × 10 + 20) = 30`. Container profit is `90 − (2 × 15 + 20) = 40`. Buying both recipes leaves 910 coins. Selling both outputs raises the balance to 1,070. A hundred complete container cycles with no other transactions reach exactly 5,000. Materials and unsold goods do not count as cash.

## How to Run Locally

Open **FactoryFlow/index.html** in a modern browser with JavaScript enabled. There is no dependency installation, build step, backend, or internet requirement. Keep the files together so the relative paths still resolve.

For live editing, open the game directory in VS Code and use **Open with Live Server** on `index.html` if the extension is available. Refreshing the page discards the current session. If controls do not respond, check the first console error and verify the script filenames against the tree above.

## Gameplay Instructions

1. Start Factory and buy two wood and one metal.
2. Run the timber press and observe the five-second countdown.
3. Buy two plastic and another metal to start the mold independently.
4. Sell a box after its quantity increases at the dock.
5. Reinvest proceeds and keep enough currency for missing ingredients.

## Current Limitations

Prices and recipes are fixed. Jobs are started manually. There is no automatic selling, queued production or session storage. A background tab may delay the visible refresh until the browser resumes drawing. Finished stock remains available until sold or reset.

## Future Enhancements

A supplier system could compare unit prices and delivery delays. A queue would require clear ingredient reservation rules. A performance report could separate revenue from profit by recording purchases and sales together.

## Contribution Opportunities

**Beginner — Recipe reference.** Recipes are separated from the purchase controls. Add an ingredient reference beside stock counts.

**Intermediate — New product.** The dock carries two product lines. Add a priced recipe with a profitable test cycle.

**Advanced — Job queues.** Busy stations reject additional work. Schedule future batches with clear reservation rules.

## Testing Guidelines

| Action or setup | Expected result |
| --- | --- |
| Buy 100 wood without metal. | The factory stops with zero cash and no usable recipe. |
| Start a station twice rapidly. | One recipe is consumed and one output is produced. |
| Start both machines together. | The box finishes first and the container continues. |
| Reset during production. | No old product appears later. |
| Sell the final unit twice. | Only the first sale increases cash. |
| Choose 25 units with 1,000 coins and buy metal twice. | Stock is 50, the balance is 0 and the factory stops because no recipe is ready. |
| Choose 25 units with fewer than 250 coins. | Buy buttons are disabled and a hint suggests a smaller batch. |

Run `node --test` from this folder to check the purchase rules. It needs Node.js 18 or newer and no packages.
## Contribution Guidelines

See the [contribution guide](CONTRIBUTING.md) for 35 proposed improvements, local Git commands, and review checks. Contributions can span mechanics, visuals, tests, and documentation. New proposals are welcome. When reporting a problem, include the starting state, the exact actions you took, and the result you expected.

## Browser Compatibility

Target current Chrome, Edge, Firefox, and Safari. Check both a narrow touch viewport and a desktop window before reporting compatibility. Test at normal zoom and again with enlarged text. Record browser version, input device, and viewport dimensions when describing layout differences. Native progress bars may differ in appearance across platforms.

## Asset Information and Attribution

The factory icon depicts a stepped roof and chimney. Inline SVG gears, CSS crate patterns and native progress bars render the workshop without a canvas loop for decoration. All artwork ships locally. No external font, sprite pack, audio track, or remote image is required.
