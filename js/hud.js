// Small canvas HUD for current depth and the zone under the player.
import { getZoneAt, WATER_SURFACE } from "./world.js";

export function drawHud(ctx, player) {
  const zone = getZoneAt(player.x + player.width / 2, player.y + player.height / 2);
  const depth = Math.max(0, Math.round((player.y + player.height - WATER_SURFACE) / 10));
  ctx.fillStyle = "#081d2ddd";
  ctx.fillRect(6, 6, 100, 25);
  ctx.fillStyle = "#f7f3dc";
  ctx.font = "7px monospace";
  ctx.textBaseline = "top";
  ctx.fillText(`${zone.name}`, 11, 10);
  ctx.fillText(`Depth: ${depth} m`, 11, 20);
}
