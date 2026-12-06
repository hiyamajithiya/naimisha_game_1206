# JIGYOO — Product Requirements Document
**Version 1.1 | 6 December 2026 (v1.0: 4 December) | Build Day: 6 December 2026, 3–9 PM IST**

v1.1 changes: reflection puzzle given one concrete default design (section 3, puzzle 2); no change to scope, priorities or the 28 decisions.

> Where curiosity lights the way.

## 1. Purpose and scope
Jigyoo (formerly Roots & Realms) is a family-oriented Indian cultural adventure universe. Entertainment comes first; learning emerges through play. The Build Day deliverable is one polished, short, complete adventure, not a commercial launch or a multi-world platform. Audience: all ages, with a nine-year-old as the intended first usability tester. The name and tagline are working brand choices; trademark/domain clearance is pending.

**Deliverable:** a static browser game on desktop and mobile landscape: welcome → guest entry → Jigyoo Hub → Panchatantra portal → forest → The Lion and the Clever Rabbit → reward → journal → return to hub. Aim for 10–15 minutes of play, not a mandatory duration. All runtime content is predefined. No weapons, player combat, time pressure, paid rewards, ads, streak penalties or runtime AI APIs.

## 2. Approved target experience and fallback priorities
P0 is the minimum viable complete demonstration; P1 is the intended richer vertical slice; P2 only after P0/P1 work. The latest approved fallback hierarchy (D25) governs earlier uses of “essential”. Deferral is not cancellation of a decision.

| ID | Feature | Priority | Acceptance / implementation boundary |
|---|---|---|---|
| F01 | Brand, welcome, guest entry | P0 | Start immediately; no login; language/settings accessible |
| F02 | Hub and working forest portal | P0 | Enter forest; return to hub after quest |
| F03 | Small explorable forest | P0 | Walkable bounds, clear paths, visible landmarks |
| F04 | Desktop/mobile controls | P0 | WASD/arrows; touch joystick; tap/click interaction; follow camera and collision |
| F05 | Jugnu | P0 | Original stylised firefly, follows player; guidance, glow near clues, optional hints |
| F06 | Complete story quest | P0 | Beginning, rabbit's plan, non-graphic ending and clear completion |
| F07 | Light of Discovery + one puzzle | P0 | Player deliberately illuminates clue, solves interactive reflection puzzle; retry works |
| F08 | Reward | P0 | Wisdom Badge plus simple collectible; no duplicate reward on replay |
| F09 | Responsive gameplay | P0 | Works on laptop and touch phone; portrait has usable UI or clear rotate prompt |
| F10 | EN/HI/GU text | P0 | All shipped essential screens, story and puzzle instructions translated; switch in place |
| F11 | Two additional interactive challenges | P1 | Investigation and correct-well deduction (simplified story steps at P0) |
| F12 | Discovery Journal | P1 | Read illustrated source-based retelling and discoveries; unscored reflection question |
| F13 | Music/SFX | P1 | Forest ambience, cues, separate volume/mute controls |
| F14 | Local persistence | P1 | Save/resume, safe restart, settings; no account |
| F15 | Three difficulty modes | P1 | Configurable parameters/hints; change mid-quest safely |
| F16 | Interactive opening | P1 | Jugnu awakening, hub, glowing portal; 30–45 sec target, skip available |
| F17 | Avatar choices | P2 | Three predefined avatars, optional local nickname; default avatar P0 |
| F18 | Recorded voices/device TTS | P2 | Local clips where available; fallback text; never block play |
| F19 | Advanced Jugnu animations | P2 | Extra expressions, effects |
| F20 | Future portal previews | P2 | Clearly marked unavailable; no false playable routes |
| F21 | Cinematic effects | P2 | Lightweight, skippable, no separate movie pipeline |

Even if F12 is deferred, show a short source-attributed story recap and an optional reflection prompt on the P0 completion screen. If F11 is deferred, all essential narrative beats still occur through dialogue and a guided path. If F15 is deferred, use Adventurer defaults. If F14 is deferred, session-only progress is acceptable and do not show a misleading Continue button. These are implementation reconciliations, not new product decisions.

## 3. Gameplay design
### Flow and controls
- Guest starts using a default avatar; optional local nickname/avatar choice only if F17 ships. No real name, age, email or phone fields. Settings: language, difficulty (if enabled), audio (if enabled), restart with confirmation.
- Opening: a warm golden light appears under a tree; Jugnu introduces itself; the player follows it to the hub and enters the highlighted forest portal. Skip goes to hub. At P0, welcome → hub directly with a short Jugnu prompt.
- A small, bounded isometric-looking forest has an arrival clearing, animal gathering, pond and branching path to wells. Use visual depth sorting and flat logical collisions; true isometric physics is not required. Camera tracks the avatar. Objects have a proximity interaction indicator; keyboard E and tap/click are suggested implementation defaults. No full click-to-walk required.
- Jugnu is a magical stylised firefly: expressive eyes, golden glow, distinctive silhouette, subtle Indian motifs. It follows at a stable offset, never blocks controls, gives hints on request, glows near relevant discoveries, celebrates success. No AI chat.
- Signature mechanic: **The Light of Discovery**. Near an eligible object, the player activates Jugnu using a visible button or suggested keyboard L. The illumination reveals a clue, not the entire puzzle solution. Reveal is permanent for the quest; optional hints are free. No stamina or currency.

### Story: The Lion and the Clever Rabbit
Adapted gameplay must be labelled “Playful adventure inspired by the Panchatantra.” The journal/recap must be labelled “Traditional story — retold from Arthur W. Ryder's 1925 translation, Book I, Numskull and the Rabbit.” Do not imply Jugnu, player, clues or environmental puzzles appear in the original. Reference: https://www.swaveda.com/texts/panchatantra/107/ ; corroboration: https://pustakalaya-org.github.io/tales-folklore/panchatantra-ryder/index.html .

Canonical narrative beats (original wording not copied): A predatory lion frightens the forest. The animals agree to send one animal daily to stop indiscriminate hunting. When the rabbit's turn comes, he arrives late, tells the lion about a supposed rival, and leads him to a well. The lion mistakes his reflection for the rival, leaps into the well and dies. The rabbit returns to the relieved animals. Preserve these beats, present death off-screen and without graphic imagery; no player action pushes or attacks the lion. The game adds exploration around the rabbit's plan. No suggestion to imitate the events in real life.

| State | Player action | Completion condition |
|---|---|---|
| ARRIVAL | Meet Jugnu and reach gathering | Interaction with rabbit or gathering NPC |
| INVESTIGATE | Speak to deer/monkey/rabbit, reveal track or clue using Jugnu | P1: collect required distinct clues; P0: guided conversation establishes problem |
| REFLECTION | Enter pond area, illuminate a clue, interact with water puzzle | Correct visual relationship demonstrated; feedback and unlimited retries |
| PLAN | Find correct stone well using clues; speak to rabbit | P1: identify well by matching clues; P0: guided route to well |
| RESOLUTION | Observe rabbit leading lion to well in short non-graphic scene | Narrative completes; no combat or input to harm lion |
| COMPLETE | Celebrate, receive badge and collectible; optional reflection | Reward granted once; journal/recap shown; return to hub enabled |

### Puzzle specifications (implementation proposal)
1. Mystery of the Forest: three NPCs give pieces of the situation, one clue is revealed using Jugnu. Little Explorer needs fewer clues; Adventurer uses all three; Master Explorer uses all clues to identify the correct interpretation. No forced quiz on moral values.
2. Secret of Reflections (P0) — concrete default (v1.1 implementation proposal, replaces the looser v1.0 wording). Idea the player discovers: "the reflection in the water follows me — it is me", which is what the lion fails to understand later.
   - Scene: a row of 5 stepping stones along the pond edge; the avatar's reflection is drawn in the water directly below the avatar, flipped vertically (a pond reflects top-to-bottom; it does not swap left and right).
   - Light: the player activates Jugnu at the pond. The illumination reveals a glowing mark in the water under one stone. Without the light the mark is not visible and Confirm gives a hint to use Jugnu.
   - Action: the player selects a stone by tapping it or with left/right keys (this is the non-drag path; drag is optional). The avatar moves there and the reflection moves with it. Confirm with a visible button or E.
   - Rule (pure function): solved when `selectedStone === markStone` and the light has been used. The mark stone comes from puzzle config, not from runtime randomness, so tests are deterministic.
   - Wrong confirm: friendly feedback, optional Jugnu hint, unlimited retries, no penalty. Correct: Jugnu celebrates, short line linking reflection to "it is you", state advances.
   - Modes if F15 ships: Little Explorer highlights the target stone after the light; Adventurer (default) shows only the mark; Master Explorer adds one more condition in the same interaction (avatar must also face the water).
   - Mark and stones must differ by shape/label as well as colour.
3. Clever Plan: compare two or three well landmarks using clue combinations (e.g. round stone rim and banyan tree). Selecting the wrong well yields a hint, not a penalty. Correct selection triggers rabbit-led scripted resolution. Visual clues plus translated labels; no puzzle relies on colour alone.

### Completion
Wisdom Badge, “Well of Wisdom” collectible (suggested name), celebration, short traditional retelling, optional unscored prompt: “The rabbit was smaller than the lion. What made him powerful?” Journal at P1 contains story illustrations, clue discoveries, source attribution, and earned items. No grade for reflection, no free-text collection required. Return to hub or replay; completed rewards stay earned until explicit reset.

## 4. Interface, artwork and sound
- Visual direction: 2D/2.5D isometric style with original Indian-inspired art; forest can draw inspiration from Gond visual motifs without claiming to be authentic traditional artwork. Story panels can be illustrated 2D. Full 3D deferred. Brand working palette: deep forest #183B32, gold #F5CF72, cream #FFF3D6, contrasting dark text; palette is a proposed implementation choice, not final brand identity. Use legible Unicode fonts that cover Latin, Devanagari and Gujarati, bundled with licence when possible. Ensure contrast, large touch targets, no colour-only instructions, reduced-motion option where feasible.
- Asset minimum: logo/wordmark, Jugnu, player, rabbit, lion, deer/monkey, tree/rock/ground/pond/well, hub portal, icons, badge and collectible. Target consistent silhouettes, sizes, shadows and perspective. Use original SVG/vector or generated raster art as permitted; spritesheets optional; simple flip/tweens acceptable. Never use a modern book/TV/game character or copyrighted artwork from references. Record source, author, licence, local file and modifications for every third-party asset. If approval/licence uncertain, use original procedural substitutes or omit. Audio: bundled licensed/original music, forest ambience, discovery cues; no autoplay before user gesture; text always sufficient. Device speech synthesis optional and only when local/offline voice is available; no external TTS calls. If unavailable use text.
- UI: clear quest objective, hint and light buttons, pause/settings, language control; no clutter or modal traps. On mobile prevent unintended page scroll in play area, support pointer cancellation, orientation changes and touch/keyboard parity. Provide restart confirmation and no forced timers. Aim for reduced motion and readable interfaces rather than claim full accessibility compliance.

## 5. Technical design
**Approved stack:** React + Phaser + TypeScript + Vite. Install compatible stable versions at event, pin lockfile, avoid unnecessary packages. Static host (provider TBD); no backend, database, authentication, analytics, ads, AI runtime or external API. All production fonts, sprites, JSON and audio served as local build assets; no CDN dependencies. Browser cache alone does not guarantee offline refresh; local preview backup is required; service worker/PWA is not a Build Day requirement.

Recommended minimal layout (adjust if useful without changing requirements):
```
src/
  app/              # React shell, settings, journal, reward screens
  game/             # Phaser lifecycle, Hub/Forest scenes, movement, collisions, Jugnu
  game/puzzles/     # reusable interactions (start with reflection)
  content/          # quest data, source-based retelling, locale JSON en/hi/gu
  state/            # quest state, settings, save adapter
  assets/           # locally bundled assets
  tests/            # pure state/puzzle/translation tests
```
React manages menus/HUD/dialogue; Phaser owns world rendering and input. Use a small typed bridge/event bus and one authoritative state store; unsubscribe on scene shutdown and dispose the game on unmount. Do not duplicate state across frameworks or introduce large engine abstractions. Use explicit finite quest states; prevent out-of-order/repeated triggers, support optional branches and safe scene transitions. Store IDs rather than translated strings. Set locale reactively; missing required locale keys fail content validation; English fallback may be used defensively but is not a pass for P0. Use JSON-driven dialogues and deterministic puzzle configurations; no AI generated responses at runtime.

If persistence ships: versioned localStorage schema with settings, quest/checkpoint, collected clue IDs, earned rewards, optional avatar/nickname. Namespace `jigyoo.v1`. Validate loaded values, gracefully handle corruption/storage denial, restore checkpoint, not exact physical position. Store no secrets/PII; nickname optional, device-local only, and discourage real names. Difficulty switching changes only unresolved challenges; completed tasks/rewards persist. Language switching never resets state. Guest saves are device/browser-specific and can be erased by browser settings. No cross-device sync. No outbound requests except loading game files from host; verify network during demo.

## 6. Internal quality gates
Target 90/100, minimum 80/100 (internal only, not event judging rules). All P0 items must pass regardless of score.
| Criterion | Points |
|---|---:|
| Enjoyment and complete gameplay | 25 |
| Visual identity and immersion | 15 |
| Technical stability | 15 |
| Originality/Jugnu mechanics | 15 |
| Cultural fidelity | 10 |
| Usability across age groups | 10 |
| Presentation | 10 |

See BUILD_PLAN.md for acceptance checklist. Score observed evidence, not intended features; mark untested criteria as unverified. First independent usability tester: user's daughter if available, with parental permission and no collection of personal data. If unavailable use a first-time volunteer and schedule age-specific testing after the event; do not claim child testing occurred. No requirement to finish within a fixed time or prove educational outcomes.

## 7. Explicitly deferred
All additional playable realms (Ramayan, Mahabharata, festivals, folk tales, regional culture/history/science), detailed home/museum/library, full character customisation, simulation, multiuser play, cloud accounts, commerce, parent dashboard, deep progression, voice conversation, full 3D and monetisation. Future content-specific authenticity rule: faithful source-based versions for epics/history, separately labelled creative adaptations for appropriate tales; no weapon/combat design in this Build Day version. Full Indian-language expansion later. Keep modular content boundaries but do not implement speculative systems.

## 8. Decision register — all 28 approved decisions
| # | Approved decision | Build Day application |
|---|---|---|
| 01 | Cultural universe; entertainment-first | One adventure conveys larger vision |
| 02 | All ages incl. adults (E) | Guest accessibility; modes when feasible |
| 03 | Invented brand (D) | Original name |
| 04 | Jigyoo | Working brand, clearance pending |
| 05 | Avatar + mascot + story character play (D) | Default avatar + Jugnu; rabbit leads story, role switching deferred |
| 06 | Central hub and portals (D) | Hub plus one functioning portal |
| 07 | Hybrid gameplay (E) | Exploration, story and puzzles; simulation later |
| 08 | Content-specific story authenticity (D) | Separate adventure and traditional retelling |
| 09 | Integrated healthy progression (E) | Badge/collectible, journal if feasible; larger systems deferred |
| 10 | Hybrid visual style (E); focus Build Day only | Isometric-looking 2D with Indian-inspired art |
| 11 | Lion and Clever Rabbit (B) | Single complete quest |
| 12 | Simplified hybrid movement | Keyboard, joystick, click/tap interactions |
| 13 | Jugnu firefly mascot | Original magical companion |
| 14 | Companion + guide + magic (D) | Follow, clues, hints and celebration |
| 15 | Interactive opening + hub (C+D) | Target opening, fallback direct hub |
| 16 | Polished vertical slice (C) | One complete playable demo |
| 17 | Three integrated challenges (D) | Reflection P0, remaining two P1 |
| 18 | Hybrid voice and language (D) | Three text locales P0; audio/voice staged |
| 19 | Phaser + React + TS (E) | Vite, static web, local assets/state |
| 20 | Hybrid asset approach (E) | Original core art; procedural FX; licensed support |
| 21 | Configurable difficulty (D) | Three modes P1; shared puzzles |
| 22 | Interactive conclusion and story (D) | Reward P0; journal P1; recap fallback |
| 23 | Guest plus optional personalisation (D) | No registration; optional local profile P2 |
| 24 | Phased build with specialised roles (D) | Checkpoints and gated execution |
| 25 | Strict P0/P1/P2 (D) | Latest priority hierarchy governs |
| 26 | Light of Discovery (E) | Integrate in P0 reflection puzzle |
| 27 | Balanced scorecard (D) | 90 target, 80 minimum plus P0 gate |
| 28 | Emotional opening + live demo + tech + vision (D) | Five-minute outline, subject to event allocation |

## 9. Reconciliations, assumptions and open checks
- All ages is the product audience, not a claim that one prototype satisfies all ages; configurable modes are P1. No separate age-specific adventures now.
- Three puzzles, full opening, journal, persistence and voice are target features; latest priority hierarchy permits fallback. The P0 recap preserves cultural context even without journal.
- The traditional tale includes the lion's death; non-graphic scripted depiction preserves story integrity without making the player harm an animal.
- “No personal data” means none required or sent by the game. Optional nickname is local only. Hosting infrastructure may log requests; review before public release. No production privacy-compliance claim.
- No runtime AI means development-time Claude Code and permitted asset tools can be used; production TTS only if offline-capable; text fallback universal.
- Event public listing permits own ideas, small teams and requests Claude Code setup ahead of time; it does not establish rules for prewritten code, pre-generated assets, documentation or parallel agents, nor demo duration. Confirm with organiser; do not prebuild without permission. Event agenda and actual team size may reduce build time.
- Pending: brand/trademark/domain clearance; final art; verified translations by a fluent reviewer; asset licence checks; actual performance and usability tests; deployment provider and credentials. None is claimed complete.

**Basis:** uploaded `Claude_Build_Day_6_Dec_Summary-0f970c7c.pdf` (one page), 28 decisions in the brainstorming conversation, event listing https://luma.com/claude-2oo6 (checked 4 Dec 2026), story sources above. Detailed implementation defaults and priority reconciliations are proposals under the approved scope; no game code or assets have been built by this package.
