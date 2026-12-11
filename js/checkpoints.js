// Checkpoint activation and progress persistence with storage-safe fallbacks.
import { checkpoints, WATER_LEVEL } from "./world.js";

const STORAGE_KEY = "ocean-explorer-progress";
const PLAYER_WIDTH = 24;
const PLAYER_HEIGHT = 32;

export function createCheckpointState() {
  let saved = {};
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    if (stored && typeof stored === "object" && !Array.isArray(stored)) saved = stored;
  } catch {
    saved = {};
  }
  const state = {
    checkpoint: checkpoints[0],
    maxDepth: Number.isFinite(saved.maxDepth) ? Math.max(0, saved.maxDepth) : 0,
    notification: "",
    notificationTime: 0,
  };
  saveProgress(state, true);
  return state;
}

export function updateCheckpoints(state, player, deltaTime) {
  state.notificationTime = Math.max(0, state.notificationTime - deltaTime);
  if (state.notificationTime === 0) state.notification = "";

  const depth = Math.max(0, Math.floor((player.y + PLAYER_HEIGHT - WATER_LEVEL) / 10));
  if (depth > state.maxDepth) {
    state.maxDepth = depth;
    saveProgress(state);
  }

  const centerX = player.x + PLAYER_WIDTH / 2;
  const centerY = player.y + PLAYER_HEIGHT / 2;
  const reached = checkpoints.find((point) =>
    point.id !== state.checkpoint.id
      && Math.hypot(centerX - (point.x + PLAYER_WIDTH / 2), centerY - (point.y + PLAYER_HEIGHT / 2)) <= point.radius,
  );
  if (!reached) return false;

  state.checkpoint = reached;
  state.notification = "Checkpoint saved";
  state.notificationTime = 2.2;
  saveProgress(state);
  return true;
}

function saveProgress(state, resetCheckpoint = false) {
  try {
    let saved = {};
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    if (stored && typeof stored === "object" && !Array.isArray(stored)) saved = stored;
    saved.maxDepth = state.maxDepth;
    if (resetCheckpoint) saved.checkpointId = checkpoints[0].id;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Progress remains available for the current page even if storage is blocked.
  }
}
