// All values are world pixels: [x, y, width, height]
export const MAP = {
  width: 2000, height: 1500,
  land: [120, 120, 1760, 1260],
  grass: [180, 180, 1640, 1140],
  roads: [[180,420,1640,90],[180,940,1640,90],[520,180,90,1140],[1300,180,90,1140]],
  buildings: [
    { name: "Rented house", box: [300,260,130,100] },
    { name: "Taxi rank", box: [700,300,170,80] },
    { name: "Garage", box: [960,560,230,150] },
    { name: "Casino", box: [1450,560,240,200] },
    { name: "Y's place", box: [260,620,150,130] },
    { name: "Old man's house", box: [780,1100,130,110] },
  ],
  spawn: [365, 390],
};
