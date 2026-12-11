// Player physics and pixel sprite drawing live together for easy sprite replacement.
import { WORLD_WIDTH, WATER_SURFACE, isInWater, seabedAt } from "./world.js";

const WIDTH = 16;
const HEIGHT = 20;
const WALK_ACCELERATION = 520;
const SWIM_ACCELERATION = 330;
const WALK_DRAG = 0.78;
const SWIM_DRAG = 0.88;
const MAX_WALK_SPEED = 82;
const MAX_SWIM_SPEED = 76;
const GRAVITY = 520;

export function createPlayer() {
  return {
    x: 150,
    y: 198,
    width: WIDTH,
    height: HEIGHT,
    velocityX: 0,
    velocityY: 0,
    mode: "walk",
    facing: 1,
    animationTime: 0,
  };
}

export function updatePlayer(player, movement, deltaTime) {
  player.animationTime += deltaTime;
  player.mode = isInWater(player.x + WIDTH / 2) ? "swim" : "walk";

  if (player.mode === "walk") {
    player.velocityX += movement.x * WALK_ACCELERATION * deltaTime;
    player.velocityX *= Math.pow(WALK_DRAG, deltaTime * 60);
    player.velocityX = clamp(player.velocityX, -MAX_WALK_SPEED, MAX_WALK_SPEED);
    player.velocityY += GRAVITY * deltaTime;
    if (movement.x !== 0) player.facing = Math.sign(movement.x);

    player.x += player.velocityX * deltaTime;
    player.y += player.velocityY * deltaTime;
    if (player.x < 400 && player.y + HEIGHT >= 232) {
      player.y = 232 - HEIGHT;
      player.velocityY = 0;
    }
  } else {
    player.velocityX += movement.x * SWIM_ACCELERATION * deltaTime;
    player.velocityY += movement.y * SWIM_ACCELERATION * deltaTime;
    player.velocityX *= Math.pow(SWIM_DRAG, deltaTime * 60);
    player.velocityY *= Math.pow(SWIM_DRAG, deltaTime * 60);
    player.velocityX = clamp(player.velocityX, -MAX_SWIM_SPEED, MAX_SWIM_SPEED);
    player.velocityY = clamp(player.velocityY, -MAX_SWIM_SPEED, MAX_SWIM_SPEED);
    if (movement.x !== 0) player.facing = Math.sign(movement.x);

    player.x += player.velocityX * deltaTime;
    player.y += player.velocityY * deltaTime;
    player.y = clamp(player.y, WATER_SURFACE - HEIGHT + 3, seabedAt(player.x + WIDTH / 2) - HEIGHT - 2);
    if (player.y === WATER_SURFACE - HEIGHT + 3 || player.y + HEIGHT >= seabedAt(player.x + WIDTH / 2) - 2) {
      player.velocityY = 0;
    }
  }

  player.x = clamp(player.x, 0, WORLD_WIDTH - WIDTH);
  player.y = clamp(player.y, 0, 1380);
}

export function drawPlayer(ctx, player, time) {
  const x = Math.round(player.x);
  const y = Math.round(player.y);
  const swimming = player.mode === "swim";
  const kick = Math.sin(time * (swimming ? 10 : 8)) > 0 ? 2 : 0;
  const direction = player.facing;
  ctx.save();
  if (direction < 0) {
    ctx.translate(x + WIDTH, 0);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(x, 0);
  }

  if (swimming) {
    ctx.fillStyle = "#25394e";
    ctx.fillRect(1, y + 15 + kick, 6, 3);
    ctx.fillRect(8, y + 15 + (2 - kick), 6, 3);
  } else {
    ctx.fillStyle = "#26384c";
    ctx.fillRect(2, y + 16, 5, 4);
    ctx.fillRect(9, y + 16, 5, 4);
  }

  ctx.fillStyle = "#e84d67";
  ctx.fillRect(2, y + 12, 12, 5);
  ctx.fillStyle = "#ffcc67";
  ctx.fillRect(3, y + 7, 10, 6);
  ctx.fillStyle = "#efb98e";
  ctx.fillRect(4, y + 1, 8, 8);
  ctx.fillRect(2, y + 4, 2, 4);
  ctx.fillStyle = "#172b40";
  ctx.fillRect(3, y + 3, 10, 3);
  ctx.fillStyle = "#c6f6ed";
  ctx.fillRect(4, y + 6, 4, 2);
  ctx.fillRect(9, y + 6, 3, 2);
  ctx.fillStyle = "#172b40";
  ctx.fillRect(7, y + 6, 2, 1);

  if (swimming) {
    ctx.fillStyle = "#efb98e";
    ctx.fillRect(0, y + 9 + kick, 4, 3);
    ctx.fillRect(12, y + 9 + (2 - kick), 4, 3);
    drawBubbles(ctx, x, y, time);
  } else {
    ctx.fillStyle = "#efb98e";
    ctx.fillRect(0, y + 10 + kick, 3, 3);
    ctx.fillRect(13, y + 10 + (2 - kick), 3, 3);
  }
  ctx.restore();
}

function drawBubbles(ctx, x, y, time) {
  const rise = Math.floor(time * 12) % 8;
  ctx.strokeStyle = "#e0ffff";
  ctx.strokeRect(x - 5, y + 8 - rise, 2, 2);
  if (rise > 3) ctx.strokeRect(x - 9, y + 12 - (rise - 3), 2, 2);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
