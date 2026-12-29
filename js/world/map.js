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
  MAP.roads.forEach(([x, y, w, h], i) => {
    block(scene, [x, y, w, h], 1, 0.4 + i * 0.05, COLORS.road);
    const long = w > h;
    for (let p = 10; p < (long ? w : h); p += 36)
      block(scene, long ? [x + p, y + h / 2 - 2, 18, 4] : [x + w / 2 - 2, y + p, 4, 18], 1, 0.7, COLORS.line);
  });
  MAP.buildings.forEach(({ name, box }, i) => {
    const [x, y, w, d] = box, height = 70 + (i % 3) * 25;
    block(scene, box, height, height, COLORS.roof);
    block(scene, [x - 4, y - 4, w + 8, d + 8], 8, height + 8, COLORS.ink);
    label(scene, name, x + w / 2, height + 30, y + d / 2);
  });
}
