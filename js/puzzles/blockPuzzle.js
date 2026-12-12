// Small sliding-block puzzle with a fixed, solvable shuffle and reset state.
const SOLVED = [1, 2, 3, 4, 5, 6, 7, 8, 0];
const START = [1, 2, 3, 4, 5, 6, 0, 7, 8];

export function mountBlockPuzzle(container, { onSolved }) {
  let board = [...START];
  const grid = document.createElement("div");
  grid.className = "puzzle-grid";
  grid.setAttribute("aria-label", "Arrange the blocks from 1 to 8");
  container.append(grid);
  function render() {
    grid.replaceChildren(...board.map((value, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = value ? String(value) : "·";
      button.setAttribute("aria-label", value ? `Block ${value}` : "Empty space");
      button.disabled = value === 0;
      button.addEventListener("click", () => move(index));
      return button;
    }));
  }
  function move(index) {
    const empty = board.indexOf(0);
    if (Math.abs(index % 3 - empty % 3) + Math.abs(Math.floor(index / 3) - Math.floor(empty / 3)) !== 1) return;
    [board[index], board[empty]] = [board[empty], board[index]];
    render();
    grid.children[empty]?.focus();
    if (board.every((value, slot) => value === SOLVED[slot])) onSolved();
  }
  function handleKey(event) {
    const empty = board.indexOf(0);
    const delta = { ArrowUp: 3, ArrowDown: -3, ArrowLeft: 1, ArrowRight: -1 }[event.key];
    if (delta === undefined) return;
    const target = empty + delta;
    if (target < 0 || target >= board.length) return;
    if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && Math.floor(target / 3) !== Math.floor(empty / 3)) return;
    event.preventDefault(); move(target);
  }
  container.addEventListener("keydown", handleKey);
  render();
  return {
    reset() { board = [...START]; render(); },
    hint() { return "Move block 7 left into the empty space, then move block 8 left."; },
    destroy() { container.removeEventListener("keydown", handleKey); grid.remove(); },
  };
}
