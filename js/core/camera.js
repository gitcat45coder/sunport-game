import { inBuilding } from "../../data/map.js";

// Chase camera: behind and above the player, moving closer when a building is in the way
export function follow(camera, p, dt) {
  const fx = Math.cos(p.angle), fz = Math.sin(p.angle);
  let back = 0;
  while (back < 95 && !inBuilding(p.x - fx * (back + 5), p.y - fz * (back + 5), 12)) back += 5;
  const k = 1 - Math.exp(-8 * dt);
  camera.position.x += (p.x - fx * back - camera.position.x) * k;
  camera.position.y += (62 + (95 - back) * 0.5 - camera.position.y) * k;
  camera.position.z += (p.y - fz * back - camera.position.z) * k;
  camera.lookAt(p.x + fx * 40, 28, p.y + fz * 40);
}
