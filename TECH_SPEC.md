# Jigyoo — Technical specification (build blueprint)
**v1.0 | 6 December 2026 | for a 150-minute, P0-only build.** Follow this instead of designing an architecture. Where this file is silent, choose the simplest thing that works. Scope and story authority: `PRD.md`.

## 1. Stack and scaffold
| Item | Choice | Note |
|---|---|---|
| Build | Vite, `react-ts` template | npm `latest` on 6 Dec 2026: vite 8.4.1 (needs Node 20.19+ or 22.12+), react 19.3.1 |
| Game | `phaser@3` (latest 3.x) | npm `latest` is 4.2.1. Pin 3.x unless you are certain of the 4.x API; check installed type definitions for any call you are unsure of |
| Tests | Vitest | pure functions only |
| Fonts | `@fontsource/noto-sans`, `@fontsource/noto-sans-devanagari`, `@fontsource/noto-sans-gujarati` | import in `main.tsx`; CSS font stack: Noto Sans, Noto Sans Devanagari, Noto Sans Gujarati, sans-serif |
| State | Hand-written store + React `useSyncExternalStore` | no state library needed |

Scaffold without losing existing files: the folder already contains the `.md` docs and `src/content/locales/*.json`. Scaffold into a temporary subfolder and move the files up, or use the scaffolder's keep-existing-files option. Never delete or overwrite the docs or locale files. Set `base: './'` in `vite.config.ts`. Commit the lockfile.

## 2. Folder layout
```
src/
  main.tsx, App.tsx
  app/        Welcome.tsx, Hud.tsx, DialogueBox.tsx, PuzzleBar.tsx, ResolutionPanels.tsx,
              CompleteScreen.tsx, SettingsMenu.tsx, RotatePrompt.tsx, TouchControls.tsx, GameCanvas.tsx
  game/       createGame.ts, HubScene.ts, ForestScene.ts, Player.ts, Jugnu.ts, input.ts, draw.ts, map.ts
  game/puzzles/reflection.ts
  state/      store.ts, quest.ts, types.ts
  content/    locales/{en,hi,gu}.json, i18n.ts, dialogues.ts
  tests/      quest.test.ts, reflection.test.ts, rewards.test.ts, locales.test.ts
```

## 3. Who owns what
- **React (DOM):** every piece of text, all buttons, dialogue box, HUD, settings, resolution panels, completion screen, touch joystick and action buttons. Reason: Devanagari and Gujarati render through the browser's normal text path.
- **Phaser (canvas):** world, sprites, Jugnu glow, pond, stones, reflection, camera. No translated text in canvas.
- **Bridge:** Phaser reads and writes only through `store`. React never touches Phaser objects. `input.ts` holds one shared input object `{ moveX, moveY, interactPressed, lightPressed }` that keyboard handlers and React touch controls both write to and scenes read each frame. Reset it to zero on `pointercancel`, `blur`, and `visibilitychange`.
- **Lifecycle:** `GameCanvas.tsx` creates the game in an effect and destroys it in the cleanup. It must survive React StrictMode's double mount with exactly one game instance. Scenes remove their store subscriptions on shutdown.

## 4. State (single source of truth)
```ts
type Locale = 'en' | 'hi' | 'gu';
type Screen = 'welcome' | 'hub' | 'forest' | 'resolution' | 'complete';
type QuestState = 'ARRIVAL' | 'INVESTIGATE' | 'REFLECTION' | 'PLAN' | 'RESOLUTION' | 'COMPLETE';

interface GameState {
  locale: Locale;
  screen: Screen;
  quest: QuestState;
  talked: { rabbit: boolean; deer: boolean; monkey: boolean };
  puzzle: { open: boolean; lightUsed: boolean; selectedStone: number; solved: boolean; attempts: number };
  dialogue: { id: string; line: number } | null;   // id from dialogues.ts
  toastKey: string | null;                           // short feedback line, locale key
  rewards: { badge: boolean; collectible: boolean };
  hubIntroSeen: boolean;
}
```
Session-only. No localStorage, no Continue button (F14 deferred). `locale` changes never touch any other field.

### Quest transitions — pure function `advance(state, event): GameState` in `quest.ts`
| From | Event | Condition | To |
|---|---|---|---|
| ARRIVAL | `DIALOGUE_DONE rabbit1` | — | INVESTIGATE |
| INVESTIGATE | `DIALOGUE_DONE deer` / `monkey` | both `talked.deer` and `talked.monkey` true | REFLECTION |
| REFLECTION | `PUZZLE_SOLVED` | `puzzle.solved` | PLAN (after `pondDone` dialogue) |
| PLAN | `DIALOGUE_DONE well` | — | RESOLUTION, `screen = 'resolution'` |
| RESOLUTION | `PANELS_DONE` | — | COMPLETE, `screen = 'complete'`, grant rewards |
| any | `RESTART` | confirmed | fresh quest state; keep `locale`; keep earned rewards |

Any event that does not match its row is ignored and returns the same state (no out-of-order or repeated triggers). Reward grant is idempotent: granting twice leaves one badge and one collectible. Play Again resets the quest but not rewards.

Objective shown in HUD = `obj.<state>` (`obj.hub` on the hub screen, `obj.complete` at COMPLETE). Hint button shows `hint.<state>`; inside the puzzle it shows `hint.puzzle1`, then `hint.puzzle2` on the next press.

## 5. Dialogues (`dialogues.ts`)
Text keys are `dlg.<id>.<n>`. Speaker name key is `name.<speaker>`.

| id | speaker | lines | Trigger |
|---|---|---:|---|
| hubIntro | jugnu | 3 | first time the hub screen opens |
| arrival | jugnu | 2 | first time the forest opens |
| rabbit1 | rabbit | 4 | interact with Rabbit in ARRIVAL |
| deer | deer | 2 | interact with Deer in INVESTIGATE or later |
| monkey | monkey | 3 | interact with Monkey in INVESTIGATE or later |
| pondIntro | jugnu | 2 | first time the player enters the pond zone in REFLECTION |
| pondDone | rabbit | 3 | immediately after the puzzle is solved |
| well | rabbit | 2 | interact with Rabbit at the well in PLAN |

Dialogue box: speaker name, one line, Next button (also E, Enter, Space, tap). Player movement is paused while a dialogue or the puzzle is open. Rabbit stands at the gathering until PLAN, then at the well.

## 6. World
Logical game size 960×540, Phaser scale mode FIT, centred. CSS `touch-action: none` and no page scroll on the play area.

**Hub scene (960×540, no camera scroll):** player spawns at (200, 380); one glowing portal at (760, 300) labelled by a React caption `ui.portalForest`. Walking into the portal sets `screen = 'forest'`. No other portals drawn.

**Forest scene (world 1600×1000, camera follows player, clamped to world):**
| Landmark | Position | Interaction radius |
|---|---|---:|
| Arrival / spawn | (180, 820) | — |
| Gathering clearing, Rabbit | (700, 600) | 90 |
| Deer, by tall grass | (560, 480) | 90 |
| Monkey, by big tree | (860, 470) | 90 |
| Pond centre | (1200, 780), about 420×220 | zone 260 |
| Stepping stones, 5 in a row | x = 1040, 1120, 1200, 1280, 1360; y = 690 | — |
| Well + banyan, Rabbit in PLAN | (1380, 240) | 90 |

Trees and rocks: about 25 scattered obstacles, none within 120 px of a landmark or on the straight paths spawn → gathering → pond → well. Collision is flat: circles or rectangles against the player's feet; world edges are solid. Draw order by `y` (depth sorting) for the 2.5D look. Player speed about 220 px/s; normalise diagonal movement.

**Interaction:** when the player is within a landmark's radius, React shows the `ui.interact` button and the object shows a small marker. E key or tapping the button triggers it.

**Jugnu:** follows the player with smooth easing at about 60 px offset, on the side that faces the current objective's landmark, so its position doubles as a direction guide. Soft pulsing glow; stronger pulse inside the pond zone during REFLECTION. Light: L key or the `ui.light` button. Outside the pond zone it plays a short glow and shows `ui.nothingHere`.

## 7. Reflection puzzle (P0 core) — `game/puzzles/reflection.ts`
```ts
export const REFLECTION_CONFIG = { stones: 5, startStone: 0, markStone: 3 } as const;
export type ConfirmResult = 'NEED_LIGHT' | 'WRONG' | 'CORRECT';
export function confirmReflection(p: { lightUsed: boolean; selectedStone: number }, cfg = REFLECTION_CONFIG): ConfirmResult;
// NEED_LIGHT if !lightUsed; CORRECT if selectedStone === cfg.markStone; otherwise WRONG
```
Flow: in REFLECTION, interacting at the pond sets `puzzle.open = true`. The camera centres on the pond; the avatar stands on stone `selectedStone`; its reflection is drawn directly below in the water, flipped vertically, semi-transparent with a gentle ripple. React `PuzzleBar` shows `puzzle.instruction`, a Light button, a Confirm button, Hint and Close.
- Select a stone: tap the stone, or Left/Right keys. No drag needed.
- Light: sets `lightUsed = true`, shows the lotus mark in the water under stone `markStone`, toast `puzzle.lightRevealed`. The mark has a distinct shape (lotus) as well as colour.
- Confirm: `NEED_LIGHT` → `puzzle.needLight`; `WRONG` → `puzzle.wrong`, `attempts++`, stay open; `CORRECT` → `puzzle.correct`, `solved = true`, close, Jugnu celebrates, start `pondDone`.
- Close leaves the puzzle with progress kept (`lightUsed` stays true). Unlimited retries; nothing can soft-lock.

## 8. Screens (React)
| Screen | Contents |
|---|---|
| Welcome | wordmark, `ui.tagline`, `ui.adaptedLabel`, Start button, language switch. No name, age or login fields |
| HUD (hub, forest) | objective line, Hint, Light, Interact (when available), settings icon → language, Restart with `ui.restartConfirm` |
| Touch controls | virtual joystick bottom-left, action buttons bottom-right; shown on touch devices; min 48 px targets |
| Rotate prompt | full overlay with `ui.rotate` when a touch device is in portrait |
| Resolution | five panels `res.1`–`res.5`, Next button, one calm illustration (well, banyan, night sky). No image of the lion falling or of harm. No player input affects the outcome |
| Complete | `done.title`, badge + collectible with names, `ui.sourceLabel`, recap `recap.1`–`recap.5`, `reflect.prompt` + `reflect.note` (no input box), Return to Hub, Play Again |

Language switch: EN / हिन्दी / ગુજરાતી buttons, always reachable, switches in place.

## 9. i18n (`i18n.ts`)
`t(key, locale)` reads the flat JSON. English is the defensive fallback and logs a console warning. `locales.test.ts` fails if the three files do not have identical key sets or any value is empty. Hindi and Gujarati were drafted on 6 Dec 2026 and are **not yet reviewed by a fluent reader**; say so in the handoff.

## 10. Tests and commands
| Test file | Must prove |
|---|---|
| quest.test.ts | full happy path ARRIVAL → COMPLETE; out-of-order events ignored; RESTART keeps locale and rewards |
| reflection.test.ts | NEED_LIGHT, WRONG, CORRECT cases |
| rewards.test.ts | completing twice gives one badge and one collectible |
| locales.test.ts | same keys in en/hi/gu, no empty values |

Commands: `npm run dev`, `npm test`, `npx tsc --noEmit`, `npm run build`, `npm run preview -- --host 0.0.0.0`. Phone test: open `http://<laptop-LAN-IP>:<port>` on a real phone. After the build, open the browser Network tab and confirm no request leaves the local host.

## 11. Not today
No audio, save/resume, difficulty modes, journal screen, avatar choice, voices, extra portals, opening cinematic, deployment credentials, backend or analytics. Do not add buttons for them.
