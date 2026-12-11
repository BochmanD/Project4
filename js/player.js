// Player physics and sprite selection; replace the sprite maps to swap character art.
import {
  getGroundHeight,
  isInWater,
  WATER_LEVEL,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from "./world.js";
import { drawSprite, PLAYER_SPRITE_SCALE } from "./sprites.js";
import { PALETTE } from "./palette.js";

const WIDTH = 24 * PLAYER_SPRITE_SCALE;
const HEIGHT = 32 * PLAYER_SPRITE_SCALE;
const WALK_ACCELERATION = 520;
const SWIM_ACCELERATION = 330;
const WALK_DRAG = 0.92;
const SWIM_DRAG = 0.94;
const MAX_WALK_SPEED = 82;
const MAX_SWIM_SPEED = 76;
const GRAVITY = 520;
const SUBMERGED_THRESHOLD = 12;
const SURFACE_CLEARANCE = 8;
const SHORELINE_END = 520;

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
    frame: 0,
    grounded: true,
    swimTime: 0,
    shoreWalking: false,
  };
}

export function updatePlayer(player, movement, deltaTime) {
  player.animationTime += deltaTime;
  const wasSwimming = player.mode === "swim";
  if (wasSwimming) player.swimTime += deltaTime;
  else player.swimTime = 0;
  if (Math.abs(player.velocityX) + Math.abs(player.velocityY) > 4) {
    player.frame = Math.floor(player.animationTime * 9) % 4;
  } else {
    player.frame = Math.floor(player.animationTime * 2) % 2;
  }
  if (!wasSwimming) {
    player.velocityX += movement.x * WALK_ACCELERATION * deltaTime;
    player.velocityX *= Math.pow(WALK_DRAG, deltaTime * 60);
    player.velocityX = clamp(player.velocityX, -MAX_WALK_SPEED, MAX_WALK_SPEED);
    player.velocityY += GRAVITY * deltaTime;
    if (movement.x !== 0) player.facing = Math.sign(movement.x);

    player.x += player.velocityX * deltaTime;
    player.y += player.velocityY * deltaTime;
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
  }

  player.x = clamp(player.x, 0, WORLD_WIDTH - WIDTH);
  player.y = clamp(player.y, 0, WORLD_HEIGHT - HEIGHT);
  resolveTerrainCollision(player);

  const centerX = player.x + WIDTH / 2;
  const feetY = player.y + HEIGHT;
  if (wasSwimming) {
    if (player.grounded && centerX < SHORELINE_END
      && (movement.x <= 0 || player.swimTime > 0.35)) {
      player.shoreWalking = true;
    }
    if (centerX >= SHORELINE_END) player.shoreWalking = false;
    player.mode = isInWater(centerX) && !player.shoreWalking ? "swim" : "walk";
  } else {
    if (player.shoreWalking && centerX < SHORELINE_END && player.grounded) {
      player.mode = "walk";
    } else {
      player.shoreWalking = false;
      player.mode = isInWater(centerX) && feetY >= WATER_LEVEL + SUBMERGED_THRESHOLD
        ? "swim"
        : "walk";
    }
  }
  resolveTerrainCollision(player);
}

export function drawPlayer(ctx, player, time) {
  const moving = Math.abs(player.velocityX) + Math.abs(player.velocityY) > 4;
  const frame = moving ? player.frame : player.frame % 2;
  const sprite = player.mode === "swim"
    ? `playerSwim${frame + 1}`
    : moving ? `playerWalk${frame + 1}` : `playerIdle${frame + 1}`;
  drawSprite(ctx, sprite, Math.round(player.x), Math.round(player.y), {
    scale: PLAYER_SPRITE_SCALE,
    flipX: player.facing < 0,
  });
  if (player.mode === "swim" && Math.floor(time * 3) % 2 === 0) {
    ctx.fillStyle = PALETTE.foam;
    ctx.fillRect(Math.round(player.x) - 5, Math.round(player.y) + 10, 2, 2);
    ctx.fillRect(Math.round(player.x) - 9, Math.round(player.y) + 17, 2, 2);
  }
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function resolveTerrainCollision(player) {
  const footPoints = [player.x + 2, player.x + WIDTH / 2, player.x + WIDTH - 2];
  const ground = Math.min(...footPoints.map(getGroundHeight));
  if (player.y + HEIGHT > ground) {
    player.y = ground - HEIGHT;
    player.velocityY = 0;
    player.grounded = true;
  } else {
    player.grounded = player.y + HEIGHT >= ground - 1;
  }

  if (player.mode === "swim" && player.y < WATER_LEVEL - HEIGHT + SURFACE_CLEARANCE) {
    player.y = WATER_LEVEL - HEIGHT + SURFACE_CLEARANCE;
    player.velocityY = Math.max(0, player.velocityY);
  }

  player.x = clamp(player.x, 0, WORLD_WIDTH - WIDTH);
  player.y = clamp(player.y, 0, WORLD_HEIGHT - HEIGHT);
  if (player.x === 0) player.velocityX = Math.max(0, player.velocityX);
  if (player.x === WORLD_WIDTH - WIDTH) player.velocityX = Math.min(0, player.velocityX);
  if (player.y === WORLD_HEIGHT - HEIGHT) player.velocityY = Math.min(0, player.velocityY);
}
