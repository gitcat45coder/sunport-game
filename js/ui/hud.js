import { COLORS, NAMES, PLAYER } from "../config.js";
import { MAP } from "../../data/map.js";

export function drawHud(ctx, p, objective, w) {
  const box = (x, y, bw, bh, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, bw, bh); };
  ctx.textAlign = "left"; ctx.font = "bold 15px system-ui, sans-serif";
  box(12, 12, 190, 62, COLORS.ink);
  box(22, 22, 170, 12, COLORS.road);
  box(22, 22, 170 * p.health / PLAYER.health, 12, COLORS.roof);
  ctx.fillStyle = COLORS.paper; ctx.fillText(`$${p.money}`, 22, 62);

  const s = 220 / MAP.width, mw = MAP.width * s, mh = MAP.height * s, mx = w - mw - 12;
  box(mx, 12, mw, mh, COLORS.water);
  const mini = ([x, y, bw, bh], c) => box(mx + x * s, 12 + y * s, bw * s, bh * s, c);
  mini(MAP.land, COLORS.sand);
  MAP.roads.forEach(r => mini(r, COLORS.road));
  MAP.buildings.forEach(b => mini(b.box, COLORS.roof));
  box(mx + p.x * s - 3, 9 + p.y * s, 6, 6, COLORS.ink);

  box(12, 82, Math.min(w - 24, 330), 30, COLORS.ink);
  ctx.fillStyle = COLORS.paper;
  ctx.fillText(objective || `Explore ${NAMES.city}`, 22, 102, Math.min(w - 44, 310));
}
