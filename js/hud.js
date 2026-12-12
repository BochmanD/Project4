// Small canvas HUD for current depth and the zone under the player.
import { getGroundHeight, getZoneAt, WATER_SURFACE } from "./world.js";
import { PALETTE } from "./palette.js";

export function drawHud(
  ctx,
  player,
  oxygen,
  checkpoints,
  showDebug = false,
  infoSpots = null,
  chests = null,
  ships = null,
) {
  const zone = getZoneAt(player.x + player.width / 2, player.y + player.height / 2);
  const depth = Math.max(0, Math.round((player.y + player.height - WATER_SURFACE) / 10));
  ctx.fillStyle = withAlpha(PALETTE.outline, 0.88);
  ctx.fillRect(6, 6, 230, 45);
  ctx.fillStyle = PALETTE.cloud;
  ctx.font = "7px monospace";
  ctx.textBaseline = "top";
  ctx.fillText(`${zone.name}`, 11, 10);
  ctx.fillText(`Depth: ${depth} m`, 11, 20);
  ctx.fillText(`Max: ${checkpoints.maxDepth} m`, 11, 29);
  if (infoSpots) {
    ctx.fillText(
      `Spots ${infoSpots.discoveredCount}/${infoSpots.totalCount}`,
      11,
      39,
    );
    if (chests) {
      ctx.fillText(`Chests ${chests.openedCount}/${chests.totalCount}`, 75, 39);
    }
    if (ships) ctx.fillText(`Ships ${ships.visitedCount}/${ships.totalCount}`, 145, 39);
  }

  if (showDebug) drawDebug(ctx, player);
  if (player.mode === "swim") drawOxygen(ctx, oxygen);
  const message = infoSpots?.notification || oxygen.notice || checkpoints.notification;
  const messageTime = infoSpots?.notification
    ? infoSpots.notificationTime
    : oxygen.notice ? oxygen.noticeTime : checkpoints.notificationTime;
  if (message && messageTime > 0) drawNotice(ctx, message);
}

function drawDebug(ctx, player) {
  const x = player.x + player.width / 2;
  ctx.fillStyle = withAlpha(PALETTE.outline, 0.88);
  ctx.fillRect(6, 54, 176, 14);
  ctx.fillStyle = PALETTE.cloud;
  ctx.font = "7px monospace";
  ctx.fillText(
    `x:${Math.round(x)} y:${Math.round(player.y)} g:${getGroundHeight(x)} ${player.mode}`,
    11,
    58,
  );
}

function drawOxygen(ctx, oxygen) {
  const x = 338;
  const y = 8;
  const width = 134;
  const low = oxygen.amount <= 25 && !oxygen.relaxed;
  ctx.fillStyle = withAlpha(PALETTE.outline, 0.9);
  ctx.fillRect(x - 5, y - 3, 141, 34);
  ctx.fillStyle = PALETTE.cloud;
  ctx.font = "7px monospace";
  ctx.fillText(oxygen.relaxed ? "OXYGEN  RELAXED" : "OXYGEN", x, y);
  ctx.fillStyle = PALETTE.shadow;
  ctx.fillRect(x, y + 11, width, 8);
  const flash = Math.floor(oxygen.clock * 7) % 2 === 0;
  ctx.fillStyle = low && flash ? PALETTE.coralLight : PALETTE.oceanLight;
  ctx.fillRect(x + 1, y + 12, Math.round((width - 2) * oxygen.amount / 100), 6);
  if (low && flash) {
    ctx.fillStyle = PALETTE.coralLight;
    ctx.fillText("LOW OXYGEN", x, y + 22);
  }
}

function drawNotice(ctx, message) {
  ctx.font = "8px monospace";
  const width = Math.min(300, Math.ceil(ctx.measureText(message).width) + 18);
  const x = Math.round((480 - width) / 2);
  ctx.fillStyle = withAlpha(PALETTE.outline, 0.92);
  ctx.fillRect(x, 242, width, 19);
  ctx.fillStyle = PALETTE.cloud;
  ctx.fillText(message, x + 9, 248);
}

function withAlpha(hex, alpha) {
  const red = Number.parseInt(hex.slice(1, 3), 16);
  const green = Number.parseInt(hex.slice(3, 5), 16);
  const blue = Number.parseInt(hex.slice(5, 7), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}
