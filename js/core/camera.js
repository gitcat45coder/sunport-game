const clamp = (v, size, view) => view >= size ? (size - view) / 2 : Math.max(0, Math.min(v - view / 2, size - view));
export const follow = (target, map, w, h) => ({ x: clamp(target.x, map.width, w), y: clamp(target.y, map.height, h) });
