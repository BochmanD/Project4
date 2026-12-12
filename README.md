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
- Info cards, project panels, puzzles, and the badge panel pause movement and
  oxygen; badge toasts do not.

## Run locally

Open the project folder in VS Code, install the **Live Server** extension if
needed, then right-click `index.html` and choose **Open with Live Server**.
ES modules require a local web server; opening the file directly may not work.

The site can also be deployed directly to GitHub Pages from this repository.
All page and module references use relative paths.

Edit `data/content.json` to add portfolio text. Replace the placeholder GitHub
URL in the page footers with the repository URL.

## `data/content.json` schema

- `name`, `title`, and `about`: short strings for the portfolio identity and bio.
- `interests`: an array of interest strings.
- `projects`: an array of objects with `id`, `title`, `shortDescription`, `description`, `tags`, `links`, and `screenshots` (`src` and `alt`).
- `reefLanguages`: four objects with `name`, `level`, and `blurb`.
- `kelpHobbies`: four objects with `name` and `blurb`.
- `twilightMilestones`: four objects with `year`, `title`, and `blurb`.
- `turtleGuide`: one object in an array with `title` and `blurb`.
- `funFacts`: ten objects with `id`, `rarity` (`common`, `rare`, or
  `legendary`), and `text`; each chest references one fact by its id.
- `trench`: an object with `anglerfishIntro` (the short card text) and
  `githubRepoUrl` (the HTTPS repository URL opened by the anglerfish card).

Replace the `TODO:` values with your own text while keeping the keys and array
structure. The info cards read the listed arrays in order; the trench card reads
its named fields.

## Badge definitions

Edit the `BADGES` array in `js/badges.js`. Each definition has `id`, `name`,
`description`, `hint`, and `howEarned`; set `earnable: false` for future badges
that should remain locked. Earned badge ids are saved separately from other
progress.


Project screenshot placeholders (replace these files, keeping filenames or updating `data/content.json`):

- `assets/projects/project-1-main.png`, `assets/projects/project-1-detail.png`
- `assets/projects/project-2-main.png`, `assets/projects/project-2-detail.png`
- `assets/projects/project-3-main.png`, `assets/projects/project-3-detail.png`
