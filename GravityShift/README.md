![GravityShift illustrated banner](assets/images/banner.jpg)

# GravityShift

**Gravity puzzle platformer** · Game Development · JIT ACM Student Chapter · 15 Days Dev Challenge 2026

_Turn the ceiling into your next landing._

## Contents

[Overview](#overview) · [Problem statement](#problem-statement) · [Story](#story) · [Play](#play) · [Controls](#controls) · [Setup](#setup) · [Architecture](#architecture) · [Directory](#directory) · [Mathematics](#mathematics) · [Game data](#game-data) · [Design](#design) · [Verification](#verification) · [Troubleshooting](#troubleshooting) · [Git workflow](#git-workflow) · [Credits](#credits)

## Overview

Reactor Entry has three crystals, Inverted Chamber has five and Unstable Core has six. The HUD names the room and shows the collected count, acceleration direction and reboots in this attempt. Horizontal momentum survives a flip. Release the movement key to brake. A spike hit briefly suspends play, then restores the robot at the entrance. A manual restart also restores the crystals.

## Problem statement

How can a platformer make the ceiling as reliable as the floor? The motor needs a signed vertical acceleration, predictable stopping distances and contact resolution on both faces of a moving surface. The player reads the next safe surface before committing to a crossing.

## Story

Gravity has failed at Helix Research Station. Guide maintenance bot G-17 across the reactor and recover the crystals that power the emergency exit.

## Play

Select **Play Game** to begin. Use **Level Selection** to revisit a scenario directly. A win offers the next scenario when available.

Collect every mint crystal, then enter the green portal. Spikes reboot G-17 at the entrance. Collected energy stays banked. Violet platforms move vertically.

Restart rebuilds the current session from its original configuration. Fastest completion time per scenario and sound preference are saved locally under `GravityShift`. A dash means there is no saved result.

**Records** lists the best time of each room, the reboots in that run, the fewest reboots in any run and the number of clears. **Clear records** asks before it removes them. The sound preference stays.

After the first clear, the HUD compares each crystal with your best run. **Best −0.50 s** means you reached this number of crystals half a second sooner. A dash is shown until the first crystal. Crystals can be collected in any order. The results screen shows the difference from the previous best time.

## Controls

| Input | Action |
| --- | --- |
| Keyboard | A / D or ← / → move. Space reverses gravity. |
| Escape / R | Pause or resume / restart |
| Mouse | Click menu choices, sound, pause or restart. Use the lower controls as an alternative to keys. |
| Touch | ←, →, Flip. Hold movement buttons and tap actions. |
| Menu | Tab between buttons and activate with Enter. Return via Back or the pause menu. |

## Setup

Fork [the official repository](https://github.com/jitacm/15-days-dev-game-development) on GitHub. Replace YOUR-USERNAME with your account. From the directory where you keep projects, run these commands after the game folder has been published.

```bash
git clone https://github.com/YOUR-USERNAME/15-days-dev-game-development.git
cd 15-days-dev-game-development
cd GravityShift
code .
```

With the extracted archive, open the **GravityShift** folder directly in VS Code. Install Live Server from Extensions if necessary. Open index.html, right-click and select **Open with Live Server**. HTTP lets the browser resolve ES modules and fetch JSON under the same origin. Opening the file directly can trigger local-file restrictions.

## Architecture

| Technology | Purpose in GravityShift |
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
GravityShift/
  README.md
  CONTRIBUTING.md
  assets/
    audio/
      README.md
    backgrounds/
      menu.webp
      world.webp
    characters/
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
      gem.svg
      spike.svg
  css/
    menu.css
    responsive.css
    style.css
  index.html
  js/
    art.js
    audio.js
    collectibles.js
    collision.js
    game.js
    input.js
    main.js
    physics.js
    platforms.js
    player.js
    records.js
    renderer.js
    settings.js
    storage.js
  levels/
    level1.json
    level2.json
    level3.json
  tests/
    index.html
    run.js
```

The entry page links the shared layout within this folder, its theme and responsive overrides. The tests page runs run.js. Backgrounds supply the title and field, images supply the banner and completion view, characters and objects supply the sprites, and the icons and effects folders supply control graphics and motion. The audio note describes synthesis.

| JavaScript module | Responsibility |
| --- | --- |
| [art.js](js/art.js) | Canvas primitives, sprite transforms and coordinate helpers |
| [audio.js](js/audio.js) | Noise ambience, event envelopes and volume routing |
| [collectibles.js](js/collectibles.js) | Remove touched crystals and test exit power |
| [collision.js](js/collision.js) | Test rectangular overlap |
| [game.js](js/game.js) | Construct the session and apply the ordered rules for one tick |
| [input.js](js/input.js) | Keyboard and captured pointers mapped into game actions |
| [main.js](js/main.js) | Boot, menus, fixed clock, progress and state changes |
| [physics.js](js/physics.js) | Integrate acceleration and velocity |
| [platforms.js](js/platforms.js) | Assemble surfaces, carry riders and resolve penetration |
| [player.js](js/player.js) | Spawn the robot and change gravity |
| [records.js](js/records.js) | Check saved records, add a finished run and word the comparisons |
| [renderer.js](js/renderer.js) | Draw the current scene without changing gameplay |
| [settings.js](js/settings.js) | Define controls, asset manifest and validated JSON loading |
| [storage.js](js/storage.js) | Read and save preferences with in-memory fallback |

## Mathematics

With positive y downward, vᵧ ← clamp(vᵧ + sign × 1350 × Δt, −620, 620) and y ← y + vᵧ × Δt. From rest, one downward tick adds 11.25 units/s and moves 0.09375 units. Horizontal velocity approaches ±215 or zero by at most 1600 × Δt. Each axis resolves separately. A floor at 480 stops a half-height 15 body at 465. A supported rider receives the vertical displacement of its lift before integration.

The following implementation comes from [the physics module](js/physics.js). Integrate acceleration and velocity.

```js
export function accelerate(p, k, dt) {
  const dir = Number(!!k.d) - Number(!!k.a);
  const target = dir * 215;
  p.vx += clamp(target - p.vx, -1600 * dt, 1600 * dt);
  p.vy = clamp(p.vy + p.gravity * 1350 * dt, -620, 620);
}
```

## Game data

[level1](levels/level1.json) · [level2](levels/level2.json) · [level3](levels/level3.json)

Each file names a room. Crystals are center pairs, ledges and lifts are [left, top, width, height], and spikes use [left, surface sign, width]. Positive means floor. The two outer slabs occupy y = 0–60 and 480–540. A lift oscillates 105 units above and below its initial y. Screen space is 960 × 540 with positive x to the right and positive y down. Pointer coordinates are converted from the displayed canvas bounds. The backing store scales with device density.

### Saved records

`best` holds one time in seconds per room, as before. `records` holds an entry in the same order:

| Field | Meaning |
| --- | --- |
| runs | Clears since records were added |
| fewest | Fewest reboots in any clear, or null |
| reboots | Reboots in the fastest clear, or null when the time comes from an older version |
| splits | Seconds at each crystal in the fastest clear |

Values that fail the checks are reset one by one. Splits are ignored when the room has a different number of crystals. The clock includes reboot delays and stops while the game is paused.

## Design

Metal panels, violet lifts and mint energy separate solid surfaces from red spikes. A cyan sensor and articulated feet show G-17’s orientation. The interface accent is `#22d3ee`. System sans-serif labels accompany the illustrated menu. Monospaced HUD values limit text movement during play.

## Verification

Serve [tests/index.html](tests/index.html) alongside the game. Check the PASS lines and browser console. The suite imports the same game modules used during play. The table describes manual checks and expected outcomes.

| ID | Check | Action | Expected result |
| --- | --- | --- | --- |
| GR-01 | Acceleration | Hold D and release | Speed rises then settles to zero |
| GR-02 | Flip | Hold Space | Exactly one gravity change |
| GR-03 | Ceiling | Reverse above clear space | Feet settle against ceiling |
| GR-04 | Energy | Touch a crystal twice | Count increases only once |
| GR-05 | Spikes | Touch red teeth | Entrance reboot preserves energy and adds one to Reboots |
| GR-06 | Lift | Stand on a moving surface | Robot follows its motion |
| GR-07 | Exit | Reach a portal with crystals left | Room stays active |
| GR-08 | Completion | Enter a charged portal | Results show elapsed time and reboots |
| GR-09 | Start | Use the main play button | Game HUD and field appear |
| GR-10 | Instructions | Open help and return | Menu remains usable |
| GR-11 | Pause | Press Escape during motion | Simulation freezes |
| GR-12 | Resume | Use Resume | Movement continues without catch-up |
| GR-13 | Reset | Press R during play | Initial state returns |
| GR-14 | Sound | Mute and reload on the same origin | Mute persists when storage is available |
| GR-15 | Rotation | Change viewport orientation | Field preserves its proportions |
| GR-16 | Touch | Tap the lower action controls | Matching keyboard action occurs |
| GR-17 | Focus | Switch tabs while playing | Pause screen appears |
| GR-18 | First clear | Finish a room with no saved time | Results say First clear of this room |
| GR-19 | Pace | Play the same room again | HUD shows the difference from the best run at each crystal |
| GR-20 | Records | Open Records and reload | Times, reboots and clears stay the same |
| GR-21 | Clear records | Choose Clear records, then Keep records | Nothing is removed |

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

From the GravityShift directory, replace the sample branch description and commit summary with your own wording. Create the branch before editing.

```bash
git switch -c gravityshift/short-description
```

Run the simulation tests and play the affected sequence. Review the diff before staging related files.

```bash
git status --short
git diff
git add -p .
git diff --cached
git commit -m "GravityShift - describe the verified behavior"
git push -u origin HEAD
```

Stage new files explicitly by path. Open a pull request from the pushed branch to the official repository’s default branch. **The pull request is the submission.**

Read [CONTRIBUTING.md](CONTRIBUTING.md) for testing, review and submission guidance.

## Credits

Prepared for the JIT ACM Student Chapter’s 15 Days Dev Challenge 2026, 25 December 2026 – 8 January 2027. Menu, environment, portrait, banner and victory artwork use original AI-generated illustrations. The local SVGs and Canvas graphics were authored for this game. Web Audio generates effects and ambience without recorded music. No separate asset license is asserted here. Consult the repository license and maintainers before redistribution.
