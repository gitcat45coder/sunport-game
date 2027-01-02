// Downtown on a tile grid. Values are world pixels: [x, y, width, height]
export const TILE = 120, ORIGIN = 120, LINES = Array.from({ length: 11 }, (_, i) => i * 5);
const SIZE = 51 * TILE, at = i => ORIGIN + i * TILE;

// Model footprints [width, depth] in model units
const FOOT = { a: [.88,.94], b: [.97,.94], c: [.88,1.09], d: [.84,.9], e: [1.64,1.01], f: [.84,1.03], g: [.97,.92],
  h: [.88,1.01], i: [1.24,1.3], j: [2.08,1.34], k: [2.08,.94], l: [1.37,1.4], m: [1.24,1.24], n: [2.32,1.82],
  "skyscraper-a": [1.36,1.36], "skyscraper-b": [1.36,1.36], "skyscraper-c": [1.28,1.39],
  "skyscraper-d": [1.28,1.39], "skyscraper-e": [1.29,1.24] };
const TALL = ["skyscraper-a","skyscraper-b","skyscraper-c","skyscraper-d","skyscraper-e","l","m","n"];
const LOW = ["a","b","c","d","e","f","g","h","i","j","k"];
const NAMED = { "0,1,0": "Rented house", "1,1,0": "Taxi rank", "2,2,1": "Garage",
  "3,1,2": "Casino", "0,2,1": "Y's place", "1,3,2": "Old man's house" };

const buildings = [];
let low = 0, tall = 0;
for (let col = 0; col < 10; col++) for (let row = 0; row < 10; row++) for (let lot = 0; lot < 4; lot++) {
  const centre = col >= 3 && col <= 6 && row >= 3 && row <= 6;
  const id = centre ? TALL[(tall++ * 3) % TALL.length] : LOW[(low++ * 4) % LOW.length];
  const [fw, fd] = FOOT[id], scale = Math.min(130, 200 / Math.max(fw, fd));
  const cx = at(LINES[col] + 1) + 120 + (lot % 2) * 240, cy = at(LINES[row] + 1) + 120 + (lot > 1 ? 240 : 0);
  buildings.push({ name: NAMED[`${col},${row},${lot}`], model: `building-${id}`, scale,
    turn: lot > 1 ? 0 : Math.PI, box: [cx - fw * scale / 2, cy - fd * scale / 2, fw * scale, fd * scale] });
}

export const MAP = {
  width: SIZE + ORIGIN * 2, height: SIZE + ORIGIN * 2,
  land: [40, 40, SIZE + 160, SIZE + 160],
  grass: [ORIGIN, ORIGIN, SIZE, SIZE],
  roads: LINES.flatMap(i => [[ORIGIN, at(i), SIZE, TILE], [at(i), ORIGIN, TILE, SIZE]]),
  buildings,
  spawn: [at(1.5), at(5.5)],
};
