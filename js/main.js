import * as THREE from "three";
import { readInput } from "./core/input.js";
import { follow } from "./core/camera.js";
import { createPlayer, updatePlayer, buildPlayer, syncPlayer } from "./entities/player.js";
import { buildMap } from "./world/map.js";
import { drawHud } from "./ui/hud.js";
import { MAP } from "../data/map.js";

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("game"), antialias: true });
const hud = document.getElementById("hud"), ctx = hud.getContext("2d");
const scene = new THREE.Scene();
scene.background = new THREE.Color("#9fdcf0");
scene.fog = new THREE.Fog("#9fdcf0", 700, 2200);
scene.add(new THREE.HemisphereLight("#ffffff", "#806a55", 2));
const sun = new THREE.DirectionalLight("#fff0d0", 1.5);
sun.position.set(1, 2, 0.5); scene.add(sun);
const camera = new THREE.PerspectiveCamera(60, 1, 1, 4000);

function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  hud.width = innerWidth * devicePixelRatio; hud.height = innerHeight * devicePixelRatio;
}
addEventListener("resize", resize); resize();

buildMap(scene);
const player = createPlayer(MAP.spawn), model = buildPlayer(scene);
camera.position.set(player.x - 150, 110, player.y);

let last = performance.now();
function frame(now) {
  // Cap the step so a background tab cannot teleport the player through walls
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  updatePlayer(player, readInput(), dt);
  syncPlayer(model, player);
  follow(camera, player, dt);
  renderer.render(scene, camera);
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  drawHud(ctx, player, "Find your rented house", innerWidth);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
