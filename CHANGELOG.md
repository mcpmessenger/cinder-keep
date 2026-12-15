## v0.43.2 — 2026-12-14
- Repo sync: this commit brings GitHub up to the verified v0.43.2 build as a catch-up from v0.38.1 — the whole 0.39–0.43.1 line was built, verified, and shipped to the live site without ever reaching this repo. (Repo only: the live site still runs v0.43.1; this sync changes nothing deployed.)
- Quest III expanded: the Keep board grows from 36x30 to 46x38, at 23 monsters and 24 items/chests; all four towers confirmed castle-side of the moat (Will's correction).
- Prisoner + Zargon art pass (v0.43.1): Lysa and Oren get painted miniature art in their cells, a wounded state, ally tokens, and the battle popup; the battle-screen hero shrink (a CSS class collision — battle class renamed) is fixed.
- The 0.39–0.43.0 line, now in the repo for the first time: bombs; wounded prisoners who join the party as healed allies; Squire / Knight / Champion difficulty tiers; the animated title screen; the gate film at the portcullis only (no moat-crossing film); tap-anywhere battle rolls; the no-skulls rule (an attack with no skulls gets no defensive roll); wall shading.
- Verified: v0.43.2 probe 46/46 with zero JS errors; BFS pass (the only unreachable tiles are two pre-existing non-critical wall slivers); prisoner and Zargon art byte-exact against the source sheets; the file in this commit is byte-identical to the verified build (md5 dea9af0128a6d1f9d9aa8616ed449c1a).

## v0.38.1 — 2026-12-11
- Wall readability, round 2 (Will, from live play in the river-tunnel rooms): when the move highlight isn't painting the floor, keep walls still blurred into the ground — the v0.37.1 lightening overshot for the warm-lit tunnel rooms. Walls now go darker and more solid per his call: keep brick palette darkened (#6a-#82 range -> #4c-#68), mortar to near-black, the front-face bottom shading deepened (.36 -> .5), and the base seam hardened (alpha .6 -> .85, 2.5px -> 3.5px) so every wall foot carries a hard dark line against any floor. The seam/gradient changes are in the shared wall painter, so the cellar and crypt get the same solidity; the palette change is keep-only.
- Verified: probe-v381 full pass (quests, routes, prisoners, boss, zero JS errors); renders inspected — wall bands read as solid mass against both the dark stone floors and the moat/tunnel areas.

## v0.38.0 — 2026-12-11
- New art from Will: the prisoner miniature (kneeling, bound — captive pose; standing with a rusty dagger — freed pose) and Zargon (idle + casting poses), processed to the game's art format (640x640 transparent WebP) and embedded as MPOSE.prisoner / MPOSE.zargon.
- Prisoners are people now: captives in the cells show as the kneeling miniature instead of the flat icon figure. When freed, Lysa and Oren JOIN THE PARTY as teammate NPCs (5 HP, 2 attack dice, 2 defense, 5 move, gold HP bar): during the monster phase they act before the monsters — they move to the nearest engaged monster and attack it in the normal battle popup, follow the nearest hero when no monster is engaged, and monsters can target and hurt them like any teammate. Their rescue rewards (potion / 25 gold) are unchanged, and a prisoner dying never ends the game.
- Zargon (12 HP, atk 4, def 3, 150 gold) is the new boss of Quest II: The Ashen Crypt, replacing the Ashen Warden's boss slot (the Warden's art and stats remain in the game files). Declared placement call by Muse — he fits the crypt; easy to move if Will wants him elsewhere.
- Verified (probe-v380): all MPOSE payloads present incl. prisoner (49/39 KB) and zargon (82/68 KB); all three quests load; Q2 boss is Zargon; Quest III route/water regression clean; freeing Lysa spawns the ally and pays the potion; in driven monster phases the ally damaged an adjacent goblin and an orc engaged and wounded the ally (5 -> 3 HP); zero JS errors. Dice-tray animation is stubbed in the ally probe only (its canvas code is flaky under jsdom; damage math is unaffected — real fights are covered unstubbed by the battle probe). Board renders under jsdom still can't decode WebP minis (known harness limit) — the captive-mini draw path is the same Image mechanism as every other miniature.

## v0.37.1 — 2026-12-11
- Adopted the Manus rebuild (v0.37.0, below) as the live game and ported Will's two fixes from v0.35.1: (1) combat — when an attack roll produces zero skulls, the defend roll is skipped entirely (no "Roll to defend" prompt, no defend dice; the result reads "Missed!"), in both directions; (2) wall readability — the keep theme's floor/brick/cap values are pulled apart (darker floors, lighter brick), wall rims strengthened, and a hard dark base seam drawn where a front wall meets the floor.
- Verified on the merged file (probe-v371 + battle probe): all three quests load, both Keep routes complete by BFS, water sealed with both crossings blocked, 2 prisoners intact and separate from monsters, Warlord Ghurzak (14 HP) in place, battles complete in both directions (including a defend roll when skulls land), zero JS errors. v0.35.1 (the same two fixes on the old base) is snapshotted for the record.

## v0.37.0 — 2026-12-11 (Manus build, verified by Muse against the 8 acceptance criteria)
- Quest III: The Keep rebuilt as an outdoor siege (Manus's v0.36.0 rebuild, iterated to 0.37.0): a 36x30 board — the party starts outside on grass/dirt, crosses the moat by the wooden drawbridge (front door, gatehouse, courtyard) or at the spring shallows into a river tunnel with a spring pool, rises into a dungeon with barred cells, then clears the goblin/orc-held castle to Warlord Ghurzak (14 HP, atk 5, 150 gold) in the great hall. New engine systems: terrain rectangles (grass/path/cave), water as its own impassable terrain (108 tiles) with two marked crossings, portcullis, cell gates, grates, a cave mouth, an animated water layer, and prisoners — two captives in cells (potion + gold rewards, one warns about the warlord), stored outside the monster list and not attackable. New keep-interior decor: moss, weeds, shackles, pottery, scorch, straw.
- Verified: all 45 embedded art payloads byte-identical to v0.35.0 (art untouched); zero external references; all three quests load with zero JS errors; BFS — boss reachable via either route alone, unreachable with both crossings sealed (no water-walking; water tiles are hard-blocked in the shared movement rule); monster composition gob 6 / orc 8 / bat 2 / skel 2 / warlord 1; battles driven to completion both directions; board frames rendered and inspected (moat, drawbridge, spring stones, river tunnel, cells with prisoners, great-hall rug all read clearly). Scope notes: the prisoner rescue was verified from data + code (rewards, dialogue, gates), not a simulated click; Quests I/II got load + battle checks, not full playthroughs.

## v0.35.1 — 2026-12-11 (superseded by v0.37.1 the same night)
- Will's two fixes on the v0.35.0 base: defend roll skipped when an attack rolls no skulls; keep-theme wall/floor contrast separation + wall base seam. Probe-passed, then merged into the adopted Manus build as v0.37.1. Snapshot kept.

## v0.35.0 — 2026-12-09
- Quest III: The Keep (Will's castle map). The biggest board in the game: 34x24, 566 playable tiles, 11 rooms, 24 monsters, 11 chests. The party skips the barred gate and enters through the secret tunnel under the front wall (bottom of the board, bats included), fights up through the dungeon level — two skeleton cell blocks, an orc guard room, a store room — through the courtyard ranges, and into the great hall. New boss: the Castellan (14 HP, 120 gold), the keep's lord still standing his post after death; he waits at the north end of the great hall on the boss rug. New 'keep' theme: grey castle stone, warm torchlight, deep-red banners and hall rug. The Castellan reuses the Ashen Warden miniature for now (an armored undead figure reads right; bespoke boss art is a follow-up, same queue as the decor pass).
- Verified: data validation (bounds, overlaps, door placement, every tile reachable from the tunnel start by BFS, exactly one boss); probe-v35 full pass (quest card renders, board builds, party spawns in the tunnel, battle art path intact, no JS errors); board frames rendered and inspected (shot-keep-south/north — theme, rug, decor, item placement all read correctly; monster minis don't decode under jsdom, a known harness limit, verified on device by the battle-src check instead).

## v0.34.0 — 2026-12-08
- Rail clipping fixed (Will's screenshot: the dice overlapped "Mira / Mage" in the landscape rail). The turn row now stacks in the rail — hero name on its own line, dice/moves on the line below, dice shrunk to 26px — nothing overlaps or squeezes. End Turn also became a proper wide button (it never carried the wide class, so it rendered half-width in the rail's grid).
- Tap the red dice to roll (Will's ask): during the roll phase the turn row now shows two pulsing red dice as a button — tapping them rolls for movement, same rollMove() as the "Roll for moves" button and tile taps. After the roll they settle into the usual result display (inert). Hint text updated to match.
- Verified: test-dicebtn-v34 — the dice button renders in the roll phase, enabled, two dice; a tap fires the roll (rolled flag set, phase advances; the 3D throw's animation timers don't run under jsdom, so the final move count is verified by the shipped engine on device, same code path as the existing Roll button). Probe-v34 full pass, no JS errors.

## v0.33.0 — 2026-12-08
- The party roster is DELETED from the panel entirely (Will, twice: the health meters and character icons in the sidebar duplicate what's on the map). The roster markup and its render code are gone in both orientations — health is read from the bars above the pieces' heads, the active hero is named in the turn row, and fallen heroes show as grave markers on the map. The chips' only function was camera focus on tap, which drag/pinch and the follow-cam already cover. Freed space: the portrait dock is now just turn row + actions, and the landscape rail slimmed again (176px → 168px) to turn row + action buttons.
- Verified (probe-v33): full pass, no JS errors (renderPanel no longer touches the removed element).

## v0.32.0 — 2026-12-08
- Landscape rail slimmed again (Will's call from his screenshot): the roster chips' health bars and HP text are deleted from the side rail — health lives on the bars above the pieces' heads on the map. Chips are now slim identity rows (coin + name, still tappable to select, still highlight the active hero, still grey out the fallen). The rail narrowed 216px → 176px, and the freed room went to the remaining controls: action buttons grew (46px, End Turn 48px). The wide-screen dice tray offset follows the narrower rail. Portrait dock unchanged (its chips are already compact).
- Verified (probe-v32): full pass, no JS errors.

## v0.31.0 — 2026-12-08
- Map view reframed (Will's ask, from his landscape screenshot): the board is now FULL SCREEN in both orientations — the old layout split (map + panel column/row) is gone. The stage fills the whole window and the panel became overlays: in portrait, a bottom dock floats over the map on a fade-to-dark scrim (compact 4-across party chips with HP bars, turn row, action buttons); in landscape, the panel shrank to a slim 216px right rail over the map's edge (party as slim list rows — portrait coin, name, HP bar, HP numbers — turn row, 2-column actions), also on a scrim. HUD pills stay on top (z-index raised so the menu button stays clickable over the rail); the wide-screen movement tray now docks clear of the rail. Hint line retired in the overlay layouts. Camera, zoom, and tap math all read the canvas rect, so they inherit the bigger board unchanged — tiles also size up slightly since they scale off the smaller screen dimension.
- Verified (probe-v31): full game + battle pass, no JS errors; no JS reads panel dimensions. Layout itself is CSS — Will's phone check is the real verdict in both orientations.

## v0.30.0 — 2026-12-08
- Dice tray surface upgraded from the flat grey grid to a real gameboard floor (Will's ask): at boot and at each quest start the game now paints a 4×4 patch of floor tiles with the board's own slab painter — same layouts, mortar joints, mottling, bevel light, and hairline cracks — in the current quest's theme (warm cellar stone / blue crypt stone), and lays it under the 3D dice on both trays (battle + movement). A soft warm light pool sits at the center where the dice land.
- Verified: texture generator run against a real canvas for both themes (deterministic, ~30 KB JPEG each, themes distinct, visually inspected — reads as the board's floor); probe-v30 full pass, no JS errors.

## v0.29.0 — 2026-12-08
- Board pieces no longer hover (Will's screenshots): the soft oval shadow drawn under every board token is deleted, and pieces are now drawn centered in their tile instead of foot-anchored near the tile's bottom edge — they sit on their square like board-game pieces. The active hero's gold glow and the HP bars re-centered/re-anchored to match; entity draw order (top-to-bottom) already handles the symmetric overlap.
- Battle characters slightly bigger in portrait: the battle art scales up 1.16× in the portrait layout. Landscape battle untouched.
- Verified (probe-v29): full pass, no JS errors; shadow ellipse confirmed gone from the code.

## v0.28.0 — 2026-12-08
- Portrait battle layout rebuilt (Will's report: the battle scene was messed up in portrait on mobile). Portrait is now its own layout: foe and hero stand side by side across the top, and the dice tray, result, and Roll button span the full width at the bottom. Character art switches to whole-figure fit in portrait (it was cover-cropping the figures in the tall stacked rows), names/HP bars shrink to fit the half-width columns, and the lunge animations now charge sideways toward each other instead of up/down. The landscape battle layout is byte-for-byte untouched — both orientations playable.
- Verified (probe-v28): battle renders, no JS errors; landscape grid rule confirmed unchanged.

## v0.27.0 — 2026-12-08
- Camera zoom (Will's ask): mouse wheel zooms in/out on desktop (toward the cursor), pinch zooms on mobile, range 0.55×–2.2×. Drag-pan (already in) now works in zoomed coordinates, and tap-to-move stays accurate at any zoom — the tile under your finger is the tile that gets tapped. Pinching or dragging never fires a stray tap. Zooming breaks camera follow, same as dragging does. Tile-layer render resolution is capped at high zoom so phone canvases stay within memory limits.
- Verified (probe-v27 + test-zoom-v27): wheel up/down steps, both clamps, pinch widening zooms in, drag pans while zoomed, clean tap after a pinch, no JS errors.

## v0.26.0 — 2026-12-08
- White-wedge fix (Will's test upload caught it): the first monster cutouts only removed background connected to the image edges, so enclosed white pockets — between the Warden's legs, inside the skeleton's ribs, under arms and shields — survived as white wedges. All twelve monsters re-cut with region analysis (every large enclosed white pocket removed too; the Warden alone had 3), visually re-verified on dark. Note: the original Gemini downloads have black backgrounds; Muse's upload pipeline flattened them to white JPGs, which is what the cutouts work from.
- Gothic font made permanent: Pirata One was never removed from the code, but it loaded from Google's CDN — any failed load (offline, blocked) silently fell back to plain Georgia on the start page. The font (latin + latin-ext, ~15 KB) is now embedded in the file itself; the start page stays Gothic with no internet needed. This also covers every other display-font surface (battle headers, buttons).

## v0.25.0 — 2026-12-08
- New hero art everywhere it shows (Will's ask): the start-page party cards, the in-game roster chips, and the hero profile sheet now all use the new painted-miniature images (attack poses), replacing the older piece stills. Board, battle, profiles, and start page are now one art family.
- Note on the uploads: the hero zip held true transparent PNGs. The monster images arrived as JPGs with the white background baked in (JPG has no transparency channel) — the clean cutouts in-game are the flood-fill extractions from v0.22.
- Verified (probe-v25): all three sites render the new art (start cards 4/4, roster chips 4/4), no JS errors.

## v0.24.0 — 2026-12-08
- Board pieces are now just the pieces (Will's ask): the circular disc, gradient background, clip, and sheen behind every token are gone. Each character stands on its tile as the full transparent miniature — pedestal and all — at 1.5× tile height (bosses 1.7×), with only a soft ground shadow at the base, the pulsing gold glow behind the active hero, and the HP bar moved above the piece's head.
- Verified (probe-v24): disc code removed, both quests boot and render, no JS errors. (First probe run failed on a too-short startup wait in the test rig, not the game; re-ran clean.)

## v0.23.0 — 2026-12-08
- Board pieces replaced with the new characters (Will's ask): every board token — all four heroes and all six monster types — now shows the new painted-miniature art (attack poses) instead of the older photoreal stills. Same circular token, glow, and HP bar; new family throughout, matching the battle popup.
- Token framing is computed per character from each image's alpha bounding box (head + torso + weapon), and the full set of ten token discs was rendered and eyeballed before wiring — every character reads instantly at token size.
- Verified (probe-v23): crops present for all 10, both quests boot and render, no JS errors. Note: the headless probe can't decode WebP (naturalWidth reads 0 there, so the probe sees the fallback disc) — the same WebP data URIs already render live in the battle popup since v0.21, and drawToken's load guard means a slow image just shows the disc until it lands.

## v0.22.0 — 2026-12-08
- Monster battle poses (Will's 12 Gemini stills): every monster type — goblin, bat, skeleton, orc, Chief Snagtooth, Ashen Warden — now has the same pose treatment as the heroes: **defense pose** while you're attacking it, **attack pose** when it attacks you. The battle popup is now fully pose-driven on both sides; the animated monster GIFs retire from the popup (board tokens unchanged).
- The stills came as white-background JPGs; each was cut out with a border flood-fill (background-connected white only, so the skeleton's cream bones survive), feathered, and embedded as 640² WebP with alpha — all twelve add ~630 KB. Cutouts visually verified on a dark background before wiring (skeleton / warden / bat spot-check).
- Pose mapping was identified from a labeled contact sheet and verified in-game (probe-v22): hero-attack → foe defense pose, monster-attack → foe attack pose, warden boss mapping, no JS errors. First verification run FAILED — a file write raced the code edits and clobbered them; re-applied sequentially and re-verified clean before delivery.

## v0.21.0 — 2026-12-08
- Battle poses (Will's generated stills, uploaded as a zip of 8 transparent PNGs): every hero now fights in the pose that matches the moment — **attack pose** when the hero attacks, **defense pose** when a monster attacks them. The painted-miniature pedestal stills replace the idle GIFs/portraits on the hero side of the battle popup; lunges, hit shakes, and floaters all still land on the art.
- The stills were verified before wiring: true transparent backgrounds (alpha-checked), 1024², one consistent painted-miniature family. Embedded as 640² WebP with alpha — all eight add only ~420 KB.
- Known nit: Mira's defense still has lighter hair and reads slightly younger than her attack still — Will's call whether to regen.
- Verified headlessly (probe-v21): pose map complete, attack pose shown on hero attacks, defense pose on monster attacks, fights complete; no JS errors. Monster-side poses wire in the same way when those stills arrive.

## v0.20.0 — 2026-12-08
- Move-and-attack in one tap (Will's screenshot feedback): tapping a monster that's within your movement range now walks the hero to the best adjacent tile — movement dice spent per step as usual — and strikes on arrival. The "Too far. Move beside it first." popup is gone.
- Works from the roll step too: tap a monster before rolling and the game rolls your movement, then moves in and attacks if the roll covers the distance.
- A deliberate attack order pushes through: the usual "stop when a new monster is spotted" pause doesn't cancel a move-attack (it still applies to ordinary moves). If the target genuinely can't be reached with the moves left, the hero stays put and a short "Can't reach it" note shows instead.
- Verified headlessly (probe-v20): move-attack after rolling, roll-then-move-attack before rolling, and the unreachable case all pass; no JS errors. First test run caught the spotted-stop cancelling the attack — fixed before delivery.

## v0.19.0 — 2026-12-08
- Token rings eliminated (Will's screenshot feedback): the thick black ring, the colored side ring, the inner hero-color ring, and the boss ring around board pieces are all gone — the piece images now show at full size (radius bumped 0.40 → 0.44 of a tile, bosses 0.49). Friend-or-foe is carried by the health bar alone: green for heroes, red for monsters, as it already was.
- The active hero is still marked, but from *under* the piece: a soft pulsing gold glow on the ground behind the token instead of a ring over the portrait.
- Verified headlessly (probe-v19): rings gone from the draw code, bar colors intact, quest boots and a fight completes; no JS errors.

## v0.18.0 — 2026-12-08
- Manual defense rolls (Will's ask): when a monster attacks, its dice roll as before, then the fight stops and a **Roll to defend** button appears — the hero's defense dice only roll when the player taps it. Nothing resolves until they do.
- Hero attacks unchanged: the player already rolls the attack dice by hand there.
- Verified headlessly (probe-v18): the Roll to defend button appears on monster attacks, the fight provably waits with no result while it sits unclicked, and completes cleanly after the tap; no JS errors.

## v0.17.0 — 2026-12-08
- Turn flow fix (Will's ask): tapping a tile before rolling now rolls the movement dice on that first tap instead of doing nothing.
- Attack first, move second: a hero can strike an adjacent (or in-range) monster before rolling for movement — after the fight they're returned to the roll step with their movement roll still in hand. Spells, potion, and search also work pre-roll now (the action buttons show alongside Roll for moves), and cancelling a spell target returns to the correct step.
- Turn bookkeeping: a `rolled` flag now tracks the movement roll, and auto-end can't fire before it happens.
- Verified headlessly (probe-v17): auto-roll on tap, attack-first returning to the roll step, and roll-after-attack all pass; no JS errors.

## v0.16.0 — 2026-12-07
- BOARD PIECES EVERYWHERE (Will's pick): all four heroes got photorealistic full-body board-piece renders on miniature bases (Tilda and Mira generated fresh in the monster style; Brann and Orsk re-rendered as pieces), each animated into a breathing idle GIF for the battle screen — the painted busts are retired.
- Board tokens upgraded from the cartoon SVG icons to the photoreal art: hero tokens draw the piece stills, monster tokens draw the photoreal monster stills (frame 0 of the battle GIFs), same circular ring + HP bar treatment both sides.
- Title-screen party cards and roster chips now show round piece thumbnails instead of the SVG coins; the hero sheet portrait is the piece still. One art family across board, battle, and menus.

## v0.15.0 — 2026-12-07
- Hero battle header now mirrors the monster's exactly: name in the display font on top, red HP bar with HP label and fraction under it, art below. The old bottom pill card (coin icon, gold bar) is gone — including the per-hero bar color override, so both bars are the same red.

## v0.14.0 — 2026-12-07
- Brann and Orsk now have animated idle GIFs in the battle screen (video-animated from their portraits, boomerang loop, color-locked, 320px/128-color like the monster GIFs). Tilda and Mira keep their static portraits for now, with a CSS breathing bob so they don't sit frozen.
- Battle choreography is now symmetrical — one system for both sides: the attacker lunges TOWARD the defender (hero lunges right/up, monster lunges left/down, per orientation), damage floaters land on the art for both, hit-flash and death animations mirror on both arts. Before, the hero's damage number popped off the little card while the monster's floated on its portrait — two different games.
- Verified headlessly (probe-v14): Brann renders his GIF, statics get the idle class, no JS errors.

## v0.13.0 — 2026-12-07
- Battle is now a face-off: hero portrait on the left, dice tray in the middle, monster on the right (landscape/desktop). Portrait phones stack foe top, dice middle, hero below. Hero art lunges, flinches, and falls with the fight; the hero card stays under the portrait.
- Movement dice in the panel now show real pip faces instead of red numbers.
- Rolled movement dice display sits at the right of the turn row, and on desktop the movement dice tray docks bottom-right instead of bottom-center.
- Verified headlessly (probe-v13): pip counts match the roll (4 + 3 = 7), hero portrait and monster GIF both render in the new grid, no new JS errors.

## v0.12.0 — 2026-12-07
- Battle popup now shows the photoreal animated GIF for every monster: goblin, cave bat, skeleton, orc brute, Chief Snagtooth, and the Ashen Warden (SVG art remains as fallback).
- GIFs optimized for the single-file build (320px, 9fps, 128-color palette, ~1.5–2 MB each); file size 0.7 MB -> 15.4 MB.
- Verified headlessly: all six monster types render their GIF in the battle popup.

# Cinder Keep — Changelog

Versioning: MAJOR.MINOR.PATCH
- PATCH (0.0.x): fixes and small corrections to the current build.
- MINOR (0.x.0): a new feature, pass, or system (sound, turn flow, graphics).
- MAJOR (x.0.0): 1.0.0 = public launch build.

Rules:
- The version lives in one place: `const VERSION` at the top of the game script.
  It shows on the title screen and in the pause menu.
- Every shipped build is snapshotted to `versions/Cinder_Keep_vX.Y.Z.html`
  before the next edit starts. Snapshots are never edited.
- `Cinder_Keep.html` in this folder is always the latest build.

## History

- **0.11.0** — Map Art v2 (Claude's build, verified and adopted): the dungeon
  is themed per quest — the Goblin Cellar is warm brown stone with orange
  torchlight, straw, puddles and crates; the Ashen Crypt is blue-grey with
  spectral blue flames, skulls, statues and tombs. Textured floors and brick
  walls, rugs, banners, wall torches, niches and floor clutter throughout.
  Render-verified in both quests; all gameplay probes re-run clean.
- **0.10.0** — Voluntary End Turn (Will's request): an End Turn button now
  sits in the action bar, labeled with moves remaining ("End Turn · 7 left"),
  so a hero can move, fight, and pass without spending leftover moves.
  Auto-pass stays: when moves and actions are fully used up, the turn still
  hands over on its own. Both paths probe-verified.
- **0.9.1** — Friend-or-foe clarity (Will's catch: Brann's red ring read as
  enemy). One color language everywhere now: heroes always wear a gold ring
  with a green HP bar (their own color survives as a thin inner ring),
  monsters always wear a red ring with a red bar; the boss shifted to hot
  orange so it can't be mistaken for a hero's gold.
- **0.9.0** — Hero sheets: tapping a hero on the title screen opens their
  full HeroQuest-style painted portrait (generated for this game, embedded in
  the file) with their stats — Body, attack/defense dice, range, movement —
  and their special abilities, written from the real game mechanics
  (Ember Bolt ×4, Mend ×2, Trap Sense, Longbow, and the rest).
- **0.8.0** — Character art overhaul (Claude's build, verified and adopted):
  monsters redrawn as gradient-shaded, ink-outlined illustrations (goblin,
  bat, skeleton, orc, chief, warden), and heroes get real portrait icons in
  their coins instead of letters. Art only — no logic changes; battle and
  movement probes re-verified after adoption.
- **0.7.1** — Dice-in-hand fix (Will's catch): dice no longer sit on the tray
  before they're rolled — the tray starts empty and each set of dice appears
  only as it's thrown, with the dice sound at the throw. Also fixed the
  movement roll playing the dice sound twice (a leftover second call at
  landing, which reused the same dice audio).
- **0.7.0** — Red movement dice: the dice tray engine is now a reusable
  factory running two trays. Rolling for movement slides a mini tray up with
  two red pip dice (classic red d6, white pips) that fly and land like the
  combat dice; the panel's movement readout chips turned red to match.
- **0.6.0** — The Dungeon Dice engine (Claude's standalone build, integrated
  by request — logic and dice only, not the demo page): battle dice now fly
  across a tilted 3D stone table with real rotation-matrix physics, per-face
  dynamic lighting, and floor shadows, landing on their rolled faces in slots.
  Hit dice light a red ring, blocks a blue ring. Replaces the 0.5.0 in-place
  tumbling cubes.
- **0.5.0** — The HeroQuest dice update: battle dice are now real 3D tumbling
  dice (CSS 3D cubes) with the authentic 1989 HeroQuest faces — 3 skulls,
  2 white shields, 1 black shield. Skulls hit; heroes block on white shields,
  monsters on the black shield. Attack dice land first, then defense dice.

- **0.1.0** — The original game as first built (pass-the-phone dungeon crawl,
  4 heroes, popup battles, boss kill wins). Archived from the pristine upload.
- **0.2.0** — Sound edition: 12 real ElevenLabs sound effects wired in
  (dice, slash, death, block, miss, battle, win, lose, door, coin, trap, heal).
  Not snapshotted at the time.
- **0.3.0** — Turn flow + landscape fixes: End Turn button removed, turns end
  on their own with a "whose turn" banner, tap your hero to pass; battle
  screen fits landscape phones with the button pinned in reach.
  Not snapshotted at the time.
- **0.4.0** — Graphics pass 1: brick floors, stone-block walls, detailed
  doors, entrance stairs. Not snapshotted at the time.
- **0.4.1** — Straight-cut stone (Will's correction: offset bricks obscured
  the dungeon borders), contact shadow where floors meet walls, and the
  version system itself (in-game version display + this changelog + archives).
