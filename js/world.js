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

export const zones = [
  { name: "Beach", bounds: { x: 0, y: 0, width: 430, height: 720 }, backgroundColor: P.sky, ambientDarkness: 0 },
  { name: "Reef", bounds: { x: 400, y: 180, width: 600, height: 540 }, backgroundColor: P.oceanLight, ambientDarkness: 0.04 },
  { name: "Kelp Forest", bounds: { x: 930, y: 180, width: 720, height: 540 }, backgroundColor: P.kelp, ambientDarkness: 0.13 },
  { name: "Twilight Zone", bounds: { x: 1580, y: 180, width: 650, height: 540 }, backgroundColor: P.oceanDark, ambientDarkness: 0.3 },
  { name: "Seabed Corridor", bounds: { x: 2150, y: 180, width: 540, height: 540 }, backgroundColor: P.deepBlue, ambientDarkness: 0.38 },
  { name: "Deep Trench", bounds: { x: 2550, y: 180, width: 320, height: 540 }, backgroundColor: P.deepBlue, ambientDarkness: 0.45 },
  { name: "Island", bounds: { x: 2800, y: 0, width: 400, height: 720 }, backgroundColor: P.ocean, ambientDarkness: 0.06 },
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
  if (x < 720) return Math.round(interpolate(x, 520, 720, 580, 590));
  if (x < 1550) return Math.round(interpolate(x, 720, 1550, 590, 610));
  if (x < 2250) return Math.round(interpolate(x, 1550, 2250, 610, 625));
  if (x < 2530) return Math.round(interpolate(x, 2250, 2530, 625, 640));
  if (x < 2660) return Math.round(interpolate(x, 2530, 2660, 640, 660));
  if (x < 2820) return Math.round(interpolate(x, 2660, 2820, 660, 420));
  return Math.round(interpolate(x, 2820, WORLD_WIDTH, 420, 365));
}

export function seabedAt(x) {
  return getGroundHeight(x);
}

export function isInWater(x) {
  return x >= SHORE_SLOPE_START && x < WORLD_WIDTH
    && getGroundHeight(x) > WATER_LEVEL;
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

export function drawWorld(ctx, camera, time, ambientDarkness) {
  const cameraX = Math.round(camera.x);
  const cameraY = Math.round(camera.y);
  drawParallax(ctx, cameraX, cameraY, time);
  ctx.save();
  ctx.translate(-cameraX, -cameraY);
  drawWorldBase(ctx);
  drawBeachAndIsland(ctx, time);
  drawWaterSurface(ctx, time);
  drawRays(ctx, time);
  drawFarSilhouettes(ctx, cameraX, cameraY, time);
  drawReef(ctx, cameraX, cameraY);
  drawKelp(ctx, cameraX, cameraY, time);
  drawSeabed(ctx, cameraX, cameraY);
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
}

function drawBeachAndIsland(ctx, time) {
  drawTerrainCrossSection(ctx);
  drawBeachSurface(ctx);
  drawIslandSurface(ctx);
  drawSprite(ctx, "palmShort", 2998 + Math.round(Math.sin(time * 0.7) * 2), 104, { scale: 2 });
  drawSprite(ctx, "palmLean", 3134 + Math.round(Math.sin(time * 0.7 + 1) * 2), 107, { scale: 2 });
  drawSprite(ctx, "coconut", 3056, 125);
  drawSprite(ctx, "grass", 2868, 172);
  drawSprite(ctx, "grass", 3120, 154);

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

function drawTerrainCrossSection(ctx) {
  fillTerrain(ctx, 0, WORLD_WIDTH, 0, 24, P.sand);
  fillTerrain(ctx, 0, WORLD_WIDTH, 24, 76, P.sandShadow);
  fillTerrain(ctx, 0, WORLD_WIDTH, 76, WORLD_HEIGHT, P.earth);
  fillTerrain(ctx, 0, SHORE_SLOPE_END, 0, 20, beachTexture);
  fillTerrain(ctx, SHORE_SLOPE_END, WORLD_WIDTH, 0, 18, seabedTexture);
  for (let x = 0; x < WORLD_WIDTH; x += 48) {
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
  ctx.fillStyle = P.sand;
  ctx.beginPath();
  ctx.moveTo(SHORE_SLOPE_START, BEACH_GROUND);
  ctx.lineTo(SHORE_SLOPE_END, getGroundHeight(SHORE_SLOPE_END));
  ctx.lineTo(SHORE_SLOPE_END, WORLD_HEIGHT);
  ctx.lineTo(SHORE_SLOPE_START, WORLD_HEIGHT);
  ctx.closePath();
  ctx.fill();
  for (let x = SHORE_SLOPE_START; x < SHORE_SLOPE_END; x += 4) {
    const ground = getGroundHeight(x);
    if (ground <= WATER_LEVEL) continue;
    ctx.fillStyle = P.sandShadow;
    ctx.fillRect(x, ground - 3, 5, 3);
    if (x % 12 === 0) {
      ctx.fillStyle = P.foam;
      ctx.fillRect(x, ground - 1, 4, 1);
    }
  }
}

function drawIslandSurface(ctx) {
  ctx.fillStyle = P.sandBright;
  for (let x = 2820; x < WORLD_WIDTH; x += 4) {
    const ground = getGroundHeight(x);
    ctx.fillStyle = P.sand;
    ctx.fillRect(x, 0, 4, ground);
    ctx.fillStyle = P.sandBright;
    ctx.fillRect(x, ground, 4, 3);
  }
}

function drawWaterSurface(ctx, time) {
  ctx.fillStyle = P.foam;
  for (let x = 396; x < 2820; x += 24) {
    const waveY = WATER_SURFACE + Math.round(Math.sin(time * 2 + x * 0.07) * 2);
    ctx.fillRect(x, waveY, 14 + (x % 3) * 3, 2);
    if (x % 4 === 0) ctx.fillRect(x + 6, waveY - 2, 4, 1);
  }
  ctx.fillStyle = P.oceanLight;
  for (let x = 410; x < 2820; x += 52) {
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
