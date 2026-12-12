// Three clickable gears connect when each mesh faces its neighbor.
const START_ANGLES = [0, 3, 3];
const SOLUTION = [0, 0, 0];

export function mountGearPuzzle(container, { onSolved }) {
  let angles = [...START_ANGLES];
  const grid = document.createElement("div");
  grid.className = "gear-grid";
  grid.setAttribute("aria-label", "Rotate each gear until the chain connects");
  container.append(grid);
  function render() {
    grid.replaceChildren(...angles.map((angle, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gear-button";
      button.textContent = `⚙${["", "↻", "↻↻", "↻↻↻"][angle]}`;
      button.setAttribute("aria-label", `Gear ${index + 1}, rotate`);
      button.addEventListener("click", () => rotate(index));
      return button;
    }));
  }
  function rotate(index) {
    angles[index] = (angles[index] + 1) % 4;
    render();
    grid.children[index]?.focus();
    if (angles.every((angle, slot) => angle === SOLUTION[slot])) onSolved();
  }
  function handleKey(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== " ") return;
    const focused = document.activeElement;
    const index = [...grid.children].indexOf(focused);
    if (index < 0) return;
    event.preventDefault(); rotate(index);
  }
  container.addEventListener("keydown", handleKey);
  render();
  return {
    reset() { angles = [...START_ANGLES]; render(); },
    hint() { return "Turn the middle gear left once and the right gear left once."; },
    destroy() { container.removeEventListener("keydown", handleKey); grid.remove(); },
  };
}
