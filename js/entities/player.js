import { COLORS, PLAYER } from "../config.js";
import { isFree } from "../world/map.js";

export const createPlayer = ([x, y]) => ({ x, y, angle: Math.PI / 2, health: PLAYER.health, money: PLAYER.money });

export function updatePlayer(p, input, dt) {
  const len = Math.hypot(input.x, input.y);
  if (!len) return;
  const step = (input.run ? PLAYER.run : PLAYER.walk) * dt / len;
  const nx = p.x + input.x * step, ny = p.y + input.y * step;
  // Test each axis on its own so the player slides along walls
  if (isFree(nx, p.y, PLAYER.radius)) p.x = nx;
  if (isFree(p.x, ny, PLAYER.radius)) p.y = ny;
  p.angle = Math.atan2(input.y, input.x);
}

export function drawPlayer(ctx, p) {
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
  ctx.fillStyle = COLORS.player; ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, PLAYER.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = COLORS.ink; ctx.fillRect(3, -3, 7, 6);
  ctx.restore();
}
