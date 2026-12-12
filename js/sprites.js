// Pixel maps are rasterized once; drawSprite only blits integer-scaled canvases.
import { PALETTE as P } from "./palette.js";

const spriteMaps = {
  playerIdle1: playerMap("idle", 0, false),
  playerIdle2: playerMap("idle", 1, false),
  playerWalk1: playerMap("walk", 0, false),
  playerWalk2: playerMap("walk", 1, false),
  playerWalk3: playerMap("walk", 2, false),
  playerWalk4: playerMap("walk", 3, false),
  playerSwim1: playerMap("swim", 0, false),
  playerSwim2: playerMap("swim", 1, false),
  playerSwim3: playerMap("swim", 2, false),
  playerSwim4: playerMap("swim", 3, false),
  palmTall: [
    "...............LLL......", ".............LLLLLLL....",
    "......LLLLLLLLLLL.......", "....LLLLLLL.............",
    ".......LLLLLLLLLLLL.....", "..LLLLLLLLLLL............",
    "..........LLL...LLL......", "...........LL...LLLL......",
    "............L..LLL........", "...........L...LL..........",
    "..........T...LL...........", "..........T..LL............",
    ".........AT.LL.............", ".........AT.L..............",
    "........TAT.L..............", "........TAT.................",
    ".......T.T..................", ".......T.T..................",
    "......T..T..................", "......T..T..................",
    ".....T...T..................", ".....T...T..................",
    "....T....T..................", "....T....T..................",
    "...T.....T..................", "...T.....T..................",
    "..T......T..................", "..T......T..................",
    ".T.......T..................", ".T.......T..................",
    "TT.......TT.................", "TT........T..................",
  ],
  palmLean: [
    ".........LLLLLLL..........", ".......LLLLLLLLLLL........",
    "...LLLLLLLLLLL.............", ".....LLLLLLLLLLLLLL........",
    "..........LLLLLL...........",
    "...........LLL...LLL.........", "..........LLL...LLLL..........",
    ".........LLL...LLL............", "..........L...LLL..............",
    ".........T...LL................", "........AT..LL.................",
    "........AT.LL..................", ".......TAT.L...................",
    ".......TAT........................", "......T.T.......................",
    "......T.T.......................", ".....T..T........................",
    ".....T..T........................", "....T...T.........................",
    "....T...T.........................", "...T....T..........................",
    "...T....T..........................", "..T.....T...........................",
    "..T.....T...........................", ".T......T............................",
    ".T......T............................", "T.......T.............................",
    "T.......T.............................", "........T.............................",
    "........T.............................", ".......TT.............................",
    ".......T..............................",
  ],
  palmShort: [
    "...........LLLLL......", ".........LLLLLLLLL....",
    "...LLLLLLLLLLL........", ".....LLLLLLLLLLLL.....",
    "..........LLL...LLL....", "...........LL..LLLL.....",
    "............L..LL.......", "...........T..LL.........",
    "..........AT.LL..........", "..........AT.L...........",
    ".........TAT.............", ".........T.T.............",
    "........T..T.............", "........T..T.............",
    ".......T...T..............", "......T....T.............",
    ".....T.....T.............", "....T......T.............",
    "...T.......T.............", "..T........T.............",
    ".T.........T.............", "T..........T.............",
    "T..........T.............", "TT.........TT............",
  ],
  islandGrass: [
    ".....LL.....", "...LLlLL....", ".LLlLLlLLL...", "LLlLLlLLlLL..",
    "..LLlLLlLL...", "....LLlLL....",
  ],
  islandSand: [
    "..AA......", ".AtAA.....", "..ttA..a..", "...TtAAA..", ".....A....",
  ],
  chessTable: [
    ".....OOOOOOO.....", "....OTTTTTTTO....", "...OTTttttTTTO...",
    "...OTtATtATtTO...", "...OTTttttTTTO...", "....OTTTTTTTO....",
    ".....OOOOOOO.....", "........O.........", "........O.........",
    "..OOOO..O..OOOO...", ".OTTTTO.O.OTTTTO..",
  ],
  islandLighthouse: [
    "......OOOOOO......", "......OQQQQO......", "......OYYYYO......",
    "......OQQQQO......", "......OOOOOO......", "........OO.........",
    ".......OTTO........", "......OTTTTO.......", ".....OTTTTTTO......",
    "....OTTTTTTTTO.....", "...OTTTTTTTTTTO....", "..OTTTTTTTTTTTTO...",
    ".OOOOOOOOOOOOOOOOO.", ".....OOOOOOO........",
  ],
  chessNpc: [
    "......HHHH......", ".....HHHHHH.....", ".....OHssHO.....",
    ".....OssGGO.....", "......OOOO......", "....OORRRROO....",
    "...ORRRRRRRRO...", "...ORRRYYRRRO...", "...ORRRRRRRRO...",
    "....OOOOOOOO....", ".....OBBBBO......", "....OBBBBBBO.....",
    "....OOBBBOO......", ".....OO..OO......", ".....OO..OO......",
    "....OOOO.OOOO....",
  ],
  chessWhiteKing: chessPieceMap("king", "Z"),
  chessWhiteQueen: chessPieceMap("queen", "Z"),
  chessWhiteRook: chessPieceMap("rook", "Z"),
  chessWhiteBishop: chessPieceMap("bishop", "Z"),
  chessWhiteKnight: chessPieceMap("knight", "Z"),
  chessWhitePawn: chessPieceMap("pawn", "Z"),
  chessBlackKing: chessPieceMap("king", "z"),
  chessBlackQueen: chessPieceMap("queen", "z"),
  chessBlackRook: chessPieceMap("rook", "z"),
  chessBlackBishop: chessPieceMap("bishop", "z"),
  chessBlackKnight: chessPieceMap("knight", "z"),
  chessBlackPawn: chessPieceMap("pawn", "z"),
  coralBranch: [
    ".....O......", ".....C..O...", "....OCO.c...", "...OCCO.c...", "...C.O.CC...",
    "...c.O.C....", "..OCC.O.C...", "..C...O.c....", ".OCC...O.C...",
    ".c.....O.C...", "OCC.....OCC..", "CCCC....CCC..",
  ],
  coralFan: [
    ".....O......", "...OPOCO....", "..OPCOCCO...", ".OCOCCOCCO..",
    "OCCOCCOCCO..", "PPCCCCCPP...", "OCCOCCOCC....",
    ".OCCOCCO.....", "..OCCO.......", "...CCC........",
  ],
  coralBrain: [
    "...OOOOOO....", "..OCCCOCCO...", ".OCOCCOCCCO..", "OCCOCCCOCCCO.",
    "OCOCCOCCOCCO.", "OCCOCCCOCCCO.", ".OCCOCCOCCO..", "..OCCOCCO....",
    "...OOOOOO.....",
  ],
  anemone: [
    "...L...L....", ".L.L.L.L.L..", "..L.L.L.L...", "...OCOO.....",
    "..OCCCOO....", ".OCOCCCOO...", ".OCCCCCCO...", "..OOOOOO....",
  ],
  kelpLeaf: ["....KK......", "..KKkKK.....", "KKKkkkkKK...", ".KKkKK......."],
  grass: ["....LL...", "..LLlLL..", ".LLlLL....", "LLlLL......"],
  pebble: ["..OOOO..", ".OSSSSO.", "OSSSSSSO", ".OOOOOO."],
  coconut: ["..OO..", ".OTTO.", "OOTTTO", ".OOOO."],
  fish: [
    "....OOOOOO....", "..OOOCCCCOOO..", "OOCCCCCCCCC OO".replaceAll(" ", ""),
    "OOCCCCCCCCCCOO", "..OOOCCCCOOO..", "....OOOOOO....",
  ],
  jellyfishLantern: [
    "...OOOO...",
    "..OPPPOO..",
    ".OCCCCCCO.",
    "OCCCCCCCCO",
    ".OCCCCCCO.",
    "...O..O...",
    "..O....O..",
    ".O......O.",
  ],
  seaTurtle: [
    "......OOOOOO......",
    "...OOOKKKKKOOO....",
    "..OKKKkkkkKKKKO...",
    ".OKKkkkkkkkkKKO...",
    "OKKkkkkkkkkkkKKOOO",
    ".OKKKkkkkKKKKKOOO.",
    "..O..KKKKKK..O.....",
    "...OOO....OOO......",
  ],
  projectShip1: [
    "....................", "......OOOOOO........", "....OOSSSSSSOO.......",
    "..OOSSSSSSSSSSSOO.....", "OOSSSSSSSSSSSSSSSOO...", "OOOOOOOOOOOOOOOOOOOO",
    "..TTTTTTTTTTTTTTTT..", "...TTTTTTTTTTTTTT...", "....TTTTTTTTTTTT....",
  ],
  projectShip2: [
    "....................", "........OOOO........", "......OOSSSSOO......",
    "....OOSSSSSSSSSOO....", "..OOSSSSSSSSSSSSSOO..", "OOOOOOOOOOOOOOOOOOOO",
    "..TTTTTTTTTTTTTTTT..", "...TTTTTTTTTTTTTT...", "....TTTTTTTTTTTT....",
  ],
  projectShip3: [
    "....................", "....OOOOOOOO........", "..OOSSSSSSSSOO.......",
    "OOSSSSSSSSSSSSSOO....", "SSSSSSSSSSSSSSSSSSOO.", "OOOOOOOOOOOOOOOOOOOO",
    "..TTTTTTTTTTTTTTTT..", "...TTTTTTTTTTTTTT...", "....TTTTTTTTTTTT....",
  ],
  trenchRock: [
    ".....OOOOOO.......", "...OOUUUUOOO......", ".OOUUUUUUUUUOO....",
    "OUUUUUUUUUUUUUOO..", "OOUUUUUUUUUUUUOO...", ".OOOOOOOOOOOOO.....",
  ],
  trenchTubeWorm: [
    "....OO....", "...OCCO...", "..OCccCO..", "...OCCO...",
    "....OO....", "....OO....", "...OOOO...", "..OTTTTO..",
  ],
  trenchPlankton: [
    "..V.", ".VVV", "..V.",
  ],
  anglerfish: [
    "..................OOO.....", ".................O..O......",
    "................O...O......", "................O..O.......",
    "...............O...O........", "......OOO......O..O.........",
    ".....OkkkOOOOOOO.O..........", "....OkkkkkkkkkkkOOO.........",
    "...OkkkkkkkkkkkkkkO.........", "..OkkkkkKkkkkkkkQO..........",
    ".OkkkkkkkkkkkkkkkkO.........", "..OkkkkkkkkkkkkkkOO..........",
    "...OOkkkkkkkkkkOO............", ".....OOOOOOOOOO..............",
    "........O...O................", ".......OO...OO...............",
  ],
  anglerfishLure: [".Y.", "YVY", "YYY", ".Y."],
  chestCommonClosed: [
    "...OOOOOOOO...",
    "..OTTTTTTTTO..",
    "..OFFFFFFFFO..",
    ".OFFFFFFFFFFO.",
    "OFFFFFFFFFFFFO",
    "OFTTTTTTTTTTFO",
    "OFTTTTTTTTTTFO",
    "OFFFFFFFFFFFFO",
    ".OFFFFFFFFFFO.",
    "..OOOOOOOOOO..",
  ],
  chestCommonOpen: [
    "...OOOOOOOO...",
    "..OTTTTTTTTO..",
    "..OFFFFFFFFO..",
    ".OFFFFFFFFFFO.",
    "OFFFFFFFFFFFFO",
    "OFTTTTTTTTTTFO",
    "OFTTTTTTTTTTFO",
    "OFOOOOYYOOOFFO",
    ".OOOOOYYOOOOO.",
    "..OOOOOOOOOO..",
  ],
  chestRareClosed: [
    "...OOOOOOOO...",
    "..OMMMMMMMMO..",
    "..OFFFFFFFFO..",
    ".OFFFFFFFFFFO.",
    "OMFFFFFFFFFFMO",
    "OMMMMMMMMMMMMMO",
    "OMFFFFFFFFFFMO",
    "OFFFFFFFFFFFFO",
    ".OMMMMMMMMMMO.",
    "..OOOOOOOOOO..",
  ],
  chestRareOpen: [
    "...OOOOOOOO...",
    "..OMMMMMMMMO..",
    "..OFFFFFFFFO..",
    ".OFFFFFFFFFFO.",
    "OMFFFFFFFFFFMO",
    "OMMMMMMMMMMMMO",
    "OMFFFFFFFFFFMO",
    "OFOOOOYYOOOFFO",
    ".OOOOOYYOOOOO.",
    "..OOOOOOOOOO..",
  ],
  chestLegendaryClosed: [
    "...OOOOOOOO...",
    "..OYYYYYYYYO..",
    "..OEEEEEEEEO..",
    ".OYYYYYYYYYYO.",
    "OYEYYYYYYYYEYO",
    "OYYYYYYYYYYYYO",
    "OYYYYYOOYYYYYO",
    "OYYYYYOOYYYYYO",
    ".OYYYYYYYYYYO.",
    "..OOOOOOOOOO..",
  ],
  chestLegendaryOpen: [
    "...OOOOOOOO...",
    "..OYYYYYYYYO..",
    "..OEEEEEEEEO..",
    ".OYYYYYYYYYYO.",
    "OYEYYYYYYYYEYO",
    "OYYYYYYYYYYYYO",
    "OYYYYYOOYYYYYO",
    "OYOYYOYYOYYOYO",
    ".OOOOOYYOOOOO.",
    "..OOOOOOOOOO..",
  ],
  rock: [
    "....OOOOOO....", "..OOSSSSOOOO..", ".OOSSSSSSSSOO.", "OOSSSSSSSSSSOO",
    "OOSSSSSSSSSSOO", ".OOOSSSSSSOOO..", "..OOOOOOOOOO...",
  ],
  shell: ["...OO...", ".OCCCO..", "OCCCCCCO", ".OCCCCO.", "..OOOO.."],
  starfish: [
    "......CC.......", "......CC.......", "....OOCCOO.....", "..OOCCCCCCOO...",
    "OOOCCCCCCCCOOO.", ".OOOCCCCCCOOO..", "...OCCCCCCO.....",
    "..OOCCCCCCOO....", ".OO.CC..CC.OO...", "OO..CC..CC..OO..",
  ],
  cloud: [
    "........OOOOOO........", ".....OOOOQQQQOOOO.....", "...OOQQQQQQQQQQOOO....",
    "..OQQQQQQQQQQQQQQQOO..", ".OQQQQQQQQQQQQQQQQQQO.", "OOOOOOOOOOOOOOOOOOOOOO",
  ],
  bird: ["OO...OO", ".OO.OO.", "..OOO.."],
  umbrella: [
    ".........OOOOOOO........", "......OOOCCCCCCCOOO......",
    "...OOOCCCCCCCCCCCCCOOO...", ".OOCCCCCCCCCCCCCCCCCCCOO.",
    "OOOOOOOCCCCCCCCCCCOOOOOOO",
    ".......O.O.O.O.O..........", ".......O.O.O.O.O..........",
    ".......O...O...O..........",
  ],
  towel: [
    "OOOOOOOOOOOOOOOOOOOOOOOOOOOO", "OCCCCYYCCCCYYCCCCYYCCCCYYCCO",
    "OCCCCYYCCCCYYCCCCYYCCCCYYCCO", "OCCCCYYCCCCYYCCCCYYCCCCYYCCO",
    "OCCCCYYCCCCYYCCCCYYCCCCYYCCO", "OOOOOOOOOOOOOOOOOOOOOOOOOOOO",
  ],
};

const paletteKeys = {
  O: "outline", S: "skinShadow", s: "skin", h: "skin", H: "hair",
  J: "hair", G: "shadow", W: "tank", R: "shirt", r: "coralLight",
  B: "shorts", b: "shortsLight", Y: "coralYellow", F: "earth", M: "oceanLight",
  N: "snorkel", L: "leaf", l: "leafLight", D: "leafDark", T: "sandShadow",
  t: "sand", a: "sandLight", C: "coral", c: "coralLight", P: "coralPink",
  X: "coralYellow", Q: "cloud", E: "sandBright", K: "kelp", k: "kelpLight",
  V: "planktonGlow",
  Z: "chessLightPiece", z: "chessDarkPiece",
  A: "sandLight",   U: "earth",
};

const cache = new Map();
for (const [name, rows] of Object.entries(spriteMaps)) {
  cache.set(name, rasterize(rows));
}
for (let variant = 1; variant <= 3; variant += 1) {
  cache.set(`sand${variant}`, rasterize(tileMap(variant, false)));
  cache.set(`seabed${variant}`, rasterize(tileMap(variant, true)));
}

export const PLAYER_SPRITE_SCALE = 1;

export function drawSprite(ctx, name, x, y, { scale = 1, flipX = false } = {}) {
  const image = cache.get(name);
  if (!image) throw new Error(`Unknown sprite: ${name}`);
  const drawX = Math.round(x);
  const drawY = Math.round(y);
  const drawScale = Math.max(1, Math.round(scale));
  ctx.imageSmoothingEnabled = false;
  if (flipX) {
    ctx.save();
    ctx.translate(drawX + image.width * drawScale, drawY);
    ctx.scale(-1, 1);
    ctx.drawImage(image, 0, 0, image.width * drawScale, image.height * drawScale);
    ctx.restore();
  } else {
    ctx.drawImage(image, drawX, drawY, image.width * drawScale, image.height * drawScale);
  }
}

export function spritePattern(ctx, name) {
  const image = cache.get(name);
  if (!image) throw new Error(`Unknown sprite: ${name}`);
  return ctx.createPattern(image, "repeat");
}

function rasterize(rows) {
  const width = Math.max(...rows.map((row) => row.length));
  const image = document.createElement("canvas");
  image.width = width;
  image.height = rows.length;
  const context = image.getContext("2d");
  context.imageSmoothingEnabled = false;
  rows.forEach((row, y) => {
    [...row].forEach((pixel, x) => {
      if (pixel === ".") return;
      const color = P[paletteKeys[pixel]];
      if (!color) throw new Error(`Unmapped sprite pixel: ${pixel}`);
      context.fillStyle = color;
      context.fillRect(x, y, 1, 1);
    });
  });
  return image;
}

function playerMap(mode, frame, swimming) {
  const breathing = mode === "idle" ? (frame % 2) : 0;
  const armA = frame % 2 ? "....OOssssOO........" : "...OOOssssOO.........";
  const armB = frame % 2 ? "................OOOssO" : ".................OOssO";
  const top = [
    ".........HHHHHH......",
    ".......HHHHHHHHHH....",
    "......HHHHHHHHHHHH...",
    ".....OOHHHHHHHHHHOO..",
    "....OHJHHHHHHHHHJJHO.",
    "...OHHHHHHHHHHHHHHHHO",
    "...OHsssssOOssssssHO..",
    "...OssssssOGGsssssO...",
    "...OssssssOGGsssssO...",
    "...OssshhhsssshhhsO...",
    "...OOssssssssssssOO...",
    ".....OOssssssOO........",
    "......OOOssOO...........",
  ];
  const shirt = [
    "....OORRRRRRRROO...",
    "...ORRrRRWYRRrRRO..",
    "..ORRYRWWWORRRYRO..",
    "..ORrRRWWWORrRRRO..",
    "...ORRRYWWWRYRRO...",
    "...ORRRRWWWRRRRO...",
    "....OOORRRRROOO.....",
    "......OBBBBBBO........",
    ".....OBbBBBBbBO.......",
    ".....OBBYYBBYBO.......",
    ".....OBBBBBBBBO.......",
    ".....OOBBBBBBOO.......",
  ];
  const rash = [
    "....OODDDDDDDDOO...",
    "...ODDkDDDDDDkDDO..",
    "..ODDDDDDDODDDDDO..",
    "..ODDkDDDDODDkDDO..",
    "...ODDDDDDODDDDO...",
    "...ODDDDDDDDDDDO...",
    "....OOODDDDOOO......",
    "......OBBBBBBO........",
    ".....OBbBBBBbBO.......",
    ".....OBBYYBBYBO.......",
    ".....OBBBBBBBBO.......",
    ".....OOBBBBBBOO.......",
  ];
  let armLeft = armA;
  let armRight = armB;
  let legLeft = ".....OFFOOFFFFOO........";
  let legRight = "........OOFFFFOO........";
  if (mode === "walk") {
    armLeft = frame % 2 ? "...OOssOO........" : "....OOssOO.......";
    armRight = frame % 2 ? "..............OOssO" : "...............OOssO";
    legLeft = frame === 0 || frame === 3 ? "....OOOFFFOO........." : "......OOFFFFOO........";
    legRight = frame === 1 || frame === 2 ? "........OOOFFFOO......." : ".......OOFFFFOO.......";
  } else if (swimming) {
    armLeft = frame % 2 ? "OOOssssOOO........" : "...OOssssOOO.....";
    armRight = frame % 2 ? "...........OOssssOOO" : "..............OOssssOO";
    legLeft = frame % 2 ? "...OOOFFFFOO..........." : ".....OOFFFFOOO.........";
    legRight = frame % 2 ? ".........OOOFFFFOO......." : ".......OOFFFFOOO.........";
  }
  const swimHead = [
    ".........HHHHHH......", ".......HHHHHHHHHH....",
    "......HHHHHHHHHHHH...", ".....OOHHHHHHHHHHOO..",
    "....OHJHHHHHHHHHJJHO.", "...OHHHHHHHHHHHHHHHHO",
    "...ONssssOOssssssHO..", "...OssssssOGGsssssO...",
    "...OssssssOGGsssssO...", "...OssshhhsssshhhsO...",
    "...OOssssssssssssOO...", ".....OOssssssOO........",
    "......OOOssOO...........",
  ];
  const upper = swimming ? swimHead : top;
  const body = swimming ? rash : shirt;
  const rows = [...upper];
  if (breathing) rows[12] = ".......OOOssOO............";
  rows.push(...body);
  for (let index = 0; index < 3; index += 1) rows.push(index === 1 ? armLeft : armRight);
  rows.push(legLeft, legRight, "......OO......OO..........");
  if (!swimming) rows.push(".....OFFFFO..OFFFFO........");
  else rows.push("......OO.......OO..........");
  rows.push("........................");
  while (rows.length < 32) rows.push("........................");
  if (swimming) {
    rows[3] = ".....OOHHHHHHHHHHOO..";
    rows[4] = "....OHJHHHHHHHHHJJHO.";
    rows[5] = "...ONHHHHHHHHHHHHHHO";
  }
  return rows.slice(0, 32).map((row) => row.slice(0, 24));
}

function tileMap(variant, seabed) {
  const base = seabed
    ? ["................", "...t............", ".............T..", "......t........."]
    : ["................", "....t...........", "...........a....", "..a............."];
  const rows = [];
  for (let y = 0; y < 16; y += 1) {
    const source = base[y % base.length];
    rows.push([...source].map((pixel, x) => {
      if (pixel === ".") return ".";
      if (seabed) return pixel === "T" ? "T" : "t";
      return pixel === "a" ? "a" : "t";
    }).join(""));
  }
  return rows;
}

function chessPieceMap(type, fill) {
  const crowns = {
    king: ["......O......", ".....O@O.....", "......@......", "....O@@@@O..."],
    queen: ["....O.@.O....", ".....O@O.....", "...O@@@@@O...", "....O@@@O...."],
    rook: ["...O@.O.@O...", "...O@@@@@O...", "....O@@@O....", "....O@@@O...."],
    bishop: ["......O......", ".....O@O.....", "....O@@@O....", ".....O@O....."],
    knight: ["....OOOO......", "...O@@@O......", "..O@@@@OOO....", "..O@@@@@@O...."],
    pawn: [".....OOO.....", "....O@@@O....", ".....OOO.....", "......O......"],
  };
  return [
    ...crowns[type].map((row) => row.replaceAll("@", fill)),
    ...[
    ".....O@O.....", "....O@@@O....", "...O@@@@@O...",
    "...O@@@@@O...", "....O@@@O....", ".....O@O.....",
    "....O@@@O....", "...O@@@@@O...", "..OOOOOOOOO..",
    ].map((row) => row.replaceAll("@", fill)),
  ];
}
