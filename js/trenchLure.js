// Friendly, terrain-anchored anglerfish lure and GitHub repository card.
import { getGroundHeight } from "./world.js";
import { drawSprite } from "./sprites.js";
import { PALETTE } from "./palette.js";

const LURE_X = 2740;
const LURE_HEIGHT_ABOVE_GROUND = 130;
const INTERACTION_RADIUS = 44;
const FISH_SCALE = 2;
const FISH_WIDTH = 28;
const FISH_HEIGHT = 16;
const LURE_OFFSET_X = 12;
const LURE_OFFSET_Y = -21;
const BADGE_ID = "lantern-keeper";
const TITLE = "A Friendly Anglerfish";
const BUTTON_LABEL = "Open GitHub repo";

const LURE = {
  x: LURE_X,
  y: getGroundHeight(LURE_X) - LURE_HEIGHT_ABOVE_GROUND,
  hitRadius: 36,
};

export function createTrenchLure(content, infoCard, awardBadge = () => {}) {
  if (!infoCard) throw new Error("The anglerfish needs the info card system.");
  const intro = typeof content?.anglerfishIntro === "string"
    ? content.anglerfishIntro
    : "TODO: Add an introduction for the friendly anglerfish.";
  const repoUrl = typeof content?.githubRepoUrl === "string"
    ? content.githubRepoUrl
    : "";

  function draw(ctx, player, time) {
    const bob = Math.sin(time * 1.25) * 1.5;
    const lurePulse = (Math.sin(time * 2.1) + 1) / 2;
    const fishY = LURE.y + bob;
    const lureX = LURE.x + LURE_OFFSET_X;
    const lureY = fishY + LURE_OFFSET_Y + Math.sin(time * 1.7) * 1.5;
    const nearby = isNearby(player);

    ctx.save();
    ctx.globalAlpha = 0.2 + lurePulse * 0.16;
    ctx.fillStyle = PALETTE.planktonGlow;
    const glowSize = 8 + Math.round(lurePulse * 4);
    ctx.fillRect(Math.round(lureX - glowSize / 2), Math.round(lureY - glowSize / 2), glowSize, glowSize);
    ctx.restore();

    drawSprite(ctx, "anglerfish", LURE.x - FISH_WIDTH, fishY - FISH_HEIGHT, { scale: FISH_SCALE });
    drawSprite(ctx, "anglerfishLure", lureX - 2, lureY - 2, { scale: 1 + Math.round(lurePulse) });
    if (nearby) drawPrompt(ctx, LURE, bob);
  }

  function openNearby(player) {
    if (infoCard.isOpen() || !isNearby(player)) return false;
    return openCard();
  }

  function openAt(x, y) {
    if (infoCard.isOpen() || Math.hypot(LURE.x - x, LURE.y - y) > LURE.hitRadius) return false;
    return openCard();
  }

  function openCard() {
    infoCard.open({
      title: TITLE,
      blurb: intro,
      action: {
        label: BUTTON_LABEL,
        href: repoUrl,
        onClick: () => awardBadge(BADGE_ID),
      },
    });
    if (!infoCard.isOpen()) return false;
    awardBadge(BADGE_ID);
    return true;
  }

  return { draw, openNearby, openAt };
}

function isNearby(player) {
  const playerX = player.x + player.width / 2;
  const playerY = player.y + player.height / 2;
  return Math.hypot(LURE.x - playerX, LURE.y - playerY) <= INTERACTION_RADIUS;
}

function drawPrompt(ctx, spot, bob) {
  const x = Math.round(spot.x);
  const y = Math.round(spot.y + bob - 26);
  ctx.fillStyle = PALETTE.outline;
  ctx.fillRect(x - 7, y, 14, 12);
  ctx.fillStyle = PALETTE.cloud;
  ctx.font = "8px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("E", x, y + 1);
  ctx.textAlign = "left";
}
