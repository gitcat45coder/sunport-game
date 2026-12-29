import { MAP } from "../../data/map.js";

const blocked = (x, z) => MAP.buildings.some(({ box: [bx, by, w, h] }) =>
  x > bx - 12 && x < bx + w + 12 && z > by - 12 && z < by + h + 12);

// Chase camera: behind and above the player, moving closer when a building is in the way
export function follow(camera, p, dt) {
  const fx = Math.cos(p.angle), fz = Math.sin(p.angle);
  let back = 0;
  while (back < 150 && !blocked(p.x - fx * (back + 5), p.y - fz * (back + 5))) back += 5;
  const k = 1 - Math.exp(-8 * dt);
  camera.position.x += (p.x - fx * back - camera.position.x) * k;
  camera.position.y += (110 + (150 - back) * 0.5 - camera.position.y) * k;
  camera.position.z += (p.y - fz * back - camera.position.z) * k;
  camera.lookAt(p.x + fx * 60, 20, p.y + fz * 60);
}
