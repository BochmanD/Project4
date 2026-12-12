// Initializes crisp pixel scaling and advances the game at a fixed 60 Hz.
import { createCamera, updateCamera } from "./camera.js";
import { createInput } from "./input.js";
import { drawHud } from "./hud.js";
import { createPlayer, drawPlayer, updatePlayer } from "./player.js";
import { createCheckpointState, updateCheckpoints } from "./checkpoints.js";
import { createOxygenState, setRelaxedMode, updateOxygen } from "./oxygen.js";
import {
  drawWorld,
  getAmbientDarkness,
  updateWorld,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from "./world.js";

const VIEW_WIDTH = 480;
const VIEW_HEIGHT = 270;
const FIXED_STEP = 1 / 60;
const MAX_FRAME_TIME = 0.25;
const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");
const checkpointState = createCheckpointState();
const oxygenState = createOxygenState();
const player = createPlayer(checkpointState.checkpoint);
const input = createInput();
let infoCard = null;
let badges = null;
let infoSpots = null;
let chests = null;
let content = null;
let projectPanel = null;
let ships = null;
let puzzleHost = null;
let trenchLure = null;
let chessNpc = null;

try {
  const { createInfoCard } = await import("./infoCard.js");
  infoCard = createInfoCard({
    onOpen: () => input.setBlocked(true),
    onClose: () => input.setBlocked(false),
  });
} catch (error) {
  console.error("Info card initialization failed; info interactions are disabled.", error);
}

try {
  const { createBadges } = await import("./badges.js");
  badges = createBadges({
    onOpen: () => input.setBlocked(true),
    onClose: () => input.setBlocked(false),
    canOpen: () => !infoCard?.isOpen(),
  });
} catch (error) {
  console.error("Badge system initialization failed; badges are disabled.", error);
}

try {
  const contentResponse = await fetch(new URL("../data/content.json", import.meta.url));
  if (!contentResponse.ok) {
    throw new Error(`Could not load data/content.json (${contentResponse.status}).`);
  }
  content = await contentResponse.json();
} catch (error) {
  console.error("Could not load or parse data/content.json; info spots and chests are disabled.", error);
}

if (content && infoCard) {
  try {
    const { createProjectPanel } = await import("./projectPanel.js");
    projectPanel = createProjectPanel({
      onOpen: () => input.setBlocked(true),
      onClose: () => input.setBlocked(false),
    });
  } catch (error) {
    console.error("Project panel initialization failed; project interactions are disabled.", error);
  }
  try {
    const { createPuzzleHost } = await import("./puzzles/puzzleHost.js");
    puzzleHost = createPuzzleHost({
      onOpen: () => input.setBlocked(true),
      onClose: () => input.setBlocked(false),
      awardBadge: (id) => badges?.awardBadge(id),
      isRelaxed: () => oxygenState.relaxed,
    });
  } catch (error) {
    console.error("Puzzle host initialization failed; project puzzles are disabled.", error);
  }
  try {
    const { createInfoSpots } = await import("./infospots.js");
    infoSpots = createInfoSpots(content, infoCard);
  } catch (error) {
    console.error("Info spot initialization failed; info spots are disabled.", error);
  }

  try {
    const { createChests } = await import("./chests.js");
    chests = createChests(content.funFacts, infoCard);
  } catch (error) {
    console.error("Chest initialization failed; chests are disabled.", error);
  }
  if (projectPanel) {
    try {
      const { createShips } = await import("./ships.js");
      ships = createShips(content.projects || [], projectPanel, puzzleHost, badges);
    } catch (error) {
      console.error("Ship initialization failed; project ship interactions are disabled.", error);
    }
  }
  try {
    const { createTrenchLure } = await import("./trenchLure.js");
    trenchLure = createTrenchLure(
      content.trench,
      infoCard,
      (badgeId) => badges?.awardBadge(badgeId),
    );
  } catch (error) {
    console.error("Trench lure initialization failed; the anglerfish is disabled.", error);
  }
  try {
    const { createChessNpc } = await import("./chessNpc.js");
    chessNpc = createChessNpc(content.island, infoCard, {
      onChessOpen: () => input.setBlocked(true),
      onChessClose: () => input.setBlocked(false),
    });
  } catch (error) {
    console.error("Chess NPC initialization failed; island dialogue is disabled.", error);
  }
}
const camera = createCamera(WORLD_WIDTH, WORLD_HEIGHT, VIEW_WIDTH, VIEW_HEIGHT);
const relaxedButton = document.querySelector("#relaxed-mode");
let previousTime = null;
let accumulator = 0;
let elapsed = 0;
let showDebug = false;

if (!context) {
  throw new Error("This browser does not support the canvas 2D context.");
}

syncRelaxedButton();
relaxedButton.addEventListener("click", () => {
  setRelaxedMode(oxygenState, !oxygenState.relaxed);
  syncRelaxedButton();
});
context.imageSmoothingEnabled = false;
resizeCanvas();
window.addEventListener("resize", resizeCanvas);
window.addEventListener("keydown", (event) => {
  if (event.key === "F3") {
    event.preventDefault();
    showDebug = !showDebug;
    return;
  }
  if (event.key.toLowerCase() === "b" && !infoCard?.isOpen()) return;
  if (!isOverlayOpen() && ["e", "E", "Enter"].includes(event.key)) {
    if (chessNpc?.openNearby(player) || trenchLure?.openNearby(player) || ships?.openNearby(player)
      || chests?.openNearby(player) || infoSpots?.openNearby(player)) event.preventDefault();
  }
});
canvas.addEventListener("pointerdown", (event) => {
  if (isOverlayOpen()) return;
  const bounds = canvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const worldX = (event.clientX - bounds.left) * VIEW_WIDTH / bounds.width + camera.x;
  const worldY = (event.clientY - bounds.top) * VIEW_HEIGHT / bounds.height + camera.y;
  if (chessNpc?.openAt(worldX, worldY) || trenchLure?.openAt(worldX, worldY) || ships?.openAt(worldX, worldY)
    || chests?.openAt(worldX, worldY) || infoSpots?.openAt(worldX, worldY)) event.preventDefault();
});

function frame(timestamp) {
  if (previousTime === null) previousTime = timestamp;
  accumulator += Math.min((timestamp - previousTime) / 1000, MAX_FRAME_TIME);
  previousTime = timestamp;
  while (accumulator >= FIXED_STEP) {
    if (!isOverlayOpen()) {
      if (!oxygenState.recovering) {
        updatePlayer(player, input.getMovement(), FIXED_STEP);
        updateCheckpoints(checkpointState, player, FIXED_STEP);
      }
      updateOxygen(oxygenState, player, checkpointState.checkpoint, FIXED_STEP);
    }
    infoSpots?.update(player, FIXED_STEP);
    chessNpc?.update(FIXED_STEP);
    badges?.syncProgress(
      infoSpots?.getProgress() ?? { discoveredSpotIds: [], completedZoneIds: [] },
      chests?.getProgress() ?? { openedChestIds: [] },
    );
    badges?.update(FIXED_STEP);
    updateCamera(camera, player, FIXED_STEP);
    updateWorld(FIXED_STEP, camera);
    elapsed += FIXED_STEP;
    accumulator -= FIXED_STEP;
  }

  context.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  context.imageSmoothingEnabled = false;
  drawWorld(
    context,
    camera,
    elapsed,
    getAmbientDarkness(player.x + player.width / 2),
    checkpointState.checkpoint.id,
  );
  context.save();
  context.translate(-Math.round(camera.x), -Math.round(camera.y));
  infoSpots?.draw(context, player, elapsed);
  chests?.draw(context, player, elapsed);
  ships?.draw(context, player);
  trenchLure?.draw(context, player, elapsed);
  chessNpc?.draw(context, player);
  drawPlayer(context, player, elapsed);
  context.restore();
  drawHud(
    context,
    player,
    oxygenState,
    checkpointState,
    showDebug,
    infoSpots?.getStatus(),
    chests?.getStatus(),
    ships?.getStatus(),
  );
  requestAnimationFrame(frame);
}

function isOverlayOpen() {
  return Boolean(infoCard?.isOpen() || projectPanel?.isOpen() || puzzleHost?.isOpen()
    || chessNpc?.isChessActive() || badges?.isPanelOpen());
}

function syncRelaxedButton() {
  relaxedButton.setAttribute("aria-pressed", String(oxygenState.relaxed));
  relaxedButton.textContent = `Relaxed mode: ${oxygenState.relaxed ? "On" : "Off"}`;
}

function resizeCanvas() {
  const shell = canvas.parentElement;
  const ratio = window.devicePixelRatio || 1;
  const style = window.getComputedStyle(shell);
  const horizontalPadding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
  const verticalPadding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
  const availableWidth = (shell.clientWidth - horizontalPadding) * ratio;
  const availableHeight = (shell.clientHeight - verticalPadding) * ratio;
  const fitScale = Math.min(availableWidth / VIEW_WIDTH, availableHeight / VIEW_HEIGHT);
  const pixelScale = fitScale >= 1 ? Math.floor(fitScale) : fitScale;
  canvas.style.width = `${VIEW_WIDTH * pixelScale / ratio}px`;
  canvas.style.height = `${VIEW_HEIGHT * pixelScale / ratio}px`;
}

requestAnimationFrame(frame);
