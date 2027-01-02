import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { COLORS } from "../config.js";
import { MAP } from "../../data/map.js";
export { isFree } from "../../data/map.js";

const paint = color => new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide });

// A flat strip following a line, optionally dashed
function ribbon(scene, points, width, y, color, dashed) {
  const v = [];
  points.forEach(([bx, by], i) => {
    if (!i || (dashed && i % 2)) return;
    const [ax, ay] = points[i - 1], len = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / len, uy = (by - ay) / len, nx = -uy * width / 2, ny = ux * width / 2;
    const e = dashed ? 0 : width * 0.2; // overlap the pieces so bends have no gaps
    const x0 = ax - ux * e, y0 = ay - uy * e, x1 = bx + ux * e, y1 = by + uy * e;
    v.push(x0 + nx, y, y0 + ny, x1 + nx, y, y1 + ny, x1 - nx, y, y1 - ny,
           x0 + nx, y, y0 + ny, x1 - nx, y, y1 - ny, x0 - nx, y, y0 - ny);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(v.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  scene.add(new THREE.Mesh(g, paint(color)));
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
  const loaders = {}, models = {};
  // Each model pack has its own colour texture
  const loader = tex => loaders[tex] ??= new GLTFLoader(new THREE.LoadingManager().setURLModifier(
    url => url.endsWith("colormap.png") ? "data:image/png;base64," + data.tex[tex] : url));
  await Promise.all(Object.entries(data.models).map(async ([name, { t, d }]) => {
    const bytes = Uint8Array.from(atob(d), c => c.charCodeAt(0));
    const root = (await loader(t).parseAsync(bytes.buffer, "")).scene;
    root.getObjectByName(name.split("/").pop())?.position.set(0, 0, 0);
    root.updateMatrixWorld(true);
    root.traverse(o => { if (o.isMesh) o.material.metalness = 0; }); // otherwise trees look black
    models[name] = root;
  }));
  return models;
}

export async function buildMap(scene) {
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(30000, 30000), paint(COLORS.water));
  sea.rotation.x = -Math.PI / 2; sea.position.set(MAP.width / 2, -12, MAP.height / 2);
  scene.add(sea);
  MAP.land.forEach((poly, i) => {
    const shape = new THREE.Shape(poly.map(p => new THREE.Vector2(...p)));
    const ground = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 14, bevelEnabled: false }),
      paint(i === 1 ? COLORS.sand : COLORS.grass));
    ground.rotation.x = Math.PI / 2; ground.position.y = -0.5;
    scene.add(ground);
    ribbon(scene, [...poly, poly[0]], 60, -0.2, COLORS.sand);
  });
  MAP.canals.forEach(c => ribbon(scene, c, 90, 0, COLORS.water));
  for (const q of MAP.roads) {
    ribbon(scene, q.points, q.width + 40, 0.4, "#cfc9bc");
  }
  for (const q of MAP.roads) {
    ribbon(scene, q.points, q.width, 1, COLORS.road);
    ribbon(scene, q.points, 4, 1.4, COLORS.line, true);
  }

  const models = await loadModels(), spots = new Map(), dummy = new THREE.Object3D();
  // Copies are grouped by area, so areas out of view are not drawn
  const put = (name, x, y, z, scale, turn) => {
    dummy.position.set(x, y, z); dummy.scale.setScalar(scale); dummy.rotation.y = turn; dummy.updateMatrix();
    const key = `${name}|${Math.floor(x / 1500)}|${Math.floor(z / 1500)}`;
    if (!spots.has(key)) spots.set(key, { name, list: [] });
    spots.get(key).list.push(dummy.matrix.clone());
  };
  for (const b of MAP.buildings) {
    put(b.model, b.x, 0, b.y, b.scale, b.turn);
    if (b.name) label(scene, b.name, b.x, 150, b.y);
  }
  for (const p of MAP.props) put(p.model, p.x, p.water ? -12 : 0, p.y, p.scale, p.turn);
  for (const { name, list } of spots.values()) models[name].traverse(part => {
    if (!part.isMesh) return;
    const copies = new THREE.InstancedMesh(part.geometry, part.material, list.length);
    list.forEach((m, i) => copies.setMatrixAt(i, m.clone().multiply(part.matrixWorld)));
    scene.add(copies);
  });
}
