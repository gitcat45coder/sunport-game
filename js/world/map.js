import { COLORS } from "../config.js";
import { MAP } from "../../data/map.js";

const inside = (x, y, r, [bx, by, bw, bh]) => x - r >= bx && y - r >= by && x + r <= bx + bw && y + r <= by + bh;
const touches = (x, y, r, [bx, by, bw, bh]) =>
  Math.hypot(x - Math.max(bx, Math.min(x, bx + bw)), y - Math.max(by, Math.min(y, by + bh))) < r;

// Walkable means on land (not water) and clear of every building
export const isFree = (x, y, r) => inside(x, y, r, MAP.land) && !MAP.buildings.some(b => touches(x, y, r, b.box));

export function drawMap(ctx) {
  const fill = (color, box) => { ctx.fillStyle = color; ctx.fillRect(...box); };
  fill(COLORS.water, [0, 0, MAP.width, MAP.height]);
  fill(COLORS.sand, MAP.land);
  fill(COLORS.grass, MAP.grass);
  MAP.roads.forEach(r => fill(COLORS.road, r));
  ctx.strokeStyle = COLORS.line; ctx.lineWidth = 3; ctx.setLineDash([18, 16]);
  for (const [x, y, w, h] of MAP.roads) {
    ctx.beginPath();
    if (w > h) { ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); }
    else { ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); }
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.font = "bold 14px system-ui, sans-serif"; ctx.textAlign = "center";
  for (const { name, box: [x, y, w, h] } of MAP.buildings) {
    fill(COLORS.ink, [x + 8, y + 8, w, h]);
    fill(COLORS.roof, [x, y, w, h]);
    ctx.fillStyle = COLORS.paper; ctx.fillText(name, x + w / 2, y + h / 2 + 5);
  }
}
