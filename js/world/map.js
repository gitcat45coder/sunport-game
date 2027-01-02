import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { COLORS } from "../config.js";
import { MAP, TILE, ORIGIN, LINES } from "../../data/map.js";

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

async function loadModels() {
  const data = await (await fetch(new URL("./models.json", import.meta.url))).json();
  const manager = new THREE.LoadingManager();
  // The building models share one colour texture, stored alongside them
  manager.setURLModifier(url => url.endsWith("colormap.png") ? "data:image/png;base64," + data.colormap : url);
  const loader = new GLTFLoader(manager), models = {};
  await Promise.all(Object.keys(data).filter(n => n !== "colormap").map(async name => {
    const bytes = Uint8Array.from(atob(data[name]), c => c.charCodeAt(0));
    models[name] = (await loader.parseAsync(bytes.buffer, "")).scene;
    // Some files place the model away from its centre, so move it back
    models[name].getObjectByName(name)?.position.set(0, 0, 0);
  }));
  return models;
}

export async function buildMap(scene) {
  block(scene, [-3000, -3000, 9000, 9000], 10, -12, COLORS.water);
  block(scene, MAP.land, 20, -4, COLORS.sand);
  block(scene, MAP.grass, 4, -1, "#b9b6b0");
  const models = await loadModels();
  const put = (name, x, y, z, scale, turn = 0) => {
    const m = models[name].clone();
    m.position.set(x, y, z); m.scale.setScalar(scale); m.rotation.y = turn;
    scene.add(m);
  };
  for (let i = 0; i < 21; i++) for (let j = 0; j < 21; j++) {
    const alongX = LINES.includes(j), alongY = LINES.includes(i);
    if (!alongX && !alongY) continue;
    const crossing = (alongX && (LINES.includes(i - 1) || LINES.includes(i + 1))) ||
      (alongY && (LINES.includes(j - 1) || LINES.includes(j + 1)));
    const name = alongX && alongY ? "road_crossroad" : crossing ? "road_crossing" : "road_straight";
    put(name, ORIGIN + (i + 0.5) * TILE, -1, ORIGIN + (j + 0.5) * TILE, TILE, alongY && !alongX ? Math.PI / 2 : 0);
  }
  for (const x of LINES.slice(0, 4)) for (const y of LINES.slice(0, 4))
    for (const [dx, dy, turn] of [[1.1, 1.1, Math.PI / 2], [4.9, 4.9, -Math.PI / 2]])
      put("light_curved", ORIGIN + (x + dx) * TILE, 0, ORIGIN + (y + dy) * TILE, 140, turn);
  for (const { name, model, box: [x, y, w, d], scale, turn } of MAP.buildings) {
    put(model, x + w / 2, 0, y + d / 2, scale, turn);
    if (name) label(scene, name, x + w / 2, 110, turn ? y - 10 : y + d + 10);
  }
}
