// Smoothly tracks the player and stays inside the world.
export function createCamera(worldWidth, worldHeight, viewWidth, viewHeight) {
  return { x: 0, y: 0, worldWidth, worldHeight, viewWidth, viewHeight };
}

export function updateCamera(camera, target, deltaTime) {
  const desiredX = target.x + target.width / 2 - camera.viewWidth / 2;
  const desiredY = target.y + target.height / 2 - camera.viewHeight / 2;
  const easing = 1 - Math.exp(-5 * deltaTime);
  camera.x += (desiredX - camera.x) * easing;
  camera.y += (desiredY - camera.y) * easing;
  camera.x = clamp(camera.x, 0, camera.worldWidth - camera.viewWidth);
  camera.y = clamp(camera.y, 0, camera.worldHeight - camera.viewHeight);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
