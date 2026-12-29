import * as THREE from "three";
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

export function buildPlayer(scene) {
  const group = new THREE.Group();
  const part = (w, h, d, x, y, color) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));
    m.position.set(x, y, 0); group.add(m);
  };
  part(10, 14, 14, 0, 7, COLORS.ink);      // legs
  part(12, 16, 18, 0, 22, COLORS.player);  // body
  part(11, 11, 11, 0, 36, COLORS.sand);    // head
  part(4, 3, 8, 7, 37, COLORS.ink);        // face, shows direction
  scene.add(group);
  return group;
}

export function syncPlayer(group, p) {
  group.position.set(p.x, 0, p.y);
  group.rotation.y = -p.angle;
}
