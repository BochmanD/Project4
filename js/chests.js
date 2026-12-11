// Terrain-aware treasure chests, fact cards, and persistent opening progress.
import { getGroundHeight, WATER_LEVEL } from "./world.js";
import { drawSprite } from "./sprites.js";
import { PALETTE } from "./palette.js";

const STORAGE_KEY = "ocean-explorer-opened-chests";
const CHEST_WIDTH = 16;
const CHEST_HEIGHT = 12;
const INTERACTION_RADIUS = 42;
const GROUND_CLEARANCE = 2;
const WATER_GROUND_GAP = 20;

const CHESTS = [
  groundChest("beach-cache", "beach", 350, "common", "fact-beach"),
  waterChest("reef-cache", "reef", 590, 86, "common", "fact-reef"),
  waterChest("reef-lockbox", "reef", 870, 115, "rare", "fact-corals"),
  waterChest("kelp-cache", "kelp", 1110, 100, "common", "fact-kelp"),
  waterChest("kelp-lockbox", "kelp", 1490, 145, "rare", "fact-current"),
  waterChest("twilight-cache", "twilight", 1730, 116, "common", "fact-night"),
  waterChest("twilight-lockbox", "twilight", 2110, 152, "rare", "fact-glow"),
  waterChest("seabed-cache", "seabed", 2380, 118, "common", "fact-sand"),
  waterChest("trench-cache", "trench", 2590, 138, "common", "fact-trench"),
  waterChest("trench-legendary", "trench", 2780, 80, "legendary", "fact-legendary"),
];

export function createChests(funFacts, infoCard) {
  const opened = new Set(readOpenedIds().filter((id) => CHESTS.some((chest) => chest.id === id)));

  function draw(ctx, player, time) {
    const nearby = findNearbyChest(player);
    for (const chest of CHESTS) {
      const spriteName = chestSprite(chest.rarity, opened.has(chest.id));
      drawSprite(ctx, spriteName, chest.x - CHEST_WIDTH / 2, chest.y, { scale: 1 });
      if (chest.rarity === "legendary") drawSparkle(ctx, chest, time);
      if (nearby?.id === chest.id) drawPrompt(ctx, chest);
    }
  }

  function openNearby(player) {
    if (infoCard.isOpen()) return false;
    const chest = findNearbyChest(player);
    return chest ? openChest(chest) : false;
  }

  function openAt(x, y) {
    if (infoCard.isOpen()) return false;
    const chest = CHESTS
      .map((candidate) => ({
        candidate,
        distance: Math.hypot(candidate.x - x, candidate.y + CHEST_HEIGHT / 2 - y),
      }))
      .filter(({ candidate, distance }) => distance <= candidate.hitRadius)
      .sort((a, b) => a.distance - b.distance)[0]?.candidate;
    return chest ? openChest(chest) : false;
  }

  function getStatus() {
    return {
      openedCount: opened.size,
      totalCount: CHESTS.length,
    };
  }

  function getProgress() {
    return { openedChestIds: [...opened] };
  }

  function openChest(chest) {
    const fact = funFacts.find(({ id }) => id === chest.factId);
    if (!fact) throw new Error(`Missing chest fact: ${chest.factId}`);
    if (fact.rarity !== chest.rarity) throw new Error(`Chest rarity mismatch: ${chest.id}`);
    infoCard.open({
      title: "Treasure chest",
      label: `${chest.rarity[0].toUpperCase()}${chest.rarity.slice(1)} treasure`,
      blurb: fact.text,
    });
    if (!infoCard.isOpen()) return false;
    if (!opened.has(chest.id)) {
      opened.add(chest.id);
      saveOpenedIds(opened);
    }
    return true;
  }

  return { draw, openNearby, openAt, getStatus, getProgress };
}

function groundChest(id, zone, x, rarity, factId) {
  return {
    id,
    zone,
    x,
    y: getGroundHeight(x) - CHEST_HEIGHT - GROUND_CLEARANCE,
    rarity,
    factId,
    hitRadius: 28,
    phase: x * 0.02,
  };
}

function waterChest(id, zone, x, depth, rarity, factId) {
  return {
    id,
    zone,
    x,
    y: Math.min(
      WATER_LEVEL + depth,
      getGroundHeight(x) - CHEST_HEIGHT - WATER_GROUND_GAP,
    ),
    rarity,
    factId,
    hitRadius: 28,
    phase: x * 0.02,
  };
}

function findNearbyChest(player) {
  const playerX = player.x + player.width / 2;
  const playerY = player.y + player.height / 2;
  return CHESTS
    .map((chest) => ({
      chest,
      distance: Math.hypot(chest.x - playerX, chest.y + CHEST_HEIGHT / 2 - playerY),
    }))
    .filter(({ chest, distance }) => distance <= Math.min(INTERACTION_RADIUS, chest.hitRadius + 14))
    .sort((a, b) => a.distance - b.distance)[0]?.chest;
}

function chestSprite(rarity, isOpen) {
  return `chest${rarity[0].toUpperCase()}${rarity.slice(1)}${isOpen ? "Open" : "Closed"}`;
}

function drawSparkle(ctx, chest, time) {
  const pulse = (Math.sin(time * 3 + chest.phase) + 1) / 2;
  const x = chest.x + Math.cos(time * 1.4 + chest.phase) * 13;
  const y = chest.y - 5 + Math.sin(time * 2.2 + chest.phase) * 3;
  ctx.save();
  ctx.globalAlpha = 0.35 + pulse * 0.65;
  ctx.fillStyle = PALETTE.coralYellow;
  ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
  ctx.fillRect(Math.round(x) - 1, Math.round(y) + 1, 4, 1);
  ctx.restore();
}

function drawPrompt(ctx, chest) {
  const x = Math.round(chest.x);
  const y = Math.round(chest.y - 15);
  ctx.fillStyle = PALETTE.outline;
  ctx.fillRect(x - 7, y, 14, 11);
  ctx.fillStyle = PALETTE.cloud;
  ctx.font = "8px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("E", x, y + 1);
  ctx.textAlign = "left";
}

function readOpenedIds() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function saveOpenedIds(opened) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...opened]));
  } catch {
    // Chests stay open for this page even when storage is blocked.
  }
}
