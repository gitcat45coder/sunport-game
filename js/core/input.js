const keys = new Set();
addEventListener("keydown", e => {
  if (e.code.startsWith("Arrow")) e.preventDefault();
  keys.add(e.code);
});
addEventListener("keyup", e => keys.delete(e.code));
addEventListener("blur", () => keys.clear());
const down = (...c) => c.some(k => keys.has(k)) ? 1 : 0;
export function readInput() {
  return {
    x: down("KeyD","ArrowRight") - down("KeyA","ArrowLeft"),
    y: down("KeyS","ArrowDown") - down("KeyW","ArrowUp"),
    run: !!down("ShiftLeft","ShiftRight"),
  };
}
