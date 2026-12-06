# Jigyoo — Build Day execution plan
**Sunday 6 December 2026 | 3–9 PM IST | GIFT City, Gandhinagar**

## 1. Venue setup (do this first, ~5 minutes)
Official listing: https://luma.com/claude-2oo6 . No application code or game assets were prebuilt; these three files are planning only.
1. Create an empty project folder, run `git init`, and place the three files in its root with exactly these names: `PRD.md`, `CLAUDE.md`, `BUILD_PLAN.md` (remove any upload prefix from the filenames). Claude Code reads `CLAUDE.md` from the project root automatically.
2. Check `node -v` (current Vite needs Node 20.19+ or 22.12+; checked on npm 6 Dec 2026), `npm -v`, `git --version`, Claude Code signed in, charger connected.
3. Phone test path: phone and laptop on the same network. Venue Wi-Fi may block device-to-device traffic (not verified for this venue); if the phone cannot open the laptop's preview URL, connect the laptop to the phone's hotspot instead.
4. Fill in the EVENT FACTS block in the master prompt from what the organisers actually announced. Leave a line as "unknown" rather than guessing.
5. Do not commit keys. Demo name is provisional; domain/trademark not cleared.

## 2. Initial master prompt — paste into Claude Code at authorised start
```text
EVENT FACTS (confirmed by me at the venue; "unknown" means not announced):
- Build budget: 150 minutes from now
- Coding must stop / demos start at: ____ IST
- Demo length per team: ____ minutes
- Team: ____ people; parallel agents/subagents allowed: yes / no / unknown
- Pre-written PRD/plan files allowed: yes / no / unknown
- Deployment: local preview only / static host available (____)
Treat these as the organiser rules; do not ask me to re-confirm them.

Build Jigyoo for Claude Code Build Day. Read CLAUDE.md, TECH_SPEC.md, ASSETS.md, BUILD_PLAN.md and PRD.md in full, plus the three files in src/content/locales. TECH_SPEC.md is the build blueprint: follow it instead of designing your own architecture. The locale JSON files are the game text: use them as they are and do not rewrite them. Total build budget is 150 minutes from now and scope is P0 only. The approved scope and priority table are authoritative. This is an entertainment-first Indian cultural adventure, not an educational quiz app. Ship one complete Lion and Clever Rabbit quest with Jugnu and the Light of Discovery, in React + Phaser + TypeScript + Vite, using local assets and predefined content only. No backend, account, combat or runtime AI/external API.

First run `date` to get the real current time (IST) and inspect the repository; re-check `date` at every checkpoint, because the freeze and cutoff are wall-clock times. State a concise implementation plan with P0 first and identify only material blockers. Then start building immediately; do not wait for me to approve the plan. Use a small tested end-to-end game spine with simple original placeholders before optional polish. Keep shared state deterministic, support keyboard/touch, all three text locales, a non-graphic story resolution and reward. Integrate Jugnu illumination into the reflection puzzle. Follow CLAUDE.md boundaries and P0/P1/P2 fallbacks. Use routine implementation autonomy and avoid unnecessary questions. Test and commit at each checkpoint; parallelise only independent tasks if permitted. Finish a runnable local build early; deploy only with authorised access. Stop new features at minute 130 of the budget, or 20 minutes before the cutoff in EVENT FACTS, whichever is earlier. Report actual verified results, deferrals, known bugs and demo steps; never claim a feature or test is complete without evidence.
```

## 3. Timeline — 150-minute build (v1.2, supersedes the six-hour table)
Total build budget is 2.5 hours from T0 (the minute the master prompt is pasted). Scope is **P0 only**. P1/P2 are out of scope today unless every P0 test passes with time left. Minutes are targets, not guarantees.

| Minutes from T0 | Phase | Exit gate (commit at each) |
|---|---|---|
| 0–10 | Scaffold | Vite + React + TS + Phaser running; fonts, store, locale loader, Vitest wired; docs and `src/content/locales` untouched |
| 10–45 | Playable spine | Welcome → hub → portal → forest; keyboard + touch joystick movement; camera, bounds; Jugnu follows; interaction prompt |
| 45–85 | Complete quest | Dialogue, NPCs, quest state machine, pond puzzle with Light, guided well, resolution panels, reward + recap; one full play-through |
| 85–110 | P0 completion | Language switch in place on every screen, restart/replay, return to hub, rotate prompt; phone check |
| 110–130 | Build and QA | `npm run build`, typecheck, tests, preview on laptop and real phone; fix blocking bugs only |
| 130–150 | Freeze | No new features. Visual tidy-up, demo rehearsal from a fresh start, final commit/tag |

Behind-schedule rules, in this order: (1) at minute 45 with no moving player in the forest, replace the walkable hub with a React hub screen that has one portal button; (2) at minute 85 with the quest incomplete, cut INVESTIGATE to the rabbit dialogue only and keep the pond puzzle; (3) never cut the pond puzzle with Jugnu's Light, the three locales, or the non-graphic resolution. Disclose any unmet P0.

## 4. Roles (scale to team; no mandatory eight-agent overhead)
| Role | Owns | Coordination |
|---|---|---|
| Integrator/architect | Bootstrap, state, build, Git | Sets interfaces, merges, makes scope calls |
| Game developer | Phaser scenes, controls, puzzles, Jugnu | Uses stable state API |
| UI/content designer | React HUD, dialogues, locale JSON, journal | Uses agreed content keys and UI contracts |
| Asset/audio contributor | Original art, licensed sounds, asset manifest | No changes to engine without coordination |
| QA/security reviewer | Checklist, dependency review, regression | Reports actual evidence; no uncontrolled changes |

Roles may be combined. Localisation and story review can occur in parallel with gameplay only when permitted and contributors are available. Use file ownership, short branches or disjoint edits; integrate early. Never assume subagents, Git worktrees or subscriptions are available.

## 5. Fallback order
P0 must remain functional; P1/P2 are optional when time constrained. First remove advanced cinematics, future portal previews, advanced mascot animation, recorded voices and avatar options (P2). Next defer P1 interactive opening, full audio, difficulty variations and persistence if necessary; then defer standalone journal (keep short source recap and optional reflection); finally simplify investigation and well deduction to guided steps while retaining the full story and reflection puzzle. Original placeholders may replace detailed art; maintain a coherent palette. No fake buttons or unfinished routes. If a feature is unstable, disable optional feature cleanly and retest. No new features after freeze.

## 6. Acceptance checklist (record PASS/FAIL/NOT RUN + evidence)
| ID | Test | Priority |
|---|---|---|
| T01 | Fresh guest opens, no required signup, reaches hub/forest; return works | P0 |
| T02 | Desktop WASD/arrows, interaction and light keys work; camera follows and bounds prevent escape | P0 |
| T03 | Actual touch phone joystick/tap/interaction; no stuck input after pointer cancel; resize/orientation usable | P0 |
| T04 | Jugnu follows, clue reveals only under valid conditions, hints optional; discovery persists in session | P0 |
| T05 | Reflection puzzle wrong attempt retries, correct solution advances, no soft lock; non-drag path | P0 |
| T06 | Whole quest can be completed independently; scripted non-graphic story resolution, no combat | P0 |
| T07 | Wisdom badge/collectible granted once; replay/reset behaves consistently; source-labelled recap available | P0 |
| T08 | Every required screen/dialogue/puzzle in English/Hindi/Gujarati; switch mid-quest retains state; script renders | P0 |
| T09 | New game/restart/replay clean; no stale event listeners or duplicate rewards; no blocking console error | P0 |
| T10 | Production build/typecheck pass; local preview runs; no external runtime API/CDN/network TTS/analytics requests | P0 |
| T11 | All three interactive challenges work across modes shipped | P1 |
| T12 | Journal shows collected items, source retelling and optional unscored reflection | P1 |
| T13 | Save/resume after refresh; corrupt or unavailable storage handled; no personal data transmitted | P1 |
| T14 | All difficulty modes work; mid-quest switch does not invalidate progress | P1 |
| T15 | Sound after user gesture; controls and silence fallback work; intro skips cleanly | P1 |
| T16 | Avatar/nickname options, preview portals and voice fallback work if shipped | P2 |
| T17 | Core art original; supporting assets provenance recorded; no secrets or unknown code; audit triaged | P0 |

Suggested commands (adapt to actual scripts): `npm ci`, `npm run build`, `npx tsc --noEmit` (or configured typecheck), `npm test` (Vitest suggested for the pure tests), `npm run preview -- --host 0.0.0.0` on trusted local network; open `http://<laptop-LAN-IP>:<port>` on the phone for T03. Include pure unit tests for quest transitions, reflection validation, reward idempotency and locale-key completeness. Browser smoke tests and an actual touch device are separate from unit tests; emulation alone is not a real-device pass. Keep a local `dist` and lockfile/working repo; use localhost preview rather than double-clicking file://. No guarantee of offline reload unless specifically tested with local serving.

### Quality assessment
Use the PRD's 100-point weighting. Score each category on evidence (0–5 rating multiplied by weight/5); note observations. Target 90, minimum 80 plus every P0 gate. First-time independent test if possible; observe start, navigation, discovery, puzzle, completion, desire to replay. No leading questions or identifying recordings; if child tester unavailable, use consenting volunteer and disclose limitation. A technical pass does not prove enjoyment or learning.

## 7. Demonstration (assumed 5 minutes; adapt to actual time)
| Time | What to show |
|---|---|
| 0:00–0:30 | “Rather than asking children to leave their digital world, what if we brought our stories into theirs?” |
| 0:30–1:00 | Jigyoo and Jugnu; hub and forest portal |
| 1:00–3:00 | Walk, meet rabbit, reveal clue using Jugnu, solve reflection; switch language; show reward/recap or journal |
| 3:00–4:00 | Actual Claude Code contribution, modular scenes, local content, responsive controls, no runtime AI dependency; only implemented claims |
| 4:00–4:30 | Future realms as roadmap, clearly distinguished from current playable scope |
| 4:30–5:00 | “Jigyoo — where curiosity lights the way.” |

Rehearse from fresh start; if long quest, use a previously played checkpoint if available, openly identify it as a demo checkpoint. No fabricated completion. If deployment fails, use locally served verified build; if permitted keep a short actual screen recording as secondary backup, not a substitute for claiming live gameplay. For two-minute allocation, show Jugnu light/puzzle/reward and one language change, then one sentence vision.

## 8. End-of-day handoff
Record implemented vs deferred features, repo/commit, commands, actual deployment URL or local preview, test evidence, score and untested criteria, known bugs, source/asset licence notes, next steps. Do not announce domain clearance, event ranking, security certification, child testing, full offline support or production readiness without evidence. No additional features or documentation for their own sake.
