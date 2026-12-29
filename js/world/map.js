import * as THREE from "three";
import { COLORS } from "../config.js";
import { MAP } from "../../data/map.js";

const inside = (x, y, r, [bx, by, bw, bh]) => x - r >= bx && y - r >= by && x + r <= bx + bw && y + r <= by + bh;
const touches = (x, y, r, [bx, by, bw, bh]) =>
  Math.hypot(x - Math.max(bx, Math.min(x, bx + bw)), y - Math.max(by, Math.min(y, by + bh))) < r;

// Walkable means on land (not water) and clear of every building
export const isFree = (x, y, r) => inside(x, y, r, MAP.land) && !MAP.buildings.some(b => touches(x, y, r, b.box));

// A map rectangle becomes a block: map x stays x, map y becomes z
function block(scene, [x, y, w, d], height, top, color) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, height, d), new THREE.MeshLambertMaterial({ color }));
  mesh.position.set(x + w / 2, top - height / 2, y + d / 2);
  scene.add(mesh);
}

function label(scene, text, x, y, z) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 96;
  const g = c.getContext("2d");
  g.fillStyle = COLORS.ink; g.fillRect(0, 0, 512, 96);
  g.fillStyle = COLORS.paper; g.font = "bold 48px system-ui, sans-serif";
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 256, 50);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
  sprite.position.set(x, y, z); sprite.scale.set(112, 21, 1);
  scene.add(sprite);
}

export function buildMap(scene) {
  block(scene, [-2000, -2000, 6000, 5500], 10, -6, COLORS.water);
  block(scene, MAP.land, 20, -0.6, COLORS.sand);
  block(scene, MAP.grass, 1, 0, COLORS.grass);
  // Pavements sit just under the roads
  MAP.roads.forEach(([x, y, w, h]) =>
    block(scene, w > h ? [x, y - 18, w, h + 36] : [x - 18, y, w + 36, h], 1, 0.2, "#d9d4c7"));
  MAP.roads.forEach(([x, y, w, h], i) => {
    block(scene, [x, y, w, h], 1, 0.4 + i * 0.05, COLORS.road);
    const long = w > h;
    for (let p = 10; p < (long ? w : h); p += 36)
      block(scene, long ? [x + p, y + h / 2 - 2, 18, 4] : [x + w / 2 - 2, y + p, 4, 18], 1, 0.7, COLORS.line);
  });
  const paints = ["#ff8a70", "#ffd166", "#6fd3c1", "#f7a8c4", "#9db8ff", "#fff1d6"].map(windows);
  const roof = new THREE.MeshLambertMaterial({ color: "#f4efe6" });
  MAP.buildings.forEach(({ name, box, height = 80 }, i) => {
    const [x, y, w, d] = box, side = paints[i % paints.length];
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, height, d), [side, side, roof, roof, side, side]);
    mesh.position.set(x + w / 2, height / 2, y + d / 2);
    scene.add(mesh);
    block(scene, [x - 3, y - 3, w + 6, d + 6], 6, height + 6, "#f4efe6");
    if (name) label(scene, name, x + w / 2, height + 30, y + d / 2);
  });
}

// One painted wall with rows of windows, shared by buildings of the same colour
function windows(color) {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = color; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#3d6f8e";
  for (let row = 10; row < 120; row += 30)
    for (let col = 12; col < 120; col += 30) g.fillRect(col, row, 16, 18);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({ map });
}
