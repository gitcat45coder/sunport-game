// Sunport: an original bay city. Sketch coordinates are multiplied by K to get world pixels.
const FOOT = {"building-a":[0.88,1.29,0.94],"building-b":[0.97,1.29,0.94],"building-c":[0.88,0.89,1.09],"building-d":[0.84,1.29,0.9],"building-e":[1.64,0.89,1.01],"building-f":[0.84,1.69,1.03],"building-g":[0.97,1.69,0.92],"building-h":[0.88,1.29,1.01],"building-i":[1.24,1.68,1.3],"building-j":[2.08,1.69,1.34],"building-k":[2.08,1.47,0.94],"building-l":[1.37,2.27,1.4],"building-m":[1.24,3.15,1.24],"building-n":[2.32,2.48,1.82],"building-skyscraper-a":[1.36,2.88,1.36],"building-skyscraper-b":[1.36,4.48,1.36],"building-skyscraper-c":[1.28,4.08,1.39],"building-skyscraper-d":[1.28,5.47,1.39],"building-skyscraper-e":[1.29,4.08,1.24],"road_straight":[1.0,0.02,1.0],"road_crossroad":[1.0,0.02,1.0],"road_crossing":[1.0,0.02,1.0],"light_curved":[0.05,0.67,0.23],"sub/building-type-a":[1.3,0.83,1.03],"sub/building-type-b":[1.83,1.14,1.14],"sub/building-type-c":[1.29,1.03,1.03],"sub/building-type-d":[1.76,1.24,1.03],"sub/building-type-e":[1.3,1.14,1.03],"sub/building-type-f":[1.43,1.14,1.41],"sub/building-type-g":[1.45,0.77,1.18],"sub/building-type-h":[1.3,0.74,0.92],"sub/building-type-i":[1.29,0.74,1.03],"sub/building-type-j":[1.37,1.04,0.92],"sub/building-type-k":[0.92,1.15,1.02],"sub/building-type-l":[1.03,1.05,1.02],"ind/building-a":[2.08,1.47,1.24],"ind/building-b":[2.08,1.47,1.26],"ind/building-c":[1.88,1.25,2.11],"ind/building-d":[0.88,1.41,1.42],"ind/building-e":[1.68,1.65,1.29],"ind/building-f":[1.79,1.92,1.28],"ind/building-g":[1.68,1.28,1.28],"ind/building-h":[1.32,0.73,1.31],"ind/building-i":[1.03,0.73,1.3],"ind/building-j":[1.03,0.86,1.3],"ind/building-k":[1.3,0.77,0.91],"ind/building-l":[2.08,1.92,1.87],"ind/shipping-container-a":[1.38,1.29,3.05],"ind/shipping-container-b":[1.38,1.29,3.05],"ind/shipping-container-c":[1.38,1.29,3.05],"sub/tree-large":[0.21,0.77,0.24],"tree_palmTall":[1.03,1.36,1.03],"tree_palmBend":[0.94,1.38,1.01],"tree_palmDetailedTall":[1.03,1.25,1.03],"tree_oak":[0.64,1.23,0.74],"tree_default":[0.76,1.71,0.65],"rock_largeA":[0.78,0.26,1.02],"boat/boat-speed-a":[1.78,1.5,3.37],"boat/boat-speed-d":[2.0,1.2,3.87],"boat/boat-sail-a":[1.78,3.87,3.77],"boat/boat-tug-a":[1.78,2.24,3.47],"boat/boat-fishing-small":[1.78,2.6,3.87],"boat/ship-cargo-a":[3.92,3.38,10.55]};
const K = 12;
const pts = s => s.split(" ").map(p => p.split(",").map(n => n * K));

const land = [
  "40,30 180,22 300,25 340,55 320,85 345,105 395,125 420,150 385,180 362,200 425,230 405,262 340,280 340,320 365,355 400,355 375,388 320,385 270,410 240,432 170,432 120,405 70,380 40,320 55,280 70,235 30,200 45,150 30,90",
  "505,45 545,42 572,75 568,140 560,200 578,270 565,340 550,400 520,428 500,405 515,340 508,270 500,190 500,90",
  "320,450 340,436 370,448 355,466 325,463", "395,462 420,450 455,462 425,476", "482,470 505,456 527,468 505,482",
  "558,460 590,443 628,458 600,478", "435,165 455,152 476,165 455,178",
].map(pts);
const canals = ["362,300 270,300 240,310 230,332", "388,190 328,196", "95,402 120,352 178,350"].map(pts);

// Curves the lines smoothly through their points, so roads bend instead of kinking
function smooth(p) {
  const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]];
    for (let t = 0; t < 1; t += 0.125)
      out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
  }
  out.push(p.at(-1));
  return out;
}
const road = (width, s) => ({ width, points: smooth(pts(s)) });
const highways = [
  "45,225 150,238 220,205 300,215 380,232 450,215 522,212", "300,95 390,82 450,118 515,110",
  "335,312 410,328 455,305 515,310", "100,42 130,120 115,200 100,262 200,320 260,355 252,390 265,410",
  "528,60 532,160 555,260 545,340 523,400", "265,410 300,445 345,450 425,463 505,469 592,461",
].map(s => road(140, s));
const streets = [
  ..."60,62 180,50 298,62;55,92 180,82 315,90;62,122 200,115 358,122;52,150 200,160 385,150;62,182 200,172 372,182;62,210 180,212 282,196;252,155 372,155;242,172 374,172;242,190 340,192;250,258 378,250;45,242 200,250 395,240;62,270 200,262 328,272;72,312 140,300 222,312;66,342 200,330 336,338;86,374 200,366 338,372;150,402 270,398;82,40 74,180 90,300 88,385;118,45 112,240 122,398;152,34 160,200 148,418;186,30 180,220 190,418;222,32 230,220 218,405;256,30 250,150 260,298;292,50 288,180 296,255;322,102 318,265;350,135 356,258;376,140 386,240;256,312 250,400;304,282 318,390;505,92 562,90;503,132 565,130;505,172 562,170;510,208 566,210;515,250 568,248;520,290 572,292;515,332 562,330;510,370 555,372;518,60 512,120 520,220 535,300 530,395".split(";"),
].map(s => road(76, s));

const segDist = (x, y, [ax, ay], [bx, by]) => {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
};
const near = (x, y, line, d) => line.some((p, i) => i && segDist(x, y, line[i - 1], p) < d);
const inPoly = (x, y, poly) => poly.reduce((inside, [ax, ay], i) => {
  const [bx, by] = poly.at(i - 1);
  return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !inside : inside;
}, false);
const dry = (x, y) => land.some(p => inPoly(x, y, p)) && !canals.some(c => near(x, y, c, 45));

// Districts, in sketch units
function district(x, y) {
  x /= K; y /= K;
  if (x > 480 && y < 435) return "beach";
  if (y > 435) return "islands";
  if (x > 275 && y > 280) return "docks";
  if (x > 240 && y > 135) return "downtown";
  return "suburbs";
}
const letters = (prefix, s) => [...s].map(c => prefix + c);
const KINDS = {
  downtown: [[...letters("building-skyscraper-", "abcde"), ...letters("building-", "ilmnafg")], 100],
  beach: [letters("building-", "abcdefghk"), 80],
  suburbs: [letters("sub/building-type-", "abcdefghijkl"), 75],
  islands: [letters("sub/building-type-", "acegik"), 70],
  docks: [[...letters("ind/building-", "abcdefghijkl"), ...letters("ind/shipping-container-", "abc")], 65],
};

// Fixed pseudo-random numbers, so the city is the same on every visit
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const roads = [...highways, ...streets];
const clearOfRoads = (x, y, r) => !roads.some(q => near(x, y, q.points, q.width / 2 + r));
const buildings = [], props = [], taken = [];
const free = (x, y, r) => dry(x, y) && dry(x + r, y) && dry(x - r, y) && dry(x, y + r) && dry(x, y - r) &&
  !taken.some(([a, b, c]) => Math.hypot(x - a, y - b) < (r + c) * 0.85) && clearOfRoads(x, y, r);

// Line both sides of every road with buildings that face it, then trees in the gaps
for (const q of roads) {
  let walked = 0;
  q.points.forEach(([x, y], i) => {
    if (!i) return;
    const [px, py] = q.points[i - 1], len = Math.hypot(x - px, y - py), ux = (x - px) / len, uy = (y - py) / len;
    for (walked += len; walked > 40; walked -= 40) for (const side of [1, -1]) {
      const at = off => [x - uy * side * off, y + ux * side * off];
      const type = district(x, y), [list, scale] = KINDS[type];
      const model = list[Math.floor(rand() * list.length)], [fw, , fd] = FOOT[model];
      const w = fw * scale, d = fd * scale, [bx, by] = at(q.width / 2 + 24 + d / 2), r = Math.max(w, d) * 0.5;
      if (free(bx, by, r)) {
        buildings.push({ model, scale, x: bx, y: by, w, d, turn: Math.atan2(uy * side, -ux * side) });
        taken.push([bx, by, r]);
      } else if (rand() < 0.35) {
        const [tx, ty] = at(q.width / 2 + 22);
        const tree = type === "beach" || type === "islands" ? ["tree_palmTall", "tree_palmBend", "tree_palmDetailedTall"][Math.floor(rand() * 3)]
          : rand() < 0.5 ? "tree_oak" : "tree_default";
        if (free(tx, ty, 16)) { props.push({ model: tree, x: tx, y: ty, scale: 70, turn: rand() * 6 }); taken.push([tx, ty, 16]); }
      }
    }
  });
}
// Fill the middle of the blocks with more buildings
for (let i = 0; i < 9000; i++) {
  const x = rand() * 650 * K, y = rand() * 490 * K, type = district(x, y), [list, scale] = KINDS[type];
  const model = list[Math.floor(rand() * list.length)], w = FOOT[model][0] * scale, d = FOOT[model][2] * scale, r = Math.max(w, d) * 0.5;
  if (free(x, y, r)) { buildings.push({ model, scale, x, y, w, d, turn: 0 }); taken.push([x, y, r]); }
}
// Fill the open ground with trees and rocks
for (let i = 0; i < 2500; i++) {
  const x = rand() * 650 * K, y = rand() * 490 * K;
  if (district(x, y) !== "downtown" && free(x, y, 40)) {
    const model = rand() < 0.1 ? "rock_largeA" : ["tree_oak", "tree_default", "sub/tree-large"][Math.floor(rand() * 3)];
    props.push({ model, x, y, scale: 75, turn: rand() * 6 }); taken.push([x, y, 30]);
  }
}
// Boats moored in open water
const boats = ["boat/boat-speed-a", "boat/boat-speed-d", "boat/boat-sail-a", "boat/boat-tug-a", "boat/boat-fishing-small", "boat/ship-cargo-a"];
for (const [i, [sx, sy]] of [[395,300],[420,345],[385,420],[440,280],[470,240],[465,340],[430,190],[480,390],[410,115],[455,80],[300,470],[590,300],[610,150],[400,380]].entries()) {
  const x = sx * K, y = sy * K;
  if (!dry(x, y) && clearOfRoads(x, y, 90)) props.push({ model: boats[i % boats.length], x, y, scale: 45, turn: rand() * 6, water: true });
}
// Story places take the building closest to each point
for (const [name, x, y] of [["Rented house", 135, 118], ["Taxi rank", 262, 178], ["Casino", 535, 250], ["Garage", 325, 340], ["Y's place", 95, 300], ["Old man's house", 425, 470]]) {
  const b = buildings.reduce((a, c) => Math.hypot(c.x - x * K, c.y - y * K) < Math.hypot(a.x - x * K, a.y - y * K) ? c : a);
  b.name = name;
}

// Walkable means on a road (bridges too) or on dry land, and not inside a building
export function isFree(x, y, r) {
  if (!dry(x, y) && !roads.some(q => near(x, y, q.points, q.width / 2 - r))) return false;
  return !inBuilding(x, y, r);
}
export const inBuilding = (x, y, r) => buildings.some(b => {
  const dx = x - b.x, dy = y - b.y;
  if (Math.abs(dx) + Math.abs(dy) > 400) return false;
  const c = Math.cos(b.turn), s = Math.sin(b.turn);
  return Math.abs(dx * c - dy * s) < b.w / 2 + r && Math.abs(dx * s + dy * c) < b.d / 2 + r;
});

export const MAP = { width: 650 * K, height: 490 * K, land, canals, roads, buildings, props, spawn: streets[2].points.find(p => p[0] > 150 * K) };
