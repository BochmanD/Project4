// Initializes the canvas and runs the fixed-resolution game loop.
import { createCamera, updateCamera } from "./camera.js";
import { createInput } from "./input.js";
import { drawHud } from "./hud.js";
import { createPlayer, drawPlayer, updatePlayer } from "./player.js";
import { drawWorld, getZoneAt, WORLD_HEIGHT, WORLD_WIDTH } from "./world.js";

const VIEW_WIDTH = 320;
const VIEW_HEIGHT = 180;
const canvas = document.querySelector("#game");
const context = canvas.getContext("2d");
const player = createPlayer();
const input = createInput();
const camera = createCamera(WORLD_WIDTH, WORLD_HEIGHT, VIEW_WIDTH, VIEW_HEIGHT);
let previousTime = 0;
let elapsed = 0;

if (!context) {
  throw new Error("This browser does not support the canvas 2D context.");
}

function frame(timestamp) {
  const deltaTime = Math.min((timestamp - previousTime) / 1000 || 0, 1 / 30);
  previousTime = timestamp;
  elapsed += deltaTime;
  updatePlayer(player, input.getMovement(), deltaTime);
  updateCamera(camera, player, deltaTime);

  const zone = getZoneAt(player.x + player.width / 2, player.y + player.height / 2);
  context.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawWorld(context, camera, elapsed, zone.ambientDarkness);
  context.save();
  context.translate(-Math.round(camera.x), -Math.round(camera.y));
  drawPlayer(context, player, elapsed);
  context.restore();
  drawHud(context, player);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
