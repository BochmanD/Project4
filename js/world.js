// Data-driven ocean zones, compressed seabed, and pixel-art world drawing.
import { PALETTE as P } from "./palette.js";
import { drawSprite as blitSprite, spritePattern } from "./sprites.js";

export const WORLD_WIDTH = 3200;
export const WORLD_HEIGHT = 720;
export const WATER_LEVEL = 218;
export const WATER_SURFACE = WATER_LEVEL;
export const BEACH_GROUND = 214;
const SHORE_SLOPE_START = 340;
const SHORE_SLOPE_END = 520;
const TRENCH_START = 2600;
const TRENCH_BASIN_X = 2700;
const TRENCH_END = 2800;
const ISLAND_APPROACH_START = 2800;
const ISLAND_SHORE_THRESHOLD = WATER_LEVEL + 32;
export const ISLAND_FEATURES = Object.freeze({
  npcX: 3040,
  tableX: 3100,
  lighthouseX: 3150,
  grassXs: [2868, 2940, 3120],
});
const TRENCH_FEATURES = [
  { x: 2650, sprite: "trenchRock", offset: 12, scale: 2 },
  { x: 2720, sprite: "trenchTubeWorm", offset: 18, scale: 2 },
  { x: 2790, sprite: "trenchTubeWorm", offset: 18, scale: 1 },
];
const TRENCH_PLANKTON = [
  [2640, 430], [2678, 385], [2710, 455], [2744, 365], [2772, 420], [2790, 340],
];

export const zones = [
  { name: "Beach", bounds: { x: 0, y: 0, width: 430, height: 720 }, backgroundColor: P.sky, ambientDarkness: 0 },
  { name: "Reef", bounds: { x: 400, y: 180, width: 600, height: 540 }, backgroundColor: P.oceanLight, ambientDarkness: 0.04 },
  { name: "Kelp Forest", bounds: { x: 930, y: 180, width: 720, height: 540 }, backgroundColor: P.kelp, ambientDarkness: 0.13 },
  { name: "Twilight Zone", bounds: { x: 1580, y: 180, width: 650, height: 540 }, backgroundColor: P.oceanDark, ambientDarkness: 0.3 },
  { name: "Seabed Corridor", bounds: { x: 2150, y: 180, width: 540, height: 540 }, backgroundColor: P.deepBlue, ambientDarkness: 0.38 },
  { name: "Deep Trench", bounds: { x: TRENCH_START, y: 180, width: TRENCH_END - TRENCH_START, height: 540 }, backgroundColor: P.trenchBlue, ambientDarkness: 0.43 },
  { name: "Island", bounds: { x: ISLAND_APPROACH_START, y: 0, width: WORLD_WIDTH - ISLAND_APPROACH_START, height: 720 }, backgroundColor: P.ocean, ambientDarkness: 0.06 },
];

const waterStops = zones.map(({ bounds, backgroundColor }) => [
  bounds.x / WORLD_WIDTH,
  backgroundColor,
]);
const reefDecorations = makePositions(36, 440, 1040, 280, 475, 29);
const kelpDecorations = makePositions(46, 900, 1670, 0, 0, 71);
const seabedDecorations = makePositions(48, 470, 2820, 0, 0, 113);
const fishSchools = createFishSchools();
const shellPositions = makePositions(35, 420, 2900, 0, 0, 307);
const beachTexture = spritePattern(document.createElement("canvas").getContext("2d"), "sand1");
const seabedTexture = spritePattern(document.createElement("canvas").getContext("2d"), "seabed1");

export function getZoneAt(x) {
  return [...zones].reverse().find((zone) =>
    x >= zone.bounds.x && x < zone.bounds.x + zone.bounds.width,
  ) ?? zones[0];
}

export function getAmbientDarkness(x) {
  const index = zones.findIndex((zone, zoneIndex) =>
    zoneIndex === zones.length - 1 || x < zones[zoneIndex + 1].bounds.x,
  );
  const current = zones[index];
  const previous = zones[index - 1];
  if (previous && x < current.bounds.x + 90) {
    return blendDarkness(previous, current, x - current.bounds.x + 90);
  }
  const next = zones[index + 1];
  if (next && x >= next.bounds.x - 90) {
    return blendDarkness(current, next, x - next.bounds.x + 90);
  }
  return current.ambientDarkness;
}

export function getGroundHeight(x) {
  if (x < SHORE_SLOPE_START) return BEACH_GROUND;
  if (x < SHORE_SLOPE_END) {
    return Math.round(interpolate(x, SHORE_SLOPE_START, SHORE_SLOPE_END, BEACH_GROUND, 340));
  }
  if (x < 720) return Math.round(interpolate(x, 520, 720, 340, 590));
  if (x < 1550) return Math.round(interpolate(x, 720, 1550, 590, 610));
  if (x < 2250) return Math.round(interpolate(x, 1550, 2250, 610, 625));
  if (x < 2530) return Math.round(interpolate(x, 2250, 2530, 625, 640));
  if (x < TRENCH_START) return Math.round(interpolate(x, 2530, TRENCH_START, 640, 532));
  if (x < TRENCH_BASIN_X) return Math.round(interpolate(x, TRENCH_START, TRENCH_BASIN_X, 532, 560));
  if (x < TRENCH_END) return Math.round(interpolate(x, TRENCH_BASIN_X, TRENCH_END, 560, 450));
  if (x < 2920) return Math.round(interpolate(x, TRENCH_END, 2920, 450, 320));
  if (x < 3000) return Math.round(interpolate(x, 2920, 3000, 320, 220));
  return Math.round(interpolate(x, 3000, WORLD_WIDTH, 220, 170));
}

export function seabedAt(x) {
  return getGroundHeight(x);
}

export const checkpoints = [
  { id: "beach", name: "Beach", x: 160, y: BEACH_GROUND - 32, spawnMode: "walk" },
  { id: "reef", name: "Reef", x: 650, y: 350, spawnMode: "swim" },
  { id: "kelp", name: "Kelp Forest", x: 1280, y: 380, spawnMode: "swim" },
  { id: "seabed", name: "Seabed Corridor", x: 2340, y: 450, spawnMode: "swim" },
  { id: "trench", name: "Deep Trench", x: 2670, y: getGroundHeight(2670) - 190, spawnMode: "swim" },
  { id: "island", name: "Island Approach", x: 2735, y: 335, spawnMode: "swim" },
].map((point) => ({ ...point, radius: 24 }));

export const bubbleVents = [
  { id: "reef-vent", x: 710, y: getGroundHeight(710) - 18, radius: 34 },
  { id: "reef-east-vent", x: 910, y: getGroundHeight(910) - 18, radius: 34 },
  { id: "twilight-vent", x: 1780, y: getGroundHeight(1780) - 18, radius: 34 },
  { id: "seabed-vent", x: 2390, y: getGroundHeight(2390) - 18, radius: 34 },
  { id: "trench-vent", x: 2750, y: getGroundHeight(2750) - 22, radius: 36 },
];

export function isInWater(x) {
  if (x < SHORE_SLOPE_START || x >= WORLD_WIDTH) return false;
  const shoreThreshold = x >= ISLAND_APPROACH_START ? ISLAND_SHORE_THRESHOLD : WATER_LEVEL;
  return getGroundHeight(x) > shoreThreshold;
}

export function updateWorld(deltaTime, camera) {
  ambientTime += deltaTime;
  fishSchools.forEach((school) => {
    const margin = 160;
    if (school.x + school.width < camera.x - margin
      || school.x > camera.x + 480 + margin
      || school.y < camera.y - margin
      || school.y > camera.y + 270 + margin) return;
    updateFishSchool(school, deltaTime);
  });
}

let ambientTime = 0;

export function drawWorld(ctx, camera, time, ambientDarkness, activeCheckpointId) {
  const cameraX = Math.round(camera.x);
  const cameraY = Math.round(camera.y);
  drawParallax(ctx, cameraX, cameraY, time);
  ctx.save();
  ctx.translate(-cameraX, -cameraY);
  drawWorldBase(ctx);
  drawBeachAndIsland(ctx, time, cameraX);
  drawWaterSurface(ctx, time, cameraX);
  drawRays(ctx, time);
  drawFarSilhouettes(ctx, cameraX, cameraY, time);
  drawReef(ctx, cameraX, cameraY);
  drawKelp(ctx, cameraX, cameraY, time);
  drawSeabed(ctx, cameraX, cameraY);
  drawBubbleVents(ctx);
  drawCheckpoints(ctx, time, activeCheckpointId);
  drawDitherTransitions(ctx, cameraX, cameraY);
  drawDarkness(ctx, cameraX, cameraY, ambientDarkness);
  ctx.restore();
}

function drawParallax(ctx, cameraX, cameraY, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 184);
  sky.addColorStop(0, P.sky);
  sky.addColorStop(1, P.sandLight);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  drawSun(ctx, Math.round(68 - cameraX * 0.08), Math.round(46 - cameraY * 0.05));
  for (let index = 0; index < 5; index += 1) {
    const worldX = index * 205 + 115;
    const x = Math.round(((worldX - cameraX * 0.22 + time * 3) % 1200 + 1200) % 1200 - 20);
    const y = Math.round(20 + (index % 3) * 23 - cameraY * 0.04);
    drawSprite(ctx, "cloud", x, y, { scale: index % 2 ? 1 : 2 });
  }
  for (let index = 0; index < 5; index += 1) {
    const x = Math.round(index * 127 + 28 - cameraX * 0.13);
    const y = Math.round(90 + index % 2 * 18 - cameraY * 0.03);
    drawSprite(ctx, "bird", x, y);
  }
  if (cameraY > 40) {
    ctx.fillStyle = P.deepBlue;
    for (let index = 0; index < 10; index += 1) {
      const x = Math.round(index * 61 - cameraX * 0.35);
      const y = Math.round(210 + (index % 3) * 16 - cameraY * 0.35);
      ctx.fillRect(x, y, 22 + index % 4 * 3, 3);
      ctx.fillRect(x + 6, y - 4, 10, 4);
    }
  }
}

function drawSun(ctx, x, y) {
  ctx.fillStyle = P.sandBright;
  ctx.fillRect(x + 5, y, 10, 2);
  ctx.fillRect(x + 2, y + 2, 16, 2);
  ctx.fillRect(x, y + 4, 20, 12);
  ctx.fillRect(x + 3, y + 16, 14, 3);
  ctx.fillRect(x + 6, y + 19, 8, 2);
  ctx.fillStyle = P.sandBright;
  ctx.fillRect(x + 4, y + 5, 3, 3);
}

function drawWorldBase(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, WORLD_WIDTH, 0);
  waterStops.forEach(([position, color]) => gradient.addColorStop(position, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(SHORE_SLOPE_START, WATER_SURFACE, WORLD_WIDTH - SHORE_SLOPE_START, WORLD_HEIGHT - WATER_SURFACE);

  const depth = ctx.createLinearGradient(0, WATER_SURFACE, 0, 670);
  depth.addColorStop(0, withAlpha(P.foam, 0.13));
  depth.addColorStop(0.46, withAlpha(P.deepBlue, 0.08));
  depth.addColorStop(1, withAlpha(P.outline, 0.56));
  ctx.fillStyle = depth;
  ctx.fillRect(SHORE_SLOPE_START, WATER_SURFACE, WORLD_WIDTH - SHORE_SLOPE_START, WORLD_HEIGHT - WATER_SURFACE);

  const trenchDepth = ctx.createLinearGradient(0, WATER_SURFACE, 0, WORLD_HEIGHT);
  trenchDepth.addColorStop(0, withAlpha(P.trenchBlue, 0.12));
  trenchDepth.addColorStop(0.48, withAlpha(P.trenchBlue, 0.18));
  trenchDepth.addColorStop(1, withAlpha(P.trenchDeepBlue, 0.34));
  ctx.fillStyle = trenchDepth;
  ctx.fillRect(TRENCH_START, WATER_SURFACE, TRENCH_END - TRENCH_START, WORLD_HEIGHT - WATER_SURFACE);
}

function drawBeachAndIsland(ctx, time, cameraX) {
  drawTerrainCrossSection(ctx, cameraX);
  drawBeachSurface(ctx);
  drawIslandSurface(ctx, cameraX);
  const lighthouseX = ISLAND_FEATURES.lighthouseX;
  drawSprite(ctx, "islandLighthouse", lighthouseX - 7, getGroundHeight(lighthouseX) - 72, { scale: 2 });
  drawSprite(ctx, "palmShort", 2980 + Math.round(Math.sin(time * 0.7) * 2), getGroundHeight(2990) - 48, { scale: 2 });
  drawSprite(ctx, "palmLean", 3134 + Math.round(Math.sin(time * 0.7 + 1) * 2), getGroundHeight(3142) - 64, { scale: 2 });
  drawSprite(ctx, "coconut", 3056, getGroundHeight(3060) - 52);
  drawSprite(ctx, "grass", 2868, getGroundHeight(2870) - 5);
  drawSprite(ctx, "grass", 3120, getGroundHeight(3120) - 5);
  drawSprite(ctx, "islandGrass", ISLAND_FEATURES.grassXs[1], getGroundHeight(ISLAND_FEATURES.grassXs[1]) - 9, { scale: 2 });
  drawSprite(ctx, "islandSand", 2930, getGroundHeight(2930) - 2, { scale: 2 });
  drawSprite(ctx, "islandSand", 3094, getGroundHeight(3094) - 2, { scale: 2, flipX: true });
  drawSprite(ctx, "chessTable", ISLAND_FEATURES.tableX - 18, getGroundHeight(ISLAND_FEATURES.tableX) - 24, { scale: 2 });

  drawSprite(ctx, "palmTall", 62 + Math.round(Math.sin(time * 0.7) * 2), 154, { scale: 2 });
  drawSprite(ctx, "palmShort", 314 + Math.round(Math.sin(time * 0.7 + 1) * 2), 174, { scale: 2 });
  drawSprite(ctx, "coconut", 106, 170);
  drawSprite(ctx, "coconut", 356, 183);
  drawSprite(ctx, "towel", 188, 208, { scale: 2 });
  drawSprite(ctx, "umbrella", 240, 174, { scale: 2 });
  drawSprite(ctx, "starfish", 38, 282);
  drawSprite(ctx, "shell", 128, 300);
  drawSprite(ctx, "shell", 390, 272);
  drawSprite(ctx, "rock", 452, 290, { scale: 2 });
  drawSprite(ctx, "grass", 10, 212);
  drawSprite(ctx, "grass", 350, 196);
}

function drawTerrainCrossSection(ctx, cameraX) {
  const startX = Math.max(0, Math.floor((cameraX - 16) / 4) * 4);
  const endX = Math.min(WORLD_WIDTH, cameraX + 496);
  fillTerrain(ctx, startX, endX, 0, 24, P.sand);
  fillTerrain(ctx, startX, endX, 24, 76, P.sandShadow);
  fillTerrain(ctx, startX, endX, 76, WORLD_HEIGHT, P.earth);
  fillTerrain(ctx, startX, Math.min(endX, SHORE_SLOPE_END), 0, 20, beachTexture);
  fillTerrain(ctx, Math.max(startX, SHORE_SLOPE_END), endX, 0, 18, seabedTexture);
  for (let x = startX; x < endX; x += 48) {
    const ground = getGroundHeight(x);
    ctx.fillStyle = x < SHORE_SLOPE_END ? P.sandLight : P.sandShadow;
    ctx.fillRect(x, ground, 18, 2);
    ctx.fillStyle = P.earth;
    ctx.fillRect(x + 24, ground + 28, 12, 2);
  }
}

function fillTerrain(ctx, startX, endX, offsetTop, offsetBottom, fillStyle) {
  ctx.fillStyle = fillStyle;
  for (let x = startX; x < endX; x += 4) {
    const ground = getGroundHeight(x);
    const top = ground + offsetTop;
    const bottom = offsetBottom === WORLD_HEIGHT
      ? WORLD_HEIGHT
      : Math.min(ground + offsetBottom, WORLD_HEIGHT);
    if (bottom > top) ctx.fillRect(Math.round(x), Math.round(top), 4, Math.ceil(bottom - top));
  }
}

function drawBeachSurface(ctx) {
  ctx.fillStyle = P.sandBright;
  ctx.fillRect(0, BEACH_GROUND, SHORE_SLOPE_START, 3);
  for (let x = SHORE_SLOPE_START; x < SHORE_SLOPE_END; x += 4) {
    const ground = getGroundHeight(x);
    ctx.fillStyle = P.sandBright;
    ctx.fillRect(x, ground, 4, 2);
    if (ground <= WATER_LEVEL) continue;
    ctx.fillStyle = P.sandShadow;
    ctx.fillRect(x, ground - 3, 5, 3);
    if (x % 12 === 0) {
      ctx.fillStyle = P.foam;
      ctx.fillRect(x, ground - 1, 4, 1);
    }
  }
}

function drawIslandSurface(ctx, cameraX) {
  ctx.fillStyle = P.sandBright;
  const startX = Math.max(2820, Math.floor(cameraX / 4) * 4);
  const endX = Math.min(WORLD_WIDTH, cameraX + 480);
  for (let x = startX; x < endX; x += 4) {
    const ground = getGroundHeight(x);
    ctx.fillStyle = P.sandBright;
    ctx.fillRect(x, ground, 4, ground <= WATER_LEVEL ? 2 : 1);
    if (ground > WATER_LEVEL) {
      ctx.fillStyle = P.sandShadow;
      ctx.fillRect(x, ground + 1, 4, 2);
    }
  }
}

function drawWaterSurface(ctx, time, cameraX) {
  const startX = Math.max(SHORE_SLOPE_START, Math.floor((cameraX - 24) / 24) * 24);
  const endX = Math.min(2820, cameraX + 504);
  ctx.fillStyle = P.foam;
  for (let x = startX; x < endX; x += 24) {
    const waveY = WATER_SURFACE + Math.round(Math.sin(time * 2 + x * 0.07) * 2);
    ctx.fillRect(x, waveY, 14 + (x % 3) * 3, 2);
    if (x % 4 === 0) ctx.fillRect(x + 6, waveY - 2, 4, 1);
  }
  ctx.fillStyle = P.oceanLight;
  for (let x = startX + 14; x < endX; x += 52) {
    const waveY = WATER_SURFACE + Math.round(Math.sin(time * 2 + x * 0.07) * 2);
    ctx.fillRect(x, waveY + 2, 18, 2);
  }
}

function drawRays(ctx, time) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(400, WATER_SURFACE, 2420, 245);
  ctx.clip();
  ctx.fillStyle = withAlpha(P.foam, 0.08);
  for (let index = 0; index < 8; index += 1) {
    const x = 440 + index * 175 + Math.round(Math.sin(time * 0.3 + index) * 12);
    ctx.beginPath();
    ctx.moveTo(x, WATER_SURFACE);
    ctx.lineTo(x + 20, WATER_SURFACE);
    ctx.lineTo(x + 112, 440);
    ctx.lineTo(x + 82, 440);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawFarSilhouettes(ctx, cameraX, cameraY) {
  for (let index = 0; index < 15; index += 1) {
    const x = 475 + index * 195;
    const y = 425 + (index % 3) * 25;
    drawSprite(ctx, index % 2 ? "coralFan" : "coralBranch",
      x - Math.round(cameraX * 0.78), y - Math.round(cameraY * 0.75),
      { scale: 2 });
  }
  fishSchools.forEach((school) => school.fish.forEach((fish) => {
    if (!isVisible(fish.x, fish.y, cameraX, cameraY, 20, 12)) return;
    drawSprite(ctx, "fish", fish.x, fish.y, { flipX: fish.direction < 0 });
  }));
}

function drawReef(ctx, cameraX, cameraY) {
  reefDecorations.forEach(([x, y], index) => {
    if (!isVisible(x, y, cameraX, cameraY, 24, 24)) return;
    const sprite = ["coralBranch", "coralBrain", "coralFan"][index % 3];
    const coralY = Math.min(Math.max(y, WATER_SURFACE + 90), seabedAt(x) - 18);
    drawSprite(ctx, sprite, x, coralY, { scale: index % 4 === 0 ? 2 : 1, flipX: index % 2 === 0 });
    if (index % 5 === 0) drawSprite(ctx, "anemone", x + 19, coralY - 2);
  });
}

function drawKelp(ctx, cameraX, cameraY, time) {
  kelpDecorations.forEach(([x], index) => {
    const base = seabedAt(x);
    if (!isVisible(x, base - 210, cameraX, cameraY, 20, 220)) return;
    const height = 115 + index % 7 * 13;
    const phase = time * (0.65 + (index % 4) * 0.12) + index;
    const layer = index % 3 === 0 ? 0 : 1;
    const sway = Math.sin(phase) * (layer ? 7 : 4);
    const segmentCount = Math.ceil(height / 16);
    for (let segment = 0; segment < segmentCount; segment += 1) {
      const offset = Math.round(sway * segment / segmentCount);
      const segmentY = base - (segment + 1) * 16;
      ctx.fillStyle = layer ? P.kelpLight : P.leafDark;
      ctx.fillRect(Math.round(x + offset), Math.round(segmentY), 3, 16);
      ctx.fillStyle = P.kelp;
      ctx.fillRect(Math.round(x + offset - 2), Math.round(segmentY + 4), 2, 10);
      if (segment % 2 === 0) {
        drawSprite(ctx, "kelpLeaf", x + offset - 8, segmentY + 1, {
          flipX: segment % 4 === 0,
          scale: 2,
        });
        drawSprite(ctx, "kelpLeaf", x + offset + 2, segmentY - 4, { scale: 2 });
      }
    }
  });
}

function drawSeabed(ctx, cameraX, cameraY) {
  seabedDecorations.forEach(([x], index) => {
    const y = getGroundHeight(x) - 9;
    if (!isVisible(x, y, cameraX, cameraY, 20, 24)) return;
    if (index % 4 === 0) drawSprite(ctx, "rock", x, y - 8, { scale: 2 });
    else if (index % 3 === 0) drawSprite(ctx, "pebble", x, y);
    if (index % 7 === 0) drawSprite(ctx, "shell", x + 16, y);
    if (index % 9 === 0) drawSprite(ctx, "grass", x + 27, y - 8);
  });

  shellPositions.forEach(([x], index) => {
    const y = seabedAt(x) - 6;
    if (isVisible(x, y, cameraX, cameraY, 8, 8) && index % 3 === 0) {
      drawSprite(ctx, "shell", x, y);
    }
  });

  drawSprite(ctx, "rock", 2480, seabedAt(2480) - 28, { scale: 3 });
  drawSprite(ctx, "rock", 2630, seabedAt(2630) - 24, { scale: 2 });
  drawTrenchDetails(ctx, cameraX, cameraY, ambientTime);
}

function drawTrenchDetails(ctx, cameraX, cameraY, time) {
  TRENCH_FEATURES.forEach(({ x, sprite, offset, scale }) => {
    const y = getGroundHeight(x) - offset;
    if (isVisible(x, y, cameraX, cameraY, 28, 24)) drawSprite(ctx, sprite, x, y, { scale });
  });

  TRENCH_PLANKTON.forEach(([x, y], index) => {
    if (!isVisible(x, y, cameraX, cameraY, 8, 8)) return;
    ctx.save();
    ctx.globalAlpha = 0.42 + (Math.sin(time * 1.7 + index * 1.9) + 1) * 0.16;
    drawSprite(ctx, "trenchPlankton", x, y);
    ctx.restore();
  });
}

function drawBubbleVents(ctx) {
  bubbleVents.forEach((vent, index) => {
    ctx.fillStyle = withAlpha(P.foam, 0.24);
    ctx.fillRect(vent.x - 6, vent.y - 7, 12, 8);
    ctx.fillStyle = P.oceanLight;
    ctx.fillRect(vent.x - 3, vent.y - 4, 6, 5);
    for (let bubble = 0; bubble < 4; bubble += 1) {
      const rise = (ambientTime * (18 + index * 2) + bubble * 13) % 46;
      const sway = Math.round(Math.sin(ambientTime * 2 + bubble + index) * 4);
      ctx.strokeStyle = P.foam;
      ctx.strokeRect(Math.round(vent.x + sway), Math.round(vent.y - 12 - rise), 3, 3);
    }
  });
}

function drawCheckpoints(ctx, time, activeCheckpointId) {
  checkpoints.forEach((checkpoint) => {
    const active = checkpoint.id === activeCheckpointId;
    const pulse = Math.round(Math.sin(time * 3 + checkpoint.x) * 2);
    const x = Math.round(checkpoint.x);
    const y = Math.round(checkpoint.y + pulse);
    ctx.fillStyle = withAlpha(active ? P.coralYellow : P.foam, active ? 0.18 : 0.1);
    ctx.fillRect(x - 9, y - 10, 30, 42);
    ctx.fillStyle = P.outline;
    ctx.fillRect(x + 2, y + 15, 4, 19);
    ctx.fillRect(x - 2, y + 30, 12, 4);
    ctx.fillStyle = active ? P.coralYellow : P.oceanLight;
    ctx.fillRect(x - 1, y + 1, 10, 13);
    ctx.fillStyle = P.foam;
    ctx.fillRect(x + 1, y + 3, 6, 7);
    ctx.fillStyle = P.outline;
    ctx.fillRect(x - 4, y - 2, 16, 3);
    ctx.fillRect(x + 3, y - 5, 2, 4);
  });
}

function createFishSchools() {
  const rng = createRandom(211);
  return Array.from({ length: 7 }, (_, index) => {
    const bounds = {
      left: 500 + index * 62,
      right: Math.min(1040, 620 + index * 62),
      top: 242 + (index % 3) * 55,
      bottom: 448 + (index % 2) * 28,
    };
    const x = bounds.left + rng() * (bounds.right - bounds.left);
    const y = bounds.top + rng() * (bounds.bottom - bounds.top);
    const direction = rng() < 0.5 ? -1 : 1;
    return {
      x,
      y,
      width: 84,
      bounds,
      fish: Array.from({ length: 4 }, (_, fishIndex) => ({
        x: x + fishIndex * 20,
        y: y + (fishIndex % 2) * 12,
        direction,
        speed: 10 + rng() * 12,
        verticalSpeed: 3 + rng() * 5,
        wanderTimer: 1 + rng() * 3,
        phase: rng() * Math.PI * 2,
        wanderTarget: y + (rng() - 0.5) * 32,
      })),
    };
  });
}

function updateFishSchool(school, deltaTime) {
  school.fish.forEach((fish, index) => {
    fish.wanderTimer -= deltaTime;
    if (fish.wanderTimer <= 0) {
      fish.wanderTimer = 1.2 + ((fish.phase + ambientTime) % 2.8);
      fish.wanderTarget = school.bounds.top
        + ((fish.phase * 37 + ambientTime * 11) % (school.bounds.bottom - school.bounds.top));
    }
    const targetDirection = fish.x <= school.bounds.left + 8
      ? 1
      : fish.x >= school.bounds.right - 8 ? -1 : Math.sign(fish.direction) || 1;
    fish.direction += (targetDirection - fish.direction) * Math.min(1, deltaTime * 2);
    fish.x = clamp(fish.x + fish.direction * fish.speed * deltaTime, school.bounds.left, school.bounds.right);
    const wave = Math.sin(ambientTime * fish.verticalSpeed * 0.25 + fish.phase + index) * 5;
    fish.y = clamp(fish.y + (fish.wanderTarget + wave - fish.y) * deltaTime * 0.7, school.bounds.top, school.bounds.bottom);
  });
  school.x = Math.min(...school.fish.map(({ x }) => x));
  school.y = Math.min(...school.fish.map(({ y }) => y));
  school.width = Math.max(...school.fish.map(({ x }) => x)) - school.x + 20;
}

function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function drawDitherTransitions(ctx, cameraX, cameraY) {
  const boundaries = zones.slice(1).map(({ bounds }) => bounds.x);
  const startY = Math.max(WATER_SURFACE, cameraY);
  const endY = Math.min(660, cameraY + ctx.canvas.height);
  ctx.fillStyle = withAlpha(P.foam, 0.15);
  boundaries.forEach((boundary, index) => {
    for (let y = startY; y < endY; y += 4) {
      for (let x = boundary - 20; x < boundary + 20; x += 4) {
        if ((Math.floor(x / 4) + Math.floor(y / 4) + index) % 2 === 0
          && isVisible(x, y, cameraX, cameraY, 1, 1)) {
          ctx.fillRect(x, y, 2, 2);
        }
      }
    }
  });
}

function drawDarkness(ctx, cameraX, cameraY, darkness) {
  if (darkness <= 0) return;
  ctx.fillStyle = withAlpha(P.outline, darkness * 0.5);
  ctx.fillRect(cameraX, cameraY, 480, 270);
}

function drawSprite(ctx, name, x, y, options) {
  blitSprite(ctx, name, x, y, options);
}

function isVisible(x, y, cameraX, cameraY, width, height) {
  return x + width >= cameraX && x <= cameraX + 480
    && y + height >= cameraY && y <= cameraY + 270;
}

function makePositions(count, minX, maxX, minY, maxY, seed) {
  let state = seed;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
  return Array.from({ length: count }, () => [
    Math.round(minX + random() * (maxX - minX)),
    Math.round(minY + random() * (maxY - minY)),
    Math.round(1 + random() * 2),
  ]);
}

function interpolate(value, start, end, startValue, endValue) {
  const amount = (value - start) / (end - start);
  return startValue + (endValue - startValue) * amount;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function blendDarkness(first, second, progress) {
  const amount = clamp(progress / 180, 0, 1);
  return first.ambientDarkness
    + (second.ambientDarkness - first.ambientDarkness) * amount;
}

function withAlpha(hex, alpha) {
  const red = Number.parseInt(hex.slice(1, 3), 16);
  const green = Number.parseInt(hex.slice(3, 5), 16);
  const blue = Number.parseInt(hex.slice(5, 7), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}
