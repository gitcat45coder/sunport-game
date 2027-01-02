import { COLORS, NAMES, PLAYER } from "../config.js";
import { MAP } from "../../data/map.js";

// The whole map is drawn once, then the minimap shows the part around the player
const S = 0.1, chart = document.createElement("canvas");
chart.width = MAP.width * S; chart.height = MAP.height * S;
const g = chart.getContext("2d");
g.fillStyle = COLORS.water; g.fillRect(0, 0, chart.width, chart.height);
g.scale(S, S); g.lineCap = g.lineJoin = "round";
const line = (points, width, color) => {
  g.beginPath(); points.forEach(p => g.lineTo(...p));
  g.lineWidth = width; g.strokeStyle = color; g.stroke();
};
for (const poly of MAP.land) { g.beginPath(); poly.forEach(p => g.lineTo(...p)); g.fillStyle = COLORS.sand; g.fill(); }
MAP.canals.forEach(c => line(c, 90, COLORS.water));
MAP.roads.forEach(r => line(r.points, r.width, COLORS.road));

export function drawHud(ctx, p, objective, w) {
  const box = (x, y, bw, bh, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, bw, bh); };
  ctx.textAlign = "left"; ctx.font = "bold 15px system-ui, sans-serif";
  box(12, 12, 190, 62, COLORS.ink);
  box(22, 22, 170, 12, COLORS.road);
  box(22, 22, 170 * p.health / PLAYER.health, 12, COLORS.roof);
  ctx.fillStyle = COLORS.paper; ctx.fillText(`$${p.money}`, 22, 62);

  const mw = 220, mh = 170, mx = w - mw - 12;
  box(mx, 12, mw, mh, COLORS.water);
  ctx.save(); ctx.beginPath(); ctx.rect(mx, 12, mw, mh); ctx.clip();
  ctx.drawImage(chart, mx + mw / 2 - p.x * S, 12 + mh / 2 - p.y * S);
  ctx.restore();
  box(mx + mw / 2 - 4, 8 + mh / 2, 8, 8, COLORS.player);

  box(12, 82, Math.min(w - 24, 330), 30, COLORS.ink);
  ctx.fillStyle = COLORS.paper;
  ctx.fillText(objective || `Explore ${NAMES.city}`, 22, 102, Math.min(w - 44, 310));
}
