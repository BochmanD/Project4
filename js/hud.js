// Small canvas HUD for current depth and the zone under the player.
import { getZoneAt, WATER_SURFACE } from "./world.js";
import { PALETTE } from "./palette.js";

export function drawHud(ctx, player) {
  const zone = getZoneAt(player.x + player.width / 2, player.y + player.height / 2);
  const depth = Math.max(0, Math.round((player.y + player.height - WATER_SURFACE) / 10));
  ctx.fillStyle = withAlpha(PALETTE.outline, 0.88);
  ctx.fillRect(6, 6, 100, 25);
  ctx.fillStyle = PALETTE.cloud;
  ctx.font = "7px monospace";
  ctx.textBaseline = "top";
  ctx.fillText(`${zone.name}`, 11, 10);
  ctx.fillText(`Depth: ${depth} m`, 11, 20);
}

function withAlpha(hex, alpha) {
  const red = Number.parseInt(hex.slice(1, 3), 16);
  const green = Number.parseInt(hex.slice(3, 5), 16);
  const blue = Number.parseInt(hex.slice(5, 7), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}
