// Oxygen drain, refill, warning, and gentle checkpoint recovery.
import { bubbleVents, getGroundHeight, WATER_LEVEL, WORLD_HEIGHT, WORLD_WIDTH } from "./world.js";

const MAX_OXYGEN = 100;
const OXYGEN_DRAIN_PER_SECOND = 3.2;
const OXYGEN_REFILL_PER_SECOND = 42;
const RECOVERY_DURATION = 2.1;
const SURFACE_REFILL_DEPTH = 22;
const PLAYER_WIDTH = 24;
const PLAYER_HEIGHT = 32;
const RELAXED_STORAGE_KEY = "ocean-explorer-relaxed";

export function createOxygenState() {
  let relaxed = false;
  try {
    relaxed = window.localStorage.getItem(RELAXED_STORAGE_KEY) === "true";
  } catch {
    relaxed = false;
  }
  return {
    amount: MAX_OXYGEN,
    clock: 0,
    relaxed,
    recovering: null,
    notice: "",
    noticeTime: 0,
    lastVentId: "",
  };
}

export function setRelaxedMode(state, enabled) {
  state.relaxed = enabled;
  try {
    window.localStorage.setItem(RELAXED_STORAGE_KEY, String(enabled));
  } catch {
    // The setting remains active until this page is closed.
  }
}

export function updateOxygen(state, player, checkpoint, deltaTime) {
  state.clock += deltaTime;
  state.noticeTime = Math.max(0, state.noticeTime - deltaTime);
  if (state.noticeTime === 0) state.notice = "";

  if (state.recovering) {
    updateRecovery(state, player, deltaTime);
    return;
  }

  const vent = findNearbyVent(player);
  if (vent) {
    state.amount = MAX_OXYGEN;
    if (vent.id !== state.lastVentId) showNotice(state, "Bubble vent refilled your oxygen!");
    state.lastVentId = vent.id;
  } else {
    state.lastVentId = "";
    const nearSurface = player.y + PLAYER_HEIGHT <= WATER_LEVEL + SURFACE_REFILL_DEPTH;
    if (player.mode !== "swim" || nearSurface) {
      state.amount = Math.min(MAX_OXYGEN, state.amount + OXYGEN_REFILL_PER_SECOND * deltaTime);
    } else if (!state.relaxed) {
      state.amount = Math.max(0, state.amount - OXYGEN_DRAIN_PER_SECOND * deltaTime);
    }
  }

  if (state.amount === 0 && !state.relaxed) {
    state.recovering = {
      elapsed: 0,
      startX: player.x,
      startY: player.y,
      checkpoint,
    };
    player.velocityX = 0;
    player.velocityY = 0;
  }
}

function updateRecovery(state, player, deltaTime) {
  const recovery = state.recovering;
  recovery.elapsed = Math.min(RECOVERY_DURATION, recovery.elapsed + deltaTime);
  if (RECOVERY_DURATION - recovery.elapsed < 1e-7) recovery.elapsed = RECOVERY_DURATION;
  const progress = recovery.elapsed / RECOVERY_DURATION;
  const eased = progress * progress * (3 - 2 * progress);
  const target = recovery.checkpoint;
  player.x = recovery.startX + (target.x - recovery.startX) * eased;
  player.y = recovery.startY + (target.y - recovery.startY) * eased
    - Math.sin(progress * Math.PI) * 12;
  const ground = Math.min(
    getGroundHeight(player.x + 2),
    getGroundHeight(player.x + PLAYER_WIDTH / 2),
    getGroundHeight(player.x + PLAYER_WIDTH - 2),
  );
  player.x = Math.max(0, Math.min(WORLD_WIDTH - PLAYER_WIDTH, player.x));
  player.y = Math.max(0, Math.min(WORLD_HEIGHT - PLAYER_HEIGHT, player.y));
  if (player.y + PLAYER_HEIGHT > ground) player.y = ground - PLAYER_HEIGHT;
  player.velocityX = 0;
  player.velocityY = 0;
  player.opacity = progress < 0.3
    ? 1 - progress / 0.3
    : progress > 0.72 ? (progress - 0.72) / 0.28 : 0;
  player.mode = progress >= 1 ? target.spawnMode : "swim";

  if (progress < 1) return;
  player.x = target.x;
  player.y = target.y;
  player.mode = target.spawnMode;
  player.opacity = 1;
  state.amount = MAX_OXYGEN;
  state.recovering = null;
  showNotice(state, "You floated back up, try again!");
}

function findNearbyVent(player) {
  if (player.mode !== "swim") return undefined;
  const x = player.x + PLAYER_WIDTH / 2;
  const y = player.y + PLAYER_HEIGHT / 2;
  return bubbleVents.find((vent) => Math.hypot(x - vent.x, y - vent.y) <= vent.radius);
}

function showNotice(state, message) {
  state.notice = message;
  state.noticeTime = 2.5;
}
