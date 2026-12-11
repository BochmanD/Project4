// World-space info spots, proximity prompts, and persistent discovery tracking.
import { getGroundHeight, WATER_LEVEL } from "./world.js";
import { drawSprite } from "./sprites.js";
import { PALETTE } from "./palette.js";

const STORAGE_KEY = "ocean-explorer-discovered-spots";
const INTERACTION_RADIUS = 42;
const WATER_GROUND_GAP = 22;
const TURTLE_X = 300;

const SPOTS = [
  ...[610, 710, 820, 930].map((x, index) => waterSpot(
    `reef-language-${index + 1}`, "reef", x, [45, 115, 75, 145][index],
    "reefLanguages", index, "fish", 2,
  )),
  ...[1050, 1190, 1340, 1500].map((x, index) => waterSpot(
    `kelp-hobby-${index + 1}`, "kelp", x, [60, 130, 85, 155][index],
    "kelpHobbies", index, ["shell", "pebble", "coconut", "starfish"][index], 2,
  )),
  ...[1650, 1810, 1970, 2140].map((x, index) => waterSpot(
    `twilight-milestone-${index + 1}`, "twilight", x, [75, 145, 95, 165][index],
    "twilightMilestones", index, "jellyfishLantern", 2,
  )),
  {
    id: "beach-turtle-guide",
    zone: "beach",
    x: TURTLE_X,
    y: Math.min(getGroundHeight(TURTLE_X) - 10, WATER_LEVEL - 18),
    contentKey: "turtleGuide",
    index: 0,
    sprite: "seaTurtle",
    scale: 2,
    hitRadius: 24,
    phase: 0.6,
  },
];

const VALID_IDS = new Set(SPOTS.map(({ id }) => id));
const VALID_ZONES = new Set(SPOTS.map(({ zone }) => zone));

export function createInfoSpots(content, infoCard) {
  const saved = readDiscoveryState();
  const discovered = new Set(saved.discoveredSpotIds.filter((id) => VALID_IDS.has(id)));
  const completedZones = new Set(saved.completedZoneIds.filter((zone) => VALID_ZONES.has(zone)));
  let notification = "";
  let notificationTime = 0;

  function update(_player, deltaTime) {
    if (infoCard.isOpen()) return;
    notificationTime = Math.max(0, notificationTime - deltaTime);
    if (notificationTime === 0) notification = "";
  }

  function draw(ctx, player, time) {
    const nearby = findNearbySpot(player);
    for (const spot of SPOTS) {
      const bob = Math.sin(time * 2 + spot.phase) * 2;
      const glow = 0.22 + (Math.sin(time * 2.4 + spot.phase) + 1) * 0.11;
      ctx.save();
      ctx.globalAlpha = glow;
      ctx.fillStyle = spot.zone === "twilight" ? PALETTE.coralPink : PALETTE.coralYellow;
      ctx.beginPath();
      ctx.arc(spot.x, spot.y + bob, spot.sprite === "seaTurtle" ? 16 : 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const spriteWidth = spot.sprite === "fish" ? 14 : spot.sprite === "seaTurtle" ? 20 : 10;
      const spriteHeight = spot.sprite === "fish" ? 6 : spot.sprite === "seaTurtle" ? 8 : 8;
      drawSprite(ctx, spot.sprite, spot.x - spriteWidth, spot.y + bob - spriteHeight, {
        scale: spot.scale,
      });

      if (nearby?.id === spot.id) drawPrompt(ctx, spot, bob);
    }
  }

  function openNearby(player) {
    if (infoCard.isOpen()) return false;
    const spot = findNearbySpot(player);
    return spot ? openSpot(spot) : false;
  }

  function openAt(x, y) {
    if (infoCard.isOpen()) return false;
    const spot = SPOTS
      .map((candidate) => ({
        candidate,
        distance: Math.hypot(candidate.x - x, candidate.y - y),
      }))
      .filter(({ candidate, distance }) => distance <= candidate.hitRadius)
      .sort((a, b) => a.distance - b.distance)[0]?.candidate;
    return spot ? openSpot(spot) : false;
  }

  function getStatus() {
    return {
      discoveredCount: discovered.size,
      totalCount: SPOTS.length,
      notification,
      notificationTime,
    };
  }

  function getProgress() {
    return {
      discoveredSpotIds: [...discovered],
      completedZoneIds: [...completedZones],
    };
  }

  function openSpot(spot) {
    const entries = content[spot.contentKey];
    const entry = Array.isArray(entries) ? entries[spot.index] : undefined;
    if (!entry) {
      throw new Error(`Missing info spot content: ${spot.contentKey}[${spot.index}]`);
    }
    const title = spot.contentKey === "twilightMilestones"
      ? `${entry.year}: ${entry.title}`
      : entry.name ?? entry.title;
    infoCard.open({ title, blurb: entry.blurb, level: entry.level });
    if (!infoCard.isOpen()) return false;

    if (!discovered.has(spot.id)) {
      discovered.add(spot.id);
      const zoneSpots = SPOTS.filter(({ zone }) => zone === spot.zone);
      if (zoneSpots.every(({ id }) => discovered.has(id)) && !completedZones.has(spot.zone)) {
        completedZones.add(spot.zone);
        notification = "Zone complete!";
        notificationTime = 2.5;
      }
      saveDiscoveryState(discovered, completedZones);
    }
    return true;
  }

  return { update, draw, openNearby, openAt, getStatus, getProgress };
}

function waterSpot(id, zone, x, depth, contentKey, index, sprite, scale) {
  return {
    id,
    zone,
    x,
    y: Math.min(WATER_LEVEL + depth, getGroundHeight(x) - WATER_GROUND_GAP),
    contentKey,
    index,
    sprite,
    scale,
    hitRadius: sprite === "fish" ? 22 : 18,
    phase: index * 1.7 + x * 0.01,
  };
}

function findNearbySpot(player) {
  const playerX = player.x + player.width / 2;
  const playerY = player.y + player.height / 2;
  return SPOTS
    .map((spot) => ({
      spot,
      distance: Math.hypot(spot.x - playerX, spot.y - playerY),
    }))
    .filter(({ distance }) => distance <= INTERACTION_RADIUS)
    .sort((a, b) => a.distance - b.distance)[0]?.spot;
}

function drawPrompt(ctx, spot, bob) {
  const x = Math.round(spot.x);
  const y = Math.round(spot.y + bob - 22);
  ctx.fillStyle = PALETTE.outline;
  ctx.fillRect(x - 7, y - 1, 14, 12);
  ctx.fillStyle = PALETTE.cloud;
  ctx.font = "8px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("E", x, y);
  ctx.textAlign = "left";
}

function readDiscoveryState() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    if (stored && typeof stored === "object" && !Array.isArray(stored)) {
      return {
        discoveredSpotIds: Array.isArray(stored.discoveredSpotIds)
          ? stored.discoveredSpotIds
          : [],
        completedZoneIds: Array.isArray(stored.completedZoneIds)
          ? stored.completedZoneIds
          : [],
      };
    }
  } catch {
    return { discoveredSpotIds: [], completedZoneIds: [] };
  }
  return { discoveredSpotIds: [], completedZoneIds: [] };
}

function saveDiscoveryState(discovered, completedZones) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      discoveredSpotIds: [...discovered],
      completedZoneIds: [...completedZones],
    }));
  } catch {
    // Discovery remains available for the current page if storage is blocked.
  }
}
