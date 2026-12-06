# Jigyoo — Art specification (original, code-drawn)
**v1.0 | 6 December 2026.** All art today is original and drawn in code (Phaser graphics or inline SVG). No downloaded images, no image generators, no third-party sprites. This removes all licence risk and loading work. The only third-party assets are the three Noto font packages; record their licence from the npm package in the handoff.

## Palette
| Use | Colour |
|---|---|
| Deep forest (background, UI panels) | #183B32 |
| Gold (Jugnu, highlights, buttons) | #F5CF72 |
| Cream (text panels, light text) | #FFF3D6 |
| Grass | #2F6B4F, lighter patches #3F8A62 |
| Path / earth | #C9A46B |
| Water | #2E7C8C, reflection tint #7FC4CF |
| Stone | #8D8F8A, rim highlight #B9BBB5 |
| Dark text on cream | #1E2A26 |

Never rely on colour alone: every interactive object also has a distinct shape or marker.

## Style rules
Flat shapes, rounded forms, soft oval shadow under every character and tree, thin darker outline. Small dot-and-dash patterns on trees and animals as decoration (inspired by Gond motifs; do not describe it as authentic Gond art). Characters face left or right by flipping. Animation by tweens only: idle bob, walk bounce, glow pulse.

## Asset list
| Asset | Approx. size (px) | How to draw |
|---|---|---|
| Wordmark "Jigyoo" | — | HTML text in gold with a small glowing dot; no image |
| Jugnu | 36×36 | gold oval body, two round translucent wings, two large dark eyes with white highlights, radial glow circle behind; glow scales and fades in a loop |
| Player (default avatar) | 40×64 | rounded body in a warm kurta colour (#D9713C), round head, simple hair, small satchel; gender-neutral |
| Rabbit | 36×48 | cream body, long upright ears, small pink inner ear |
| Deer | 56×60 | tan body, thin legs, small antlers, white spots |
| Monkey | 44×52 | brown body, lighter face oval, curled tail |
| Tree | 90×130 | trunk rectangle plus two or three overlapping leaf circles with dot pattern |
| Banyan | 220×200 | wide canopy with hanging root lines |
| Rock | 50×36 | grey rounded polygon |
| Pond | 420×220 | water ellipse with lighter inner ellipse and two ripple arcs |
| Stepping stone | 56×30 | grey ellipse with rim highlight; selected stone gets a gold ring and a small arrow marker |
| Reflection | same as player | player shape flipped vertically, about 45% opacity, slight wobble |
| Lotus mark | 40×28 | five-petal lotus outline in gold, visible only after Light |
| Well | 100×90 | round stone rim in two greys, dark centre, small roof posts optional |
| Hub portal | 120×170 | arch of gold with a slowly rotating inner glow in forest green |
| Wisdom Badge | 96×96 SVG | gold circle, lotus centre, ribbon |
| Well of Wisdom collectible | 96×96 SVG | small well icon with a star reflection |
| Interaction marker | 18×18 | bouncing gold diamond above the object |
| Resolution illustration | full panel SVG | night sky, banyan silhouette, stone well, moon reflected as a circle; no lion in distress |

The lion appears only as text in dialogue and panels today. If time allows after P0, a standing lion silhouette may be added to the resolution illustration, calm and upright.

## UI look
Cream rounded panels with deep-forest text for dialogue and puzzle bars; gold primary buttons with dark text; minimum 16 px body text, 20 px for dialogue; buttons at least 48 px tall on touch devices.

## 3D forest models (opt-in `?3d` mode, branch `3d-forest`)
Third-party models, all by Quaternius, licence CC0 1.0 (public domain), GLB, stored in `public/models/`, unmodified. Downloaded 6 Dec 2026 from Poly Pizza; each model page names Quaternius as creator and CC0 1.0 as the licence. Full URLs are in `public/models/LICENCE.txt`. The official Quaternius pack download (Google Drive) returned "Quota exceeded" that day, so per-model copies were used.

| File | Used for | Model page | Pack |
|---|---|---|---|
| `deer.glb` | Deer (rigged, Idle) | https://poly.pizza/m/T6Cs7tmMHJ | Ultimate Animated Animal Pack (pack page states CC0) |
| `horse.glb` | Pony and unicorn companions (rigged, Idle/Walk) | https://poly.pizza/m/bEdE4rmZy9 | Ultimate Animated Animal Pack |
| `bunny.glb` | Rabbit (rigged, Idle/Run) | https://poly.pizza/m/irZjWFARyl | pack name not confirmed |
| `tree2.glb` | Forest trees | https://poly.pizza/m/2paAm1ja4w | pack name not confirmed |
| `rock.glb` | Rocks, lion's den | https://poly.pizza/m/RtLRqYjfMs | pack name not confirmed |
| `well.glb` | The well | https://poly.pizza/m/QlqncKYxXb | pack name not confirmed |

Original low-poly geometry built in code (`src/game3d/models.tsx`, `src/game3d/Forest3D.tsx`), no external source: child avatar (boy/girl), Jugnu, monkey, lion, elephant, unicorn horn, banyan, pond, stepping stones, lotus mark, clay lamps, marker.
