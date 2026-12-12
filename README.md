# Ocean Explorer Portfolio

A static, pixel-art swimming game for a SITE 1101 portfolio. The world is drawn
with canvas shapes and is built with plain HTML, CSS, and vanilla JavaScript
modules.

## Controls

- **A / D** or **Left / Right**: walk and swim horizontally
- **W / S** or **Up / Down**: swim vertically

## Game mechanics

- Oxygen drains gradually while swimming and refills on the beach, at the
  surface, or when you swim into a glowing bubble vent. Low oxygen flashes a
  warning; running out gently returns you to your last checkpoint.
- Touch a glowing buoy to save it as your checkpoint. The latest checkpoint
  and maximum depth are saved in your browser's local storage.
- Use **Relaxed mode** in the top navigation to disable oxygen drain. Your
  preference is saved locally, so it remains selected on your next visit.
- Press **E / Enter** near an info spot, chest, or project ship, or click/tap
  its marker. Ship 2 has a sliding-block puzzle and Ship 3 has a rotating-gear
  puzzle; both can be reset or skipped without penalty. Relaxed mode shows hints.
  Open the badge panel with **B** or its HUD button; **Esc** closes panels.
- Info cards, project panels, puzzles, the chess board, and the badge panel pause
  movement and oxygen; badge toasts do not.
- The island chess table opens a two-player test board; both sides are human.
  Select pieces and destinations by click/tap or arrow keys plus Enter/Space.
  Chess rules are provided by the locally vendored chess.js module.

## Run locally

Open the project folder in VS Code, install the **Live Server** extension if
needed, then right-click `index.html` and choose **Open with Live Server**.
ES modules require a local web server; opening the file directly may not work.

The site can also be deployed directly to GitHub Pages from this repository.
All page and module references use relative paths.

Edit `data/content.json` to add portfolio text. The Projects page footer still
has a placeholder GitHub URL.

## `data/content.json` schema

- `name` and `title`: short strings for the portfolio identity and role.
- `profile`: `photoSrc`, `photoAlt`, and `summary` for the classic Home page.
- `about`: `background`, `qualifications`, and `activities` for the About page.
- `contactEmailParts`: three strings in order—username, domain, and suffix.
  The email link joins them into a `mailto:` URL only after the visitor clicks;
  do not add a plain email address.
- `interests`: an array of interest strings.
- `projects`: an array of objects with `id`, `title`, `shortDescription`, `description`, `tags`, `links`, and `screenshots` (`src` and `alt`).
- `reefLanguages`: four objects with `name`, `level`, and `blurb`.
  Recognized levels fill one to five segments; the exact level text is always
  shown beside the bar.
- `kelpHobbies`: four objects with `name` and `blurb`.
- `twilightMilestones`: four objects with `year`, `title`, and `blurb`.
- `turtleGuide`: one object in an array with `title` and `blurb`.
- `funFacts`: ten objects with `id`, `rarity` (`common`, `rare`, or
  `legendary`), and `text`; each chest references one fact by its id.
- `trench`: an object with `anglerfishIntro` (the short card text) and
  `githubRepoUrl` (the HTTPS repository URL opened by the anglerfish card).
- `island`: an object with `npcName` and `dialogueLines` for the island's
  chess NPC's name and dialogue. The Play chess choice opens the local two-
  player chess board; there is no computer opponent.
- The About page reuses `reefLanguages`, `kelpHobbies`, and
  `twilightMilestones` for language levels, hobbies, and the milestone timeline.
- The Projects page renders each `projects` entry as a card; screenshot paths
  and alt text stay in this array. Images load lazily, and selecting a thumbnail
  opens its accessible lightbox.

Replace the `TODO:` values with your own text while keeping the keys and array
structure. The info cards read the listed arrays in order; the trench card reads
its named fields.

The game uses the chess.js 1.4.0 ESM build from `assets/vendor/chess.js` so it
works without a build step or CDN. Its BSD-2-Clause license is in
`assets/vendor/CHESS_JS_LICENSE.txt`.

## Badge definitions

Edit the `BADGES` array in `js/badges.js`. Each definition has `id`, `name`,
`description`, `hint`, and `howEarned`; set `earnable: false` for future badges
that should remain locked. Earned badge ids are saved separately from other
progress.


Project screenshot placeholders (replace these files, keeping filenames or updating `data/content.json`):

- `assets/projects/project-1-main.png`, `assets/projects/project-1-detail.png`
- `assets/projects/project-2-main.png`, `assets/projects/project-2-detail.png`
- `assets/projects/project-3-main.png`, `assets/projects/project-3-detail.png`
