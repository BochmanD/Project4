// Friendly island chess NPC with a dialogue-only challenge card.
import { getGroundHeight, ISLAND_FEATURES } from "./world.js";
import { drawSprite } from "./sprites.js";
import { PALETTE } from "./palette.js";

const INTERACTION_RADIUS = 46;
const HIT_RADIUS = 24;
const NPC_WIDTH = 32;
const NPC_HEIGHT = 32;
const TOAST_DURATION = 2.4;
const FALLBACK_NAME = "TODO: Island chess player";
const FALLBACK_DIALOGUE = ["TODO: A friendly chess challenge awaits."];

export function createChessNpc(islandContent, infoCard, {
  onChessOpen = () => {},
  onChessClose = () => {},
} = {}) {
  if (!infoCard) throw new Error("The chess NPC needs the shared info card.");
  const host = document.querySelector(".game-shell");
  if (!host) throw new Error("The chess NPC needs a .game-shell container.");
  const toast = document.createElement("div");
  toast.className = "chess-toast";
  toast.hidden = true;
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  host.append(toast);
  let toastRemaining = 0;
  let chessHostModule = null;
  let chessHost = null;
  let chessHostLoading = false;

  function update(deltaTime) {
    toastRemaining = Math.max(0, toastRemaining - deltaTime);
    toast.hidden = toastRemaining === 0;
  }

  function draw(ctx, player) {
    const x = ISLAND_FEATURES.npcX;
    const y = getGroundHeight(x) - NPC_HEIGHT;
    drawSprite(ctx, "chessNpc", x, y, { scale: 2 });
    if (findNearby(player)) drawPrompt(ctx, x + NPC_WIDTH / 2, y - 14);
  }

  function openNearby(player) {
    if (infoCard.isOpen()) return false;
    return findNearby(player) ? openCard() : false;
  }

  function openAt(x, y) {
    if (infoCard.isOpen()) return false;
    const npcX = ISLAND_FEATURES.npcX + NPC_WIDTH / 2;
    const npcY = getGroundHeight(ISLAND_FEATURES.npcX) - NPC_HEIGHT / 2;
    return Math.hypot(x - npcX, y - npcY) <= HIT_RADIUS ? openCard() : false;
  }

  function openCard() {
    const lines = Array.isArray(islandContent?.dialogueLines)
      ? islandContent.dialogueLines.filter((line) => typeof line === "string")
      : FALLBACK_DIALOGUE;
    infoCard.open({
      title: typeof islandContent?.npcName === "string" ? islandContent.npcName : FALLBACK_NAME,
      blurb: lines.join("\n\n"),
      actions: [
        { label: "Play chess", onClick: openChess },
        { label: "Maybe later", onClick: () => infoCard.close() },
      ],
    });
    return infoCard.isOpen();
  }

  async function openChess() {
    infoCard.close();
    if (chessHost?.isOpen() || chessHostLoading) return;
    chessHostLoading = true;
    onChessOpen();
    try {
      chessHostModule ??= await import("./chess/chessHost.js");
      chessHost ??= chessHostModule.createChessHost({
        onOpen: onChessOpen,
        onClose: onChessClose,
      });
      chessHost.open();
    } catch (error) {
      console.error("Chess could not load; the game remains available.", error);
      onChessClose();
      toast.textContent = "Chess could not load, you can skip it";
      toast.hidden = false;
      toastRemaining = TOAST_DURATION;
    } finally {
      chessHostLoading = false;
    }
  }

  function isChessActive() {
    return chessHostLoading || Boolean(chessHost?.isOpen());
  }

  return { update, draw, openNearby, openAt, isChessActive };
}

function findNearby(player) {
  const x = ISLAND_FEATURES.npcX + NPC_WIDTH / 2;
  const y = getGroundHeight(ISLAND_FEATURES.npcX) - NPC_HEIGHT / 2;
  const playerX = player.x + player.width / 2;
  const playerY = player.y + player.height / 2;
  return Math.hypot(x - playerX, y - playerY) <= INTERACTION_RADIUS;
}

function drawPrompt(ctx, x, y) {
  const promptX = Math.round(x);
  const promptY = Math.round(y);
  ctx.fillStyle = PALETTE.outline;
  ctx.fillRect(promptX - 7, promptY - 1, 14, 12);
  ctx.fillStyle = PALETTE.cloud;
  ctx.font = "8px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("E", promptX, promptY);
  ctx.textAlign = "left";
}
