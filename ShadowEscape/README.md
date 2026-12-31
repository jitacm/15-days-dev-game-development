![ShadowEscape illustrated banner](assets/images/banner.jpg)

# ShadowEscape

**Top-down stealth adventure** · Game Development · JIT ACM Student Chapter · 15 Days Dev Challenge 2026

_Read the patrol before you cross._

## Contents

[Overview](#overview) · [Problem statement](#problem-statement) · [Story](#story) · [Play](#play) · [Controls](#controls) · [Setup](#setup) · [Architecture](#architecture) · [Directory](#directory) · [Mathematics](#mathematics) · [Game data](#game-data) · [Design](#design) · [Verification](#verification) · [Troubleshooting](#troubleshooting) · [Git workflow](#git-workflow) · [Credits](#credits)

## Overview

Storage Wing has two patrols and one card. Restricted Sector has four patrols and two cards. The HUD changes from collection to gate access to extraction. A guard waits 0.6 seconds at a waypoint. While any guard sees Echo the meter rises at 1.2 per second. It drains at 0.65 per second in cover. Full detection ends that attempt.

## Problem statement

How can a patrol be predictable without seeing through cover? Each guard needs a waypoint clock, a forward direction and a sight test that matches its visible cone. Reading the patrol rhythm matters as much as movement speed.

## Story

Echo has entered an abandoned underground complex. The lights are failing, but the security patrols are still on duty. Recover the cards and get out unseen.

## Play

Select **Begin Mission** to begin. Use **Mission Selection** to revisit a scenario directly. A win offers the next scenario when available.

Use E within 48 units of a yellow card. Collect every card and use E near the gold gate. Reach the green beacon. Break sight behind steel walls before detection fills. Contact also raises detection.

Restart rebuilds the current session from its original configuration. Fastest completion time per scenario and sound preference are saved locally under `ShadowEscape`. A dash means there is no saved result.

## Controls

| Input | Action |
| --- | --- |
| Keyboard | WASD or arrows move. E collects or unlocks.M toggles sound.|
| Escape / R | Pause or resume / restart |
| Mouse | Click menu choices, sound, pause or restart. Use the lower controls as an alternative to keys. |
| Touch | ←, ↑, →, ↓, Use. Hold movement buttons and tap actions. |
| Menu | Tab between buttons and activate with Enter. Return via Back or the pause menu. |

## Setup

Fork [the official repository](https://github.com/jitacm/15-days-dev-game-development) on GitHub. Replace YOUR-USERNAME with your account. From the directory where you keep projects, run these commands after the game folder has been published.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-game-development.git
cd 15-days-dev-game-development
cd ShadowEscape
code .
```

With the extracted archive, open the **ShadowEscape** folder directly in VS Code. Install Live Server from Extensions if necessary. Open index.html, right-click and select **Open with Live Server**. HTTP lets the browser resolve ES modules and fetch JSON under the same origin. Opening the file directly can trigger local-file restrictions.

## Architecture

| Technology | Purpose in ShadowEscape |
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
ShadowEscape/
  README.md
  CONTRIBUTING.md
  assets/
    audio/
      README.md
    backgrounds/
      menu.webp
      world.webp
    characters/
      guard.svg
      hero.svg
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
      card.svg
  css/
    menu.css
    responsive.css
    style.css
  index.html
  js/
    art.js
    audio.js
    collision.js
    enemy.js
    game.js
    input.js
    main.js
    map.js
    patrol.js
    player.js
    raycasting.js
    renderer.js
    settings.js
    storage.js
  maps/
    restricted-sector.json
    storage-wing.json
  tests/
    index.html
    run.js
```

The entry page links the shared layout within this folder, its theme and responsive overrides. The tests page runs run.js. Backgrounds supply the title and field, images supply the banner and completion view, characters and objects supply the sprites, and the icons and effects folders supply control graphics and motion. The audio note describes synthesis.

| JavaScript module | Responsibility |
| --- | --- |
| [art.js](js/art.js) | Canvas primitives, sprite transforms and coordinate helpers |
| [audio.js](js/audio.js) | Noise ambience, event envelopes and volume routing |
| [collision.js](js/collision.js) | Test the player footprint against solids |
| [enemy.js](js/enemy.js) | Update patrols and the detection meter |
| [game.js](js/game.js) | Construct the session and apply the ordered rules for one tick |
| [input.js](js/input.js) | Keyboard and captured pointers mapped into game actions |
| [main.js](js/main.js) | Boot, menus, fixed clock, progress and state changes |
| [map.js](js/map.js) | Convert tile rectangles and the gate to world coordinates |
| [patrol.js](js/patrol.js) | Advance deterministic waypoint and wait states |
| [player.js](js/player.js) | Normalize input and slide along walls |
| [raycasting.js](js/raycasting.js) | Intersect rays with solids and check the cone angle |
| [renderer.js](js/renderer.js) | Draw the current scene without changing gameplay |
| [settings.js](js/settings.js) | Define controls, asset manifest and validated JSON loading |
| [storage.js](js/storage.js) | Read and save preferences with in-memory fallback |

## Mathematics

Distance is √(dx² + dy²). Dividing a diagonal (1,1) by √2 gives approximately (0.707,0.707), preserving speed 180. A target must satisfy forward · offset ≥ distance × cos(0.53), except for immediate contact within 18 units. The line test still applies. A target 100 units straight ahead passes the angle test, but a wall starting 40 units down the ray cuts visibility to 40. Intersecting the horizontal and vertical ray intervals gives the first solid hit. Sight ends at 165.

The following implementation comes from [the raycasting module](js/raycasting.js). Intersect rays with solids and check the cone angle.

```js
export function ray(bot, angle, walls) {
  const dx = Math.cos(angle) || 1e-12,
    dy = Math.sin(angle) || 1e-12;
  let reach = 165;
  for (const [x, y, w, h] of walls) {
    const a = (x - bot.x) / dx,
      b = (x + w - bot.x) / dx;
    const u = (y - bot.y) / dy,
      v = (y + h - bot.y) / dy;
    const enter = Math.max(0, Math.min(a, b), Math.min(u, v));
    if (enter <= Math.min(Math.max(a, b), Math.max(u, v))) reach = Math.min(reach, enter);
  }
  return reach;
}
```

## Game data

[storage-wing](maps/storage-wing.json) · [restricted-sector](maps/restricted-sector.json)

Tiles are [column, row, width, height] in 30-unit cells. Card pairs and waypoint pairs use world units. Array order identifies each patrol. The gate at x = 780 participates in both collision and visibility until unlocked. Screen space is 960 × 540 with positive x to the right and positive y down. Pointer coordinates are converted from the displayed canvas bounds. The backing store scales with device density.

## Design

A scan-line terminal frames teal steel. Red guard optics follow the facing vector. Gold credentials and the exit light remain legible against the tiled floor. The interface accent is `#32edc6`. System sans-serif labels accompany the illustrated menu. Monospaced HUD values limit text movement during play.

## Verification

Serve [tests/index.html](tests/index.html) alongside the game. Check the PASS lines and browser console. The suite imports the same game modules used during play. The table describes manual checks and expected outcomes.

| ID | Check | Action | Expected result |
| --- | --- | --- | --- |
| SH-01 | Diagonal | Hold W and D | Speed matches a straight run |
| SH-02 | Barrier | Walk into steel | Robot stops at edge |
| SH-03 | Patrol | Watch an endpoint | Guard waits and changes heading |
| SH-04 | Cover | Move behind a wall | Vision stops at wall |
| SH-05 | Exposure | Remain visible | Detection ends mission |
| SH-06 | Credential | Press E near card | Card disappears once |
| SH-07 | Security | Try gate with missing cards | Gate remains solid |
| SH-08 | Extraction | Enter active beacon | Mission result appears |
| SH-09 | Start | Use the main play button | Game HUD and field appear |
| SH-10 | Instructions | Open help and return | Menu remains usable |
| SH-11 | Pause | Press Escape during motion | Simulation freezes |
| SH-12 | Resume | Use Resume | Movement continues without catch-up |
| SH-13 | Reset | Press R during play | Initial state returns |
| SH-14 | Sound | Mute and reload on the same origin | Mute persists when storage is available |
| SH-15 | Rotation | Change viewport orientation | Field preserves its proportions |
| SH-16 | Touch | Tap the lower action controls | Matching keyboard action occurs |
| SH-17 | Focus | Switch tabs while playing | Pause screen appears |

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

From the ShadowEscape directory, replace the sample branch description and commit summary with your own wording. Create the branch before editing.

```bash
git switch -c shadowescape/short-description
```

Run the simulation tests and play the affected sequence. Review the diff before staging related files.

```bash
git status --short
git diff
git add -p .
git diff --cached
git commit -m "ShadowEscape - describe the verified behavior"
git push -u origin HEAD
```

Stage new files explicitly by path. Open a pull request from the pushed branch to the official repository’s default branch. **The pull request is the submission.**

Read [CONTRIBUTING.md](CONTRIBUTING.md) for testing, review and submission guidance.

## Credits

Prepared for the JIT ACM Student Chapter’s 15 Days Dev Challenge 2026, 25 December 2026 – 8 January 2027. Menu, environment, portrait, banner and victory artwork use original AI-generated illustrations. The local SVGs and Canvas graphics were authored for this game. Web Audio generates effects and ambience without recorded music. No separate asset license is asserted here. Consult the repository license and maintainers before redistribution.
