// Shared pause-safe overlay and controls for project ship puzzles.
const PUZZLES = {
  "ship-2": "./blockPuzzle.js",
  "ship-3": "./gearPuzzle.js",
};

export function createPuzzleHost({ onOpen = () => {}, onClose = () => {}, awardBadge = () => {}, isRelaxed = () => false } = {}) {
  const host = document.querySelector(".game-shell");
  if (!host) throw new Error("Puzzle host needs a .game-shell.");
  const overlay = document.createElement("div");
  overlay.className = "puzzle-overlay";
  overlay.hidden = true;
  const panel = document.createElement("section");
  panel.className = "puzzle-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  const title = document.createElement("h2");
  const message = document.createElement("p");
  message.className = "puzzle-hint";
  const board = document.createElement("div");
  const actions = document.createElement("div");
  actions.className = "puzzle-actions";
  const reset = button("Reset");
  const hint = button("Hint");
  const skip = button("Skip puzzle");
  const close = button("Close");
  actions.append(reset, hint, skip, close);
  panel.append(title, message, board, actions);
  overlay.append(panel);
  host.append(overlay);
  let active = null;
  let shipId = "";
  let project = null;
  let complete = () => {};

  function closePuzzle() {
    if (overlay.hidden) return;
    active?.destroy(); active = null;
    overlay.hidden = true; message.textContent = ""; onClose();
  }
  async function open(id, projectData, onComplete) {
    if (!PUZZLES[id]) throw new Error(`Unknown puzzle ship: ${id}`);
    closePuzzle();
    shipId = id; project = projectData; complete = onComplete;
    title.textContent = id === "ship-2" ? "Ship 2: Block Puzzle" : "Ship 3: Gear Repair";
    const module = await import(PUZZLES[id]);
    active = id === "ship-2"
      ? module.mountBlockPuzzle(board, { onSolved: solved })
      : module.mountGearPuzzle(board, { onSolved: solved });
    hint.hidden = !isRelaxed();
    overlay.hidden = false; onOpen(); reset.focus();
  }
  function solved() {
    awardBadge(shipId);
    const next = complete;
    closePuzzle();
    next?.(project);
  }
  reset.addEventListener("click", () => { active?.reset(); message.textContent = ""; });
  hint.addEventListener("click", () => { message.textContent = active?.hint() || ""; });
  skip.addEventListener("click", () => { const next = complete; const data = project; closePuzzle(); next?.(data); });
  close.addEventListener("click", closePuzzle);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !overlay.hidden) { event.preventDefault(); closePuzzle(); }
  });
  return { open, close: closePuzzle, isOpen: () => !overlay.hidden };
}
function button(label) { const element = document.createElement("button"); element.type = "button"; element.textContent = label; return element; }
