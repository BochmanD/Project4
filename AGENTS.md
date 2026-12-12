# Repository guidance

Read `docs/PROGRESS.md` and `README.md` before making changes.

- Use plain ES modules, relative paths, and exact filename case; there is no build step.
- Keep module responsibilities small, functions focused, and state module-local. Avoid globals.
- Put tuning constants at the top of the relevant file.
- Use the shared palette in `js/palette.js` for pixel art.
- Read terrain height only through `getGroundHeight(x)` from `js/world.js`; use its exported water-level constant when positioning content relative to water.
- Guard optional system initialization so one failure does not prevent the game from rendering.
