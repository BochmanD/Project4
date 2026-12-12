// Terrain-aware project ships and persistent visit progress.
import { getGroundHeight } from "./world.js";
import { drawSprite } from "./sprites.js";
import { PALETTE } from "./palette.js";

const STORAGE_KEY = "ocean-explorer-visited-ships";
const INTERACTION_RADIUS = 48;
const SHIPS = [
  { id: "ship-1", projectId: "project-1", x: 2310, sprite: "projectShip1" },
  { id: "ship-2", projectId: "project-2", x: 2470, sprite: "projectShip2" },
  { id: "ship-3", projectId: "project-3", x: 2630, sprite: "projectShip3" },
].map((ship) => ({ ...ship, y: getGroundHeight(ship.x) - 28 }));

export function createShips(projects, projectPanel, puzzleHost, badges) {
  const byId = new Map(projects.map((project) => [project.id, project]));
  const visited = new Set(readVisited().filter((id) => SHIPS.some((ship) => ship.id === id)));

  function draw(ctx, player) {
    const nearby = findNearby(player);
    for (const ship of SHIPS) {
      drawSprite(ctx, ship.sprite, ship.x - 20, ship.y - 9);
      if (nearby?.id === ship.id) drawPrompt(ctx, ship);
    }
  }

  function openNearby(player) {
    const ship = findNearby(player);
    return ship ? openShip(ship) : false;
  }

  function openAt(x, y) {
    const ship = SHIPS.map((candidate) => ({ candidate, distance: Math.hypot(candidate.x - x, candidate.y - y) }))
      .filter(({ candidate, distance }) => distance < 26)
      .sort((a, b) => a.distance - b.distance)[0]?.candidate;
    return ship ? openShip(ship) : false;
  }

  function openShip(ship) {
    const project = byId.get(ship.projectId);
    if (!project) throw new Error(`Missing project content: ${ship.projectId}`);
    if (!visited.has(ship.id)) {
      visited.add(ship.id);
      saveVisited(visited);
    }
    if (ship.id === "ship-1") {
      badges?.awardBadge("ship-1");
      projectPanel.open(project);
    } else if (puzzleHost) {
      puzzleHost.open(ship.id, project, () => projectPanel.open(project))
        .catch((error) => console.error(`Could not open ${ship.id} puzzle.`, error));
    } else {
      projectPanel.open(project);
    }
    return true;
  }

  return {
    draw, openNearby, openAt,
    getStatus: () => ({ visitedCount: visited.size, totalCount: SHIPS.length }),
  };
}

function findNearby(player) {
  const x = player.x + player.width / 2;
  const y = player.y + player.height / 2;
  return SHIPS.map((ship) => ({ ship, distance: Math.hypot(ship.x - x, ship.y - y) }))
    .filter(({ distance }) => distance <= INTERACTION_RADIUS)
    .sort((a, b) => a.distance - b.distance)[0]?.ship;
}

function drawPrompt(ctx, ship) {
  const x = Math.round(ship.x);
  const y = Math.round(ship.y - 20);
  ctx.fillStyle = PALETTE.outline;
  ctx.fillRect(x - 18, y, 36, 12);
  ctx.fillStyle = PALETTE.cloud;
  ctx.font = "7px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("E / Enter", x, y + 2);
  ctx.textAlign = "left";
}

function readVisited() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}

function saveVisited(visited) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...visited])); } catch { /* Session progress still works. */ }
}
