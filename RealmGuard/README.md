![RealmGuard illustrated banner](assets/images/banner.jpg)

# RealmGuard

**Real-time tower defense** · Game Development · JIT ACM Student Chapter · 15 Days Dev Challenge 2026

_Hold the forest road for five waves._

## Contents

[Overview](#overview) · [Problem statement](#problem-statement) · [Story](#story) · [Play](#play) · [Controls](#controls) · [Setup](#setup) · [Architecture](#architecture) · [Directory](#directory) · [Mathematics](#mathematics) · [Game data](#game-data) · [Design](#design) · [Verification](#verification) · [Troubleshooting](#troubleshooting) · [Git workflow](#git-workflow) · [Credits](#credits)

## Overview

Start with 250 gold and 20 health. The first preparation lasts 12 seconds and the next four last seven seconds each. The HUD combines tower statistics, budget, castle health, wave and enemy count. Circle highlights identify valid sites. Projectiles follow live targets until impact. Five cleared waves win. Zero health ends the defense immediately.

## Problem statement

How can a defense simulation keep targeting, projectile arrival and payment consistent? A shot can outlive its target. Each tick therefore resolves movement, fire, impacts and cleanup in order, and the economy pays only on a live-to-dead transition.

## Story

The old forest stirs. Command the watchtowers of Eldoria and defend the castle through five waves before the sun sets.

## Play

Select **Begin Defense** to begin. The menu also includes **Tower Guide**.

Select a tower, then tap a gold circle to build. Tap a tower to inspect its range. Kills earn gold. Escapes cost castle health. Protect at least one health through five waves. The first wave starts after 12 seconds.

Restart rebuilds the current session from its original configuration. Best cleared wave and sound preference are saved locally under `RealmGuard`. A dash means there is no saved result.

## Controls

| Input | Action |
| --- | --- |
| Keyboard | 1–3 select towers. A / D cycle sites. Enter builds. Mouse or touch selects a tower and a site. |
| Escape / R | Pause or resume / restart |
| Mouse | Click menu choices, sound, pause or restart. Click a tower type and a site to purchase. |
| Touch | Archer 75, Cannon 125, Magic 150. Tap a build circle to place or inspect. |
| Menu | Tab between buttons and activate with Enter. Return via Back or the pause menu. |

## Setup

Fork [the official repository](https://github.com/jitacm/15-days-dev-game-development) on GitHub. Replace YOUR-USERNAME with your account. From the directory where you keep projects, run these commands after the game folder has been published.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-game-development.git
cd 15-days-dev-game-development
cd RealmGuard
code .
```

With the extracted archive, open the **RealmGuard** folder directly in VS Code. Install Live Server from Extensions if necessary. Open index.html, right-click and select **Open with Live Server**. HTTP lets the browser resolve ES modules and fetch JSON under the same origin. Opening the file directly can trigger local-file restrictions.

## Architecture

| Technology | Purpose in RealmGuard |
| --- | --- |
| HTML5 and CSS3 | Menu, responsive field, HUD and controls |
| ES modules and JSON | Separate configuration from mutable play state |
| Canvas 2D and SVG | Composite the background, sprites and feedback |
| Pointer Events and keyboard events | Track held directions and discrete actions |
| Web Audio and LocalStorage | Synthesize short cues after interaction and remember preferences |
| requestAnimationFrame | Schedule a single render loop with fixed simulation steps |

```mermaid
flowchart TD
  Load[Decode assets and load JSON] --> Menu
  Menu --> Play
  Play --> Pause
  Pause --> Play
  Pause --> Menu
  Play --> Result
  Result --> Play
  Result --> Menu
```

**boot** decodes the manifest and loads data before showing the menu. **start** copies a configuration into **create**. Plain objects hold each session. **frame** caps elapsed time at 80 ms, consumes queued actions and calls **update** every 1/120 second of simulation. **draw** composites the scene, and **status** supplies the HUD. **transition** clears held input and the accumulator. Audio envelopes decay independently. Storage failures leave the current session usable.

## Directory

```text
RealmGuard/
  README.md
  CONTRIBUTING.md
  assets/
    audio/
      README.md
    backgrounds/
      menu.webp
      world.webp
    characters/
      enemy0.svg
      enemy1.svg
      enemy2.svg
      portrait.webp
    effects/
      dust.svg
    favicon.svg
    icons/
      pause.svg
      restart.svg
    images/
      banner.jpg
      victory.webp
    logo.svg
    objects/
      castle.svg
      coin.svg
      tower0.svg
      tower1.svg
      tower2.svg
  css/
    hud.css
    responsive.css
    style.css
  data/
    battlefield.json
    enemies.json
    towers.json
    waves.json
  index.html
  js/
    art.js
    audio.js
    collision.js
    economy.js
    enemy.js
    game.js
    input.js
    main.js
    map.js
    projectile.js
    renderer.js
    settings.js
    storage.js
    targeting.js
    tower.js
    waves.js
  tests/
    index.html
    run.js
```

The entry page links the shared layout within this folder, its theme and responsive overrides. The tests page runs run.js. Backgrounds supply the title and field, images supply the banner and completion view, characters and objects supply the sprites, and the icons and effects folders supply control graphics and motion. The audio note describes synthesis.

| JavaScript module | Responsibility |
| --- | --- |
| [art.js](js/art.js) | Canvas primitives, sprite transforms and coordinate helpers |
| [audio.js](js/audio.js) | Noise ambience, event envelopes and volume routing |
| [collision.js](js/collision.js) | Map a pointer to a construction site |
| [economy.js](js/economy.js) | Validate sites and deduct gold |
| [enemy.js](js/enemy.js) | Advance route distance and charge escapes |
| [game.js](js/game.js) | Construct the session and apply the ordered rules for one tick |
| [input.js](js/input.js) | Keyboard and captured pointers mapped into game actions |
| [main.js](js/main.js) | Boot, menus, fixed clock, progress and state changes |
| [map.js](js/map.js) | Render the configured road and bridge |
| [projectile.js](js/projectile.js) | Track targets, resolve impacts and grant rewards |
| [renderer.js](js/renderer.js) | Draw the current scene without changing gameplay |
| [settings.js](js/settings.js) | Define controls, asset manifest and validated JSON loading |
| [storage.js](js/storage.js) | Read and save preferences with in-memory fallback |
| [targeting.js](js/targeting.js) | Choose the leading reachable enemy |
| [tower.js](js/tower.js) | Run cooldown and launch shots |
| [waves.js](js/waves.js) | Schedule arrivals, preparation and wave outcomes |

## Mathematics

Range uses √(dx² + dy²). A target offset by (90,120) is exactly 150 units away and inside archer range. Among eligible enemies, the greatest accumulated travel wins. A shot advances by speed × Δt along its normalized target vector. At 410 units/s it covers about 3.42 units per tick. A 0.7 second cooldown takes about 84 ticks. Buying an archer and defeating a crawler changes 250 gold to 250 − 75 + 10 = 185.

The following implementation comes from [the targeting module](js/targeting.js). Choose the leading reachable enemy.

```js
export function target(pad, army) {
  let first = null;
  for (const e of army) {
    if (e.health > 0 && distance(pad, e) <= pad.tower.range && (!first || first.travel < e.travel)) first = e;
  }
  return first;
}
```

## Game data

[battlefield](data/battlefield.json) · [towers](data/towers.json) · [enemies](data/enemies.json) · [waves](data/waves.json)

Battlefield path and site pairs use world units. The zero-based tower order is Archer, Cannon, Magic. Damage, cost, interval, range and projectile speed belong to each tower. Wave entries index Crawler, Swift and Brute in that order. Their health values are 60, 40 and 180, speeds are 45, 85 and 30, and rewards are 10, 12 and 25. Each escape costs 1, 1 or 3 health respectively. Screen space is 960 × 540 with positive x to the right and positive y down. Pointer coordinates are converted from the displayed canvas bounds. The backing store scales with device density.

## Design

An illustrated castle and green clearing frame a dirt road. Stone silhouettes distinguish the towers, while gold sites and red health strips show combat state. The interface accent is `#ffd466`. Georgia and serif fallbacks style the menu. Monospaced HUD values limit text movement during play.

## Verification

Serve [tests/index.html](tests/index.html) alongside the game. Check the PASS lines and browser console. The suite imports the same game modules used during play. The table describes manual checks and expected outcomes.

| ID | Check | Action | Expected result |
| --- | --- | --- | --- |
| RE-01 | Budget | Start a defense | 250 gold and 20 health |
| RE-02 | Purchase | Build an archer | 175 gold remains |
| RE-03 | Overlap | Select occupied site | Stats appear without purchase |
| RE-04 | Funds | Attempt an unaffordable purchase | No debit or tower |
| RE-05 | Target | Watch an enemy enter range | A moving shot launches |
| RE-06 | Damage | Watch a hit | Health bar shrinks |
| RE-07 | Escape | Allow a brute through | Castle loses three health |
| RE-08 | Wave | Survive the last enemy of wave five | Victory screen opens |
| RE-09 | Start | Use the main play button | Game HUD and field appear |
| RE-10 | Instructions | Open help and return | Menu remains usable |
| RE-11 | Pause | Press Escape during motion | Simulation freezes |
| RE-12 | Resume | Use Resume | Movement continues without catch-up |
| RE-13 | Reset | Press R during play | Initial state returns |
| RE-14 | Sound | Mute and reload on the same origin | Mute persists when storage is available |
| RE-15 | Rotation | Change viewport orientation | Field preserves its proportions |
| RE-16 | Touch | Tap the lower action controls | Matching keyboard action occurs |
| RE-17 | Focus | Switch tabs while playing | Pause screen appears |

### Local Verification Note 

-VErified 'index.html' and all 8 simulation test in 'tests/index.html' ('PASS') via Live Server.

### Browser compatibility

Target current Chrome, Edge, Firefox and Safari, including mobile Chrome and Safari. Simulation checks ran in a JavaScript runtime. Desktop browsers and physical mobile devices have not been visually verified. On narrow screens, landscape orientation can give a wider view.

## Troubleshooting

- **Loading or JSON error.** Use the HTTP address from Live Server. Inspect the first failed request in Network and check path capitalization and valid JSON.
- **Missing artwork.** Keep assets beside index.html. Check that SVG and WebP requests return images and reload without cache.
- **Silent output.** Activate a menu button, enable sound and check browser media permissions.
- **Keys appear inactive.** Resume, click the field to return focus and release held keys before trying again.
- **Unexpected scale.** Reset browser zoom, resize the window and check support for Canvas 2D and ResizeObserver.
- **Lost settings.** Use the same host and port and allow site storage. A private session can discard saved values.

## Git workflow

From the RealmGuard directory, replace the sample branch description and commit summary with your own wording. Create the branch before editing.

```bash
git switch -c realmguard/short-description
```

Run the simulation tests and play the affected sequence. Review the diff before staging related files.

```bash
git status --short
git diff
git add -p .
git diff --cached
git commit -m "RealmGuard - describe the verified behavior"
git push -u origin HEAD
```

Stage new files explicitly by path. Open a pull request from the pushed branch to the official repository’s default branch. **The pull request is the submission.**

Read [CONTRIBUTING.md](CONTRIBUTING.md) for testing, review and submission guidance.

## Credits

Prepared for the JIT ACM Student Chapter’s 15 Days Dev Challenge 2026, 25 December 2026 – 8 January 2027. Menu, environment, portrait, banner and victory artwork use original AI-generated illustrations. The local SVGs and Canvas graphics were authored for this game. Web Audio generates effects and ambience without recorded music. No separate asset license is asserted here. Consult the repository license and maintainers before redistribution.
