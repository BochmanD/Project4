// Keyboard controls are isolated here; touch input can be added to this API later.
const keys = new Set();
const movementKeys = new Set([
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  "w", "a", "s", "d", "W", "A", "S", "D",
]);

export function createInput() {
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", clearKeys);
  return {
    getMovement: () => ({
      x: Number(keys.has("ArrowRight") || keys.has("d") || keys.has("D"))
        - Number(keys.has("ArrowLeft") || keys.has("a") || keys.has("A")),
      y: Number(keys.has("ArrowDown") || keys.has("s") || keys.has("S"))
        - Number(keys.has("ArrowUp") || keys.has("w") || keys.has("W")),
    }),
    setTouchMovement: () => {},
  };
}

function handleKeyDown(event) {
  if (movementKeys.has(event.key)) {
    event.preventDefault();
    keys.add(event.key);
  }
}

function handleKeyUp(event) {
  keys.delete(event.key);
}

function clearKeys() {
  keys.clear();
}
