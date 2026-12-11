// Smoothly tracks the player and stays inside the world.
export function createCamera(worldWidth, worldHeight, viewWidth, viewHeight) {
  return { x: 0, y: 0, worldWidth, worldHeight, viewWidth, viewHeight };
}

export function updateCamera(camera, target, deltaTime) {
  const maxX = Math.max(0, camera.worldWidth - camera.viewWidth);
  const maxY = Math.max(0, camera.worldHeight - camera.viewHeight);
  const rawX = target.x + target.width / 2 - camera.viewWidth / 2;
  const rawY = target.y + target.height / 2 - camera.viewHeight / 2;
  const desiredX = clamp(rawX, 0, maxX);
  const desiredY = clamp(rawY, 0, maxY);
  const easing = 1 - Math.exp(-5 * deltaTime);
  camera.x = rawX <= 0 ? 0
    : rawX >= maxX ? maxX
      : Math.round(camera.x + (desiredX - camera.x) * easing);
  camera.y = rawY <= 0 ? 0
    : rawY >= maxY ? maxY
      : Math.round(camera.y + (desiredY - camera.y) * easing);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
