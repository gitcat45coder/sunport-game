import { readInput } from "./core/input.js";
import { follow } from "./core/camera.js";
import { createPlayer, updatePlayer, drawPlayer } from "./entities/player.js";
import { drawMap } from "./world/map.js";
import { drawHud } from "./ui/hud.js";
import { MAP } from "../data/map.js";

const canvas = document.getElementById("game"), ctx = canvas.getContext("2d");
function resize() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
}
addEventListener("resize", resize); resize();

const player = createPlayer(MAP.spawn);
let last = performance.now();
function frame(now) {
  // Cap the step so a background tab cannot teleport the player through walls
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  updatePlayer(player, readInput(), dt);
  const w = innerWidth, h = innerHeight, cam = follow(player, MAP, w, h);
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  ctx.save(); ctx.translate(-cam.x, -cam.y);
  drawMap(ctx); drawPlayer(ctx, player);
  ctx.restore();
  drawHud(ctx, player, "Find your rented house", w);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
