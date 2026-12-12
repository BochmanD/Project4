# Project Handoff

## Concept

This is a static pixel-art side-scrolling ocean portfolio game for GitHub Pages.
The player is a beach/swimming character who moves through the reef, kelp
forest, twilight, seabed, trench, and island areas. Info spots, treasure,
project ships, and classic portfolio pages are implemented; the island has a
chess NPC dialogue card and a local two-player board. A computer opponent
remains future work.

## Current Structure

- `index.html` - game page, top navigation, canvas, Relaxed mode toggle, footer.
- `css/style.css` - responsive page layout, integer-scaled canvas presentation,
  navigation, and placeholder-page styling.
- `js/main.js` - entry point, 60 Hz fixed-timestep loop, rendering, and system
  integration.
- `js/world.js` - world/zone/checkpoint/vent data, terrain, decorations,
  procedural world rendering, fixed-time ambient animation, and fish schools.
- `js/player.js` - walk/swim physics, mode switching, terrain/world-edge
  collisions, and character draw selection.
- `js/camera.js` - smooth, rounded, clamped camera tracking.
- `js/classicProjects.js` - data-driven project cards and screenshot lightbox.
- `js/chessNpc.js` - island NPC dialogue, interaction prompt, and toast.
- `js/chess/chessHost.js` and `js/chess/chessBoard.js` - chess overlay and board.
- `js/input.js` - keyboard input with a touch hook left for later.
- `js/hud.js` - canvas depth, max depth, zone, oxygen, warning, and popup UI.
- `js/oxygen.js` - oxygen constants, drain/refill, vents, low oxygen, and
  checkpoint fade/recovery.
- `js/checkpoints.js` - checkpoint activation and guarded localStorage progress.
- `js/palette.js` - shared limited pixel-art colors.
- `js/sprites.js` - offscreen sprite maps and pre-rendered/animated character/art
  helpers.
- `data/content.json` - placeholder personal portfolio content.
- `about.html`, `classic.html`, and `projects.html` - data-driven classic
  portfolio pages.
- `assets/` - profile/project placeholders and the local vendored chess.js ESM.
- `README.md` - controls, mechanics, and local/Pages run instructions.

## Finished and Committed

- Static ES-module project scaffold and GitHub Pages-relative paths.
- 480x270 low-resolution pixel-art canvas, fixed 60 Hz updates, integer scaling,
  DPR-aware resizing, and rounded camera/sprite positioning.
- Procedural beach, ocean zones, parallax decorations, fish, kelp, bubbles,
  palms, coral, seabed, island, and 24-32 color shared palette.
- Beach walking and floaty swimming with 4-frame walk/swim art and mode
  switching.
- Real shoreline, layered cross-section terrain, solid map edges, and terrain
  collision recovery.
- Time-based fish, kelp, bubble, cloud, and other ambient animation.
- Oxygen drain/refill, low-oxygen warning, bubble vents, and gentle
  checkpoint recovery.
- Five data-driven checkpoints, maximum-depth tracking, popup feedback,
  localStorage persistence, and Relaxed mode persistence.

## Terrain Source of Truth

`js/world.js` exports `WATER_LEVEL` and `getGroundHeight(x)`. It is the single
source for the continuous shoreline and seabed/island ground profile.
`drawWorld()` renders sand, wet sand, earth/rock, and shoreline against this
profile; `player.js` also calls `getGroundHeight()` for walk support and
collision resolution, including nearest-safe horizontal escape when resolving
terrain overlap. `isInWater()` and the walk/swim threshold use the same terrain
and water values. Oxygen vent positions are derived from `getGroundHeight()`;
future content spots, checkpoint spawns, ships, chests, and NPC interaction
areas must validate their coordinates against this function and remain in free
space.

## Conventions and Constants

- Plain HTML, CSS, and vanilla ES modules; no build step, npm, or framework.
- Keep module responsibilities small and avoid globals outside module scope.
- Put tuning constants at the top of the relevant module.
- Main tuning values: `WORLD_WIDTH = 3200`, `WORLD_HEIGHT = 720`,
  `WATER_LEVEL = 218`, view `480x270`, `FIXED_STEP = 1 / 60`, and
  `PLAYER_SPRITE_SCALE = 1`.
- Oxygen tuning in `oxygen.js`: max 100, 3.2 drain/second, 42 refill/second,
  and 2.1-second recovery.
- Storage keys: `ocean-explorer-progress` (checkpoint ID and max depth) and
  `ocean-explorer-relaxed` (Relaxed mode). Wrap localStorage access in
  `try/catch`.
- Draw positions and camera offsets as rounded integer pixels; keep
  `ctx.imageSmoothingEnabled = false`.
- Character and spot art should remain isolated in `sprites.js`/small modules
  so replacement art is easy.

## Known Issues / Unfinished

- Island scenery, NPC dialogue, and a two-player chess board are implemented; a computer opponent remains future work.
- Personal text remains TODO placeholders.
- No automated test suite or browser E2E setup exists; validate in Live Server
  and at GitHub Pages dimensions.

## Island Shoreline Fix

- Root cause: the island approach terrain rose abruptly from ground height 640
  at x=2530 to 220 at x=2920, while player collision had no step-up handling.
  The collision sampler also treated the highest point under the full player
  width as a wall instead of following the ground under the player's center.
- Fix: make the island approach a continuous slope, follow center ground height
  for player collision, and step up grounded players by up to 3 pixels per frame.
  Terrain drawing and collision still use `getGroundHeight()` and `WATER_LEVEL`.
- Files changed: `js/world.js`, `js/player.js`, `js/main.js`, `js/hud.js`, and
  `docs/PROGRESS.md`. F3 toggles a temporary x/y/ground/mode debug line.

## Session Checkpoints

- Each page load starts at the beach, while checkpoints remain active for
  oxygen recovery and respawns within that session. The saved checkpoint ID is
  reset to the beach; max depth and other stored progress fields are preserved.

## Info Spots - Commit 1

- Added the pixel-style HTML info card and paused player input and oxygen
  updates while a card is open.
- Added placeholder content keys `reefLanguages`, `kelpHobbies`,
  `twilightMilestones`, and `turtleGuide`; documented the content schema.
- Files changed: `js/infoCard.js`, `js/input.js`, `js/main.js`, `css/style.css`,
  `data/content.json`, `README.md`, and `docs/PROGRESS.md`.

## Info Spots - Commit 2

- Added 13 terrain-aware reef, kelp, twilight, and beach-turtle spots with
  animated pixel markers, proximity prompts, keyboard/pointer opening, and
  persistent discovery and once-per-zone completion notices.
- Connected discovery totals to the HUD and the info card to the four content
  arrays: `reefLanguages`, `kelpHobbies`, `twilightMilestones`, and `turtleGuide`.
- Files changed: `js/infospots.js`, `js/sprites.js`, `js/hud.js`, `js/main.js`,
  and `docs/PROGRESS.md`.

## Treasure Chests - Commit 1

- Added ten terrain-aware chests across the beach and ocean zones, rarity
  variants, open/closed pixel sprites, E/click interaction, fact cards, and
  persistent opened state. HUD now shows opened chest progress.
- Added the `funFacts` content key with six common, three rare, and one
  legendary TODO fact. Documented its schema in README.
- Files changed: `js/chests.js`, `js/infoCard.js`, `js/sprites.js`, `js/hud.js`,
  `js/main.js`, `data/content.json`, `README.md`, and `docs/PROGRESS.md`.
- LocalStorage key: `ocean-explorer-opened-chests`.

## Badge System - Commit 2

- Added progress-derived explorer, treasure, and turtle badges, extensible
  `awardBadge(id)`, queued three-second toasts, and a B-key/HUD-button panel
  with locked hints. The panel pauses movement and oxygen; toasts do not.
- Added locked placeholder definitions for three ships, Lantern Keeper, and
  Champion; documented editing badge definitions.
- Files changed: `js/badges.js`, `js/infospots.js`, `js/main.js`, `css/style.css`,
  `README.md`, and `docs/PROGRESS.md`.
- `content.json` keys: unchanged; badges use discovered spots and opened chests.
- LocalStorage key: `ocean-explorer-earned-badges`; earned state is also derived
  from `ocean-explorer-discovered-spots` and `ocean-explorer-opened-chests`.

## Startup Crash Fix

- Root cause: `chestRareOpen` used the unmapped sprite pixel `0`. Sprite maps
  rasterize during module import, so the thrown error stopped startup before the
  first animation frame.
- Fix: use the existing outline palette pixel and load optional content systems
  behind guarded dynamic initialization. Content/optional-system failures now
  log a clear error while the core game continues rendering.
- Files changed: `js/sprites.js`, `js/main.js`, and `docs/PROGRESS.md`.

## Next Planned Step

1. Optional island chess opponent, keeping it separate from traversal.


## Project Ships and Project Panel - Commit 1

- Added three terrain-aware seabed ships, visited ship storage, HUD counter, Ship 1 award, and a scrollable project detail/gallery panel.
- Added three project content entries and six pixel placeholder screenshots; README lists replacement filenames.
- Added root agent guidance for reading handoff docs and following project conventions.
- Files changed: `AGENTS.md`, `data/content.json`, `assets/projects/`, `js/ships.js`, `js/projectPanel.js`, `js/sprites.js`, `js/hud.js`, `js/main.js`, `css/style.css`, `README.md`, and `docs/PROGRESS.md`.

## Add Ship 2 and Ship 3 Puzzles - Commit 2

- Added a resettable 3x3 sliding-block puzzle for Ship 2 and a resettable
  rotating-gear chain puzzle for Ship 3. Both puzzles have keyboard and
  pointer controls, Escape close, visible skip, and a Relaxed-mode hint.
- Solving awards the corresponding ship badge before opening the project panel;
  skipping or closing does not award a badge.
- Files changed: `js/puzzles/blockPuzzle.js`, `js/puzzles/gearPuzzle.js`,
  `js/puzzles/puzzleHost.js`, `js/main.js`, `js/badges.js`, `README.md`, and
  `docs/PROGRESS.md`.

## Deep Trench Zone

- Shaped a continuous seabed trough after Ship 3 and a gradual island approach,
  keeping all terrain height calculations in `getGroundHeight(x)`. The island
  approach switches to walking at a shallow, collision-safe shoreline depth;
  existing player and recovery bounds keep the player within the world edge.
- Added the Deep Trench zone palette gradient, pre-rendered rock, tube-worm, and
  softly twinkling plankton art, plus a trench checkpoint and nearby bubble vent.
- The existing HUD reads zone labels from `getZoneAt()`, so it displays
  "Deep Trench" from the zone data without a separate HUD label list.
- Files changed: `js/world.js`, `js/palette.js`, `js/sprites.js`, and
  `docs/PROGRESS.md`.

## Anglerfish GitHub Lure and Lantern Keeper

- Added a terrain-anchored friendly anglerfish with a gently bobbing, time-based
  glowing lure and the existing proximity, keyboard, and click interaction.
- The info card now supports an optional HTTPS action link with
  `target="_blank"` and `rel="noopener noreferrer"`. The lure card uses the
  `trench.anglerfishIntro` and `trench.githubRepoUrl` content fields and awards
  Lantern Keeper through `awardBadge()` on first open and link activation.
- Documented the new `trench` content object in README.
- Files changed: `data/content.json`, `js/trenchLure.js`, `js/infoCard.js`,
  `js/sprites.js`, `js/main.js`, `js/badges.js`, `css/style.css`, `README.md`,
  and `docs/PROGRESS.md`.

## Classic Home and About Pages

- Replaced the Classic view placeholder with a responsive Home page containing
  a pixel-framed profile image, shared profile text, and game/projects links.
- Filled About with background, qualifications, activities, shared language
  levels, hobbies, milestones, and click-assembled obfuscated email contact.
- Added guarded content loading with a visible fallback, documented the new
  content fields, and corrected repository links on the Home/About and game
  footers without changing their layout.
- Files changed: `classic.html`, `about.html`, `index.html`, `css/style.css`,
  `js/classicPages.js`, `data/content.json`, `assets/profile.png`, `README.md`,
  and `docs/PROGRESS.md`.

## Classic Projects Page

- Replaced the Projects placeholder with one responsive card per existing
  `projects` entry, including descriptions, tag chips, link buttons, and a
  responsive screenshot gallery.
- Screenshots lazy-load with alt text and an alt-text fallback on failure. The
  keyboard-accessible lightbox closes with Escape or its Close button and
  restores focus to the selected thumbnail.
- Added the game-version link, content-load fallback, and README guidance;
  preserved the Projects page nav and footer markup.
- Files changed: `projects.html`, `js/classicProjects.js`, `css/style.css`,
  `README.md`, and `docs/PROGRESS.md`.

## Island Scene and Chess NPC Dialogue

- Added island sand details, grass tufts, a lighthouse silhouette, and a small
  chess table with two stools using pre-rendered pixel sprites and terrain-aware
  placement. The existing Island zone label remains driven by world zone data.
- Added a friendly, interactive NPC with configurable `island.npcName` and
  `island.dialogueLines`. Its info card offers Play chess and Maybe later;
  playing closes the card and shows “Chess coming soon”. No match or island
  access gate was added.
- Documented the island content fields in README; info cards now support
  optional choice buttons while retaining existing card behavior.
- Files changed: `js/world.js`, `js/sprites.js`, `js/chessNpc.js`,
  `js/infoCard.js`, `js/main.js`, `css/style.css`, `data/content.json`,
  `README.md`, and `docs/PROGRESS.md`.

## Island Chess Board

- Added chess.js 1.4.0 as a local ESM module in `assets/vendor/`, with its
  BSD-2-Clause license alongside it. Move legality, checks, castling, en
  passant, promotion, and game results all come from chess.js.
- Added a responsive pixel board with pre-rendered piece sprites, click/touch
  and keyboard controls, legal/last-move/check highlights, promotion choices,
  turn status, and move history. Both colors are controlled by the player.
- Wired the NPC's Play chess choice to the guarded chess overlay. New game,
  Skip, Close, Escape, pause behavior, and a friendly library-load error state
  are available.
- Documented local library use and board controls in README.
- Files changed: `assets/vendor/chess.js`,
  `assets/vendor/CHESS_JS_LICENSE.txt`, `js/chess/chessBoard.js`,
  `js/chess/chessHost.js`, `js/chessNpc.js`, `js/main.js`, `js/sprites.js`,
  `js/palette.js`, `css/style.css`, `README.md`, and `docs/PROGRESS.md`.
