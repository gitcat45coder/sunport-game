import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { COLORS, PLAYER } from "../config.js";
import { isFree } from "../world/map.js";

// angle 0 faces east, -PI/2 faces north
export const createPlayer = ([x, y]) => ({ x, y, angle: 0, health: PLAYER.health, money: PLAYER.money });

export function updatePlayer(p, input, dt) {
  p.angle += input.x * 2.8 * dt;
  const step = -input.y * (input.run ? PLAYER.run : PLAYER.walk) * dt;
  const nx = p.x + Math.cos(p.angle) * step, ny = p.y + Math.sin(p.angle) * step;
  // Test each axis on its own so the player slides along walls
  if (isFree(nx, p.y, PLAYER.radius)) p.x = nx;
  if (isFree(p.x, ny, PLAYER.radius)) p.y = ny;
}

const HEIGHT = 34; // matches the building doors

export function buildPlayer(scene) {
  const group = new THREE.Group();
  group.userData = { clock: new THREE.Clock(), last: null };
  scene.add(group);
  new GLTFLoader().load(new URL("./character.gltf", import.meta.url).href, ({ scene: model, animations }) => {
    // Measure the posed vertices, because the skeleton changes the size of the raw mesh
    model.updateMatrixWorld(true);
    const size = new THREE.Box3().setFromObject(model, true);
    model.scale.setScalar(HEIGHT / (size.max.y - size.min.y));
    model.traverse(o => { o.frustumCulled = false; });
    const mixer = new THREE.AnimationMixer(model), actions = {};
    for (const name of ["Idle", "Walk", "Run"])
      actions[name] = mixer.clipAction(THREE.AnimationClip.findByName(animations, name));
    actions.Idle.play();
    Object.assign(group.userData, { mixer, actions, current: "Idle" });
    group.add(model);
  });
  return group;
}

export function syncPlayer(group, p) {
  const data = group.userData, dt = Math.min(data.clock.getDelta(), 0.05);
  // Signed distance moved along the way the player faces (negative when backing up)
  const moved = data.last ? (p.x - data.last.x) * Math.cos(p.angle) + (p.y - data.last.y) * Math.sin(p.angle) : 0;
  const speed = data.last ? Math.hypot(p.x - data.last.x, p.y - data.last.y) / (dt || 1) : 0;
  data.last = { x: p.x, y: p.y };
  group.position.set(p.x, 0, p.y);
  group.rotation.y = Math.PI / 2 - p.angle;
  if (!data.mixer) return;
  const next = speed < 5 ? "Idle" : speed > (PLAYER.walk + PLAYER.run) / 2 ? "Run" : "Walk";
  if (next !== data.current) {
    data.actions[data.current].fadeOut(0.2);
    data.actions[next].reset().fadeIn(0.2).play();
    data.current = next;
  }
  data.actions[next].timeScale = next === "Idle" ? 1 : (moved < 0 ? -1.3 : 1.3);
  data.mixer.update(dt);
}
