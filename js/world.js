// World layout, zone data, collision terrain, and procedural map drawing.
export const WORLD_WIDTH = 3200;
export const WORLD_HEIGHT = 1400;
export const WATER_SURFACE = 180;

export const zones = [
  {
    name: "Beach",
    bounds: { x: 0, y: 0, width: 490, height: 420 },
    backgroundColor: "#73c7e8",
    ambientDarkness: 0,
  },
  {
    name: "Reef",
    bounds: { x: 390, y: 170, width: 650, height: 500 },
    backgroundColor: "#35b9c3",
    ambientDarkness: 0.08,
  },
  {
    name: "Kelp Forest",
    bounds: { x: 880, y: 250, width: 750, height: 730 },
    backgroundColor: "#238b78",
    ambientDarkness: 0.2,
  },
  {
    name: "Twilight Zone",
    bounds: { x: 1480, y: 450, width: 820, height: 670 },
    backgroundColor: "#315879",
    ambientDarkness: 0.48,
  },
  {
    name: "Seabed Corridor",
    bounds: { x: 1920, y: 820, width: 870, height: 500 },
    backgroundColor: "#344859",
    ambientDarkness: 0.56,
  },
  {
    name: "Deep Trench",
    bounds: { x: 2440, y: 800, width: 520, height: 600 },
    backgroundColor: "#202d45",
    ambientDarkness: 0.78,
  },
  {
    name: "Island",
    bounds: { x: 2820, y: 120, width: 380, height: 1000 },
    backgroundColor: "#44a8a0",
    ambientDarkness: 0.12,
  },
];

const waterStops = [
  [0, "#35b9c3"],
  [0.2, "#35b9c3"],
  [0.43, "#238b78"],
  [0.67, "#315879"],
  [0.84, "#344859"],
  [0.94, "#202d45"],
  [1, "#44a8a0"],
];
const kelpPositions = makePositions(44, 930, 1540, 360, 760, 71);
const reefPositions = makePositions(52, 460, 1030, 205, 485, 29);
const rockPositions = makePositions(84, 470, 2840, 430, 1200, 113);
const bubbles = makePositions(32, 400, 2900, 210, 1080, 211);

export function getZoneAt(x, y) {
  const zone = [...zones].reverse().find(({ bounds }) =>
    x >= bounds.x && x <= bounds.x + bounds.width
      && y >= bounds.y && y <= bounds.y + bounds.height,
  );
  return zone ?? zones[0];
}

export function seabedAt(x) {
  if (x < 400) return 232;
  if (x < 650) return interpolate(x, 400, 650, 310, 540);
  if (x < 1500) return interpolate(x, 650, 1500, 540, 880);
  if (x < 2370) return interpolate(x, 1500, 2370, 880, 1040);
  if (x < 2650) return interpolate(x, 2370, 2650, 1040, 1320);
  if (x < 2860) return interpolate(x, 2650, 2860, 1320, 980);
  return interpolate(x, 2860, WORLD_WIDTH, 980, 900);
}

export function isInWater(x) {
  return x >= 400;
}

export function drawWorld(ctx, camera, time, ambientDarkness) {
  ctx.save();
  ctx.translate(-Math.round(camera.x), -Math.round(camera.y));
  drawSky(ctx);
  drawWater(ctx);
  drawLand(ctx);
  drawDecorations(ctx, time);
  drawDarkness(ctx, ambientDarkness);
  ctx.restore();
}

function drawSky(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, 230);
  sky.addColorStop(0, "#76d0ed");
  sky.addColorStop(1, "#c0e8d8");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WORLD_WIDTH, 240);
  ctx.fillStyle = "#fff1a4";
  ctx.fillRect(170, 45, 28, 28);
  ctx.fillRect(166, 49, 36, 20);
}

function drawWater(ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(398, WATER_SURFACE);
  ctx.lineTo(2865, WATER_SURFACE);
  for (let x = WORLD_WIDTH; x >= 398; x -= 24) {
    ctx.lineTo(x, seabedAt(x));
  }
  ctx.closePath();
  ctx.clip();

  const gradient = ctx.createLinearGradient(400, 0, WORLD_WIDTH, 0);
  waterStops.forEach(([position, color]) => gradient.addColorStop(position, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(398, WATER_SURFACE, WORLD_WIDTH - 398, WORLD_HEIGHT - WATER_SURFACE);

  const depth = ctx.createLinearGradient(0, WATER_SURFACE, 0, 1180);
  depth.addColorStop(0, "#b8fbff35");
  depth.addColorStop(0.45, "#07182b10");
  depth.addColorStop(1, "#071324a8");
  ctx.fillStyle = depth;
  ctx.fillRect(398, WATER_SURFACE, WORLD_WIDTH - 398, WORLD_HEIGHT - WATER_SURFACE);
  ctx.restore();

  ctx.fillStyle = "#d5ffffa0";
  for (let x = 420; x < 2800; x += 38) {
    ctx.fillRect(x, WATER_SURFACE + 4 + (x % 3) * 2, 17, 2);
  }
}

function drawLand(ctx) {
  ctx.fillStyle = "#e9c57b";
  ctx.beginPath();
  ctx.moveTo(0, 218);
  ctx.lineTo(380, 218);
  ctx.lineTo(430, 226);
  ctx.lineTo(480, 252);
  ctx.lineTo(510, 305);
  ctx.lineTo(520, 360);
  ctx.lineTo(0, 360);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f4dda0";
  ctx.fillRect(0, 218, 376, 5);
  ctx.fillStyle = "#b98e58";
  ctx.fillRect(0, 355, 520, 9);

  ctx.fillStyle = "#dfc17f";
  ctx.beginPath();
  ctx.moveTo(2810, 180);
  ctx.lineTo(2940, 155);
  ctx.lineTo(3070, 164);
  ctx.lineTo(3200, 130);
  ctx.lineTo(3200, 930);
  ctx.lineTo(2820, 980);
  ctx.lineTo(2860, 780);
  ctx.lineTo(2800, 510);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f1d795";
  ctx.fillRect(2940, 157, 125, 9);

  ctx.fillStyle = "#263c43";
  for (let x = 400; x < WORLD_WIDTH; x += 12) {
    ctx.fillRect(x, seabedAt(x), 12, WORLD_HEIGHT - seabedAt(x));
  }
  ctx.fillStyle = "#53615a";
  for (let x = 410; x < WORLD_WIDTH; x += 68) {
    ctx.fillRect(x, seabedAt(x) + 3, 35, 3);
  }
}

function drawDecorations(ctx, time) {
  drawPalm(ctx, 80, 218, 1);
  drawPalm(ctx, 330, 218, 0.8);
  drawPalm(ctx, 3080, 165, 1.15);

  reefPositions.forEach(([x, y, size]) => {
    ctx.fillStyle = ["#ff8069", "#f7b84f", "#e56bb0"][Math.floor(size * 10) % 3];
    ctx.fillRect(x, y, size * 9, size * 6);
    ctx.fillRect(x + 3, y - size * 3, size * 3, size * 5);
    ctx.fillRect(x + size * 6, y - size * 2, size * 3, size * 4);
  });

  kelpPositions.forEach(([x, y, size], index) => {
    const sway = Math.sin(time * 1.5 + index) * 5;
    ctx.fillStyle = index % 2 ? "#176d60" : "#26866b";
    for (let part = 0; part < 6; part += 1) {
      ctx.fillRect(x + sway * part / 6 + (part % 2) * 3, y - part * size * 4, 3, size * 4);
    }
  });

  rockPositions.forEach(([x, y, size]) => {
    if (y < seabedAt(x) - 30) return;
    ctx.fillStyle = "#53615a";
    ctx.fillRect(x, y, size * 7, size * 3);
    ctx.fillStyle = "#758078";
    ctx.fillRect(x + 3, y, size * 3, 3);
  });

  bubbles.forEach(([x, y, size], index) => {
    const bob = Math.sin(time + index) * 5;
    ctx.strokeStyle = "#d3ffff88";
    ctx.strokeRect(x, y + bob, size * 2, size * 2);
  });

  drawSurfaceFoam(ctx);
}

function drawPalm(ctx, x, groundY, scale) {
  const unit = 4 * scale;
  ctx.fillStyle = "#855a3b";
  ctx.fillRect(x, groundY - 15 * unit, unit * 2, 15 * unit);
  ctx.fillRect(x - unit * 2, groundY - 12 * unit, unit * 2, unit);
  ctx.fillRect(x + unit * 2, groundY - 10 * unit, unit * 2, unit);
  ctx.fillStyle = "#267759";
  ctx.fillRect(x - unit * 4, groundY - 16 * unit, unit * 5, unit * 2);
  ctx.fillRect(x + unit, groundY - 17 * unit, unit * 5, unit * 2);
  ctx.fillRect(x - unit * 3, groundY - 19 * unit, unit * 4, unit * 2);
  ctx.fillRect(x + unit, groundY - 19 * unit, unit * 4, unit * 2);
}

function drawSurfaceFoam(ctx) {
  ctx.fillStyle = "#c8ffff";
  for (let x = 410; x < 2800; x += 70) {
    ctx.fillRect(x, WATER_SURFACE + 1, 24, 2);
  }
}

function drawDarkness(ctx, darkness) {
  if (darkness <= 0) return;
  ctx.fillStyle = `rgba(3, 9, 24, ${darkness * 0.48})`;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
}

function makePositions(count, minX, maxX, minY, maxY, seed) {
  let state = seed;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
  return Array.from({ length: count }, () => [
    minX + random() * (maxX - minX),
    minY + random() * (maxY - minY),
    1 + random() * 2,
  ]);
}

function interpolate(value, start, end, startValue, endValue) {
  const amount = (value - start) / (end - start);
  return startValue + (endValue - startValue) * amount;
}
