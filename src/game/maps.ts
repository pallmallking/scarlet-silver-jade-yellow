import { TILE } from "./constants";
import type { MapDef, NpcDef, PropDef, TriggerDef } from "./types";

function grid(cols: number, rows: number, fill: number): number[] {
  return new Array(cols * rows).fill(fill);
}

function setT(t: number[], cols: number, x: number, y: number, v: number) {
  if (x < 0 || y < 0 || x >= cols) return;
  const rows = t.length / cols;
  if (y >= rows) return;
  t[y * cols + x] = v;
}

function rect(
  t: number[],
  cols: number,
  x: number,
  y: number,
  w: number,
  h: number,
  v: number,
) {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setT(t, cols, xx, yy, v);
  }
}

function border(t: number[], cols: number, rows: number, v = 8) {
  for (let x = 0; x < cols; x++) {
    setT(t, cols, x, 0, v);
    setT(t, cols, x, rows - 1, v);
  }
  for (let y = 0; y < rows; y++) {
    setT(t, cols, 0, y, v);
    setT(t, cols, cols - 1, y, v);
  }
}

function path(
  t: number[],
  cols: number,
  pts: [number, number][],
  v: number,
  width = 2,
) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(x0 + ((x1 - x0) * s) / steps);
      const y = Math.round(y0 + ((y1 - y0) * s) / steps);
      for (let dx = 0; dx < width; dx++) setT(t, cols, x + dx, y, v);
    }
  }
}

function scatterVar(t: number[], cols: number, from: number, to: number, p: number) {
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== from) continue;
    const n = ((i * 47 + cols * 13) % 100) / 100;
    if (n < p) t[i] = to;
  }
}

function tree(id: string, tx: number, ty: number): PropDef {
  return {
    id,
    kind: "tree",
    tx,
    ty,
    solid: true,
    hitW: 0.45,
    hitH: 0.35,
    drawW: 2.4,
    drawH: 3.1,
    occlude: true,
  };
}

function grove(): MapDef {
  const cols = 30;
  const rows = 22;
  const tiles = grid(cols, rows, 0);
  border(tiles, cols, rows);
  path(tiles, cols, [[14, 8], [14, 20]], 1, 2);
  path(tiles, cols, [[8, 9], [18, 9]], 1, 2);
  path(tiles, cols, [[14, 20], [22, 20]], 1, 2);
  scatterVar(tiles, cols, 0, 9, 0.18);
  scatterVar(tiles, cols, 1, 10, 0.2);

  const props: PropDef[] = [
    tree("t1", 4, 4),
    tree("t2", 7, 5),
    tree("t3", 5, 12),
    tree("t4", 8, 15),
    tree("t5", 22, 4),
    tree("t6", 25, 6),
    tree("t7", 24, 12),
    tree("t8", 20, 16),
    tree("t9", 3, 18),
    tree("t10", 26, 18),
    tree("t11", 11, 3),
    tree("t12", 18, 3),
    {
      id: "fire",
      kind: "campfire",
      tx: 12.2,
      ty: 8.6,
      solid: true,
      hitW: 0.5,
      hitH: 0.4,
      drawW: 1.1,
      drawH: 1.1,
      interact: "campfire",
    },
    {
      id: "mat",
      kind: "mat",
      tx: 11.2,
      ty: 8.2,
      solid: false,
      drawW: 1.1,
      drawH: 0.8,
    },
    {
      id: "amp",
      kind: "amphora",
      tx: 13.4,
      ty: 8.1,
      solid: true,
      hitW: 0.35,
      hitH: 0.3,
      drawW: 0.9,
      drawH: 1.1,
      interact: "amphora",
    },
  ];

  const npcs: NpcDef[] = [
    {
      id: "mary",
      name: "Mary",
      sprite: "mary",
      tx: 16,
      ty: 9.2,
      dialogue: "mary-open",
      hideFlag: "maryJoined",
    },
    {
      id: "peter",
      name: "Peter",
      sprite: "disciple",
      tx: 15,
      ty: 16,
      dialogue: "peter",
    },
  ];

  return {
    id: "grove",
    name: "The Olive Grove",
    cols,
    rows,
    tiles,
    night: true,
    spawnX: 15.2 * TILE,
    spawnY: 9.4 * TILE,
    music: "grove",
    props,
    npcs,
    exits: [
      {
        x: 13,
        y: 20,
        w: 4,
        h: 1,
        to: "road",
        spawnX: 4 * TILE,
        spawnY: 7 * TILE,
        requireFlag: "maryJoined",
        blockedText: "Mary waits by the fire. Do not leave her in the dark.",
      },
    ],
    triggers: [],
  };
}

function road(): MapDef {
  const cols = 42;
  const rows = 16;
  const tiles = grid(cols, rows, 0);
  border(tiles, cols, rows);
  rect(tiles, cols, 1, 6, 40, 4, 1);
  scatterVar(tiles, cols, 0, 9, 0.2);
  scatterVar(tiles, cols, 1, 10, 0.15);

  const props: PropDef[] = [
    tree("r1", 6, 3),
    tree("r2", 10, 3.2),
    tree("r3", 18, 2.8),
    tree("r4", 28, 3),
    tree("r5", 36, 3.4),
    tree("r6", 8, 12),
    tree("r7", 16, 12.4),
    tree("r8", 24, 12),
    tree("r9", 33, 12.2),
    {
      id: "rock1",
      kind: "boulder",
      tx: 19,
      ty: 5.2,
      solid: true,
      hitW: 0.7,
      hitH: 0.5,
      drawW: 1.4,
      drawH: 1.2,
    },
    {
      id: "rock2",
      kind: "boulder",
      tx: 21,
      ty: 10.4,
      solid: true,
      hitW: 0.7,
      hitH: 0.5,
      drawW: 1.3,
      drawH: 1.1,
    },
    {
      id: "camp",
      kind: "campfire",
      tx: 31,
      ty: 8.4,
      solid: true,
      hitW: 0.45,
      hitH: 0.35,
      drawW: 1,
      drawH: 1,
      interact: "roadcamp",
    },
    {
      id: "crate",
      kind: "crate",
      tx: 32.2,
      ty: 8.1,
      solid: true,
      hitW: 0.5,
      hitH: 0.4,
      drawW: 1,
      drawH: 1,
    },
  ];

  const triggers: TriggerDef[] = [
    {
      id: "romans",
      x: 18,
      y: 5,
      w: 5,
      h: 6,
      event: "romanAmbush",
      once: true,
      excludeFlag: "roadFightDone",
    },
  ];

  return {
    id: "road",
    name: "The Night Road",
    cols,
    rows,
    tiles,
    night: true,
    spawnX: 4 * TILE,
    spawnY: 7.5 * TILE,
    music: "road",
    props,
    npcs: [],
    exits: [
      {
        x: 1,
        y: 6,
        w: 1,
        h: 4,
        to: "grove",
        spawnX: 15 * TILE,
        spawnY: 19 * TILE,
      },
      {
        x: 40,
        y: 6,
        w: 1,
        h: 4,
        to: "jaffa",
        spawnX: 3 * TILE,
        spawnY: 12 * TILE,
      },
    ],
    triggers,
  };
}

function jaffa(): MapDef {
  const cols = 34;
  const rows = 26;
  const tiles = grid(cols, rows, 5);
  border(tiles, cols, rows);
  rect(tiles, cols, 1, 1, 32, 8, 2); // north water
  rect(tiles, cols, 1, 1, 32, 2, 11);
  // dock
  rect(tiles, cols, 4, 7, 10, 3, 4);
  rect(tiles, cols, 4, 8, 2, 4, 4);
  // streets
  rect(tiles, cols, 1, 10, 32, 15, 5);
  path(tiles, cols, [[2, 12], [30, 12]], 10, 2);
  path(tiles, cols, [[16, 10], [16, 24]], 10, 2);
  scatterVar(tiles, cols, 5, 14, 0.12);

  const props: PropDef[] = [
    {
      id: "boat",
      kind: "boat",
      tx: 7,
      ty: 5.2,
      solid: true,
      hitW: 2.2,
      hitH: 1.1,
      drawW: 4.2,
      drawH: 3.2,
      interact: "board",
      occlude: true,
    },
    {
      id: "well",
      kind: "well",
      tx: 22,
      ty: 16,
      solid: true,
      hitW: 0.7,
      hitH: 0.55,
      drawW: 1.4,
      drawH: 1.4,
      interact: "well",
    },
    {
      id: "crate1",
      kind: "crate",
      tx: 10,
      ty: 13,
      solid: true,
      hitW: 0.5,
      hitH: 0.4,
      drawW: 1,
      drawH: 1,
    },
    {
      id: "crate2",
      kind: "crate",
      tx: 11.2,
      ty: 13.2,
      solid: true,
      hitW: 0.5,
      hitH: 0.4,
      drawW: 1,
      drawH: 1,
    },
    {
      id: "amp1",
      kind: "amphora",
      tx: 9.2,
      ty: 14,
      solid: true,
      hitW: 0.3,
      hitH: 0.3,
      drawW: 0.85,
      drawH: 1,
    },
    {
      id: "basket",
      kind: "basket",
      tx: 24.5,
      ty: 14.5,
      solid: true,
      hitW: 0.4,
      hitH: 0.35,
      drawW: 1,
      drawH: 0.9,
      interact: "martha-basket",
    },
    {
      id: "shrub1",
      kind: "shrub",
      tx: 28,
      ty: 20,
      solid: true,
      hitW: 0.4,
      hitH: 0.3,
      drawW: 1.2,
      drawH: 1.1,
    },
    {
      id: "lampstand",
      kind: "lamp",
      tx: 18.4,
      ty: 11.2,
      solid: true,
      hitW: 0.25,
      hitH: 0.25,
      drawW: 0.7,
      drawH: 1.1,
    },
  ];

  const npcs: NpcDef[] = [
    {
      id: "martha",
      name: "Martha",
      sprite: "martha",
      tx: 24,
      ty: 15,
      dialogue: "martha",
    },
    {
      id: "lazarus",
      name: "Lazarus",
      sprite: "disciple",
      tx: 20,
      ty: 18,
      dialogue: "lazarus",
    },
    {
      id: "maximin",
      name: "Maximin",
      sprite: "sailor",
      tx: 8,
      ty: 10.5,
      dialogue: "maximin",
    },
    {
      id: "centurion",
      name: "Watchman",
      sprite: "roman",
      tx: 14,
      ty: 10.6,
      dialogue: "centurion",
      hideFlag: "dockClear",
    },
  ];

  return {
    id: "jaffa",
    name: "Joppa Harbor",
    cols,
    rows,
    tiles,
    night: true,
    spawnX: 4 * TILE,
    spawnY: 14 * TILE,
    music: "harbor",
    props,
    npcs,
    exits: [
      {
        x: 1,
        y: 12,
        w: 1,
        h: 4,
        to: "road",
        spawnX: 38 * TILE,
        spawnY: 8 * TILE,
      },
    ],
    triggers: [],
  };
}

function boat(): MapDef {
  const cols = 22;
  const rows = 16;
  const tiles = grid(cols, rows, 2);
  border(tiles, cols, rows, 2);
  rect(tiles, cols, 4, 4, 14, 8, 4);
  rect(tiles, cols, 5, 5, 12, 6, 4);
  // rails as walls
  rect(tiles, cols, 4, 4, 14, 1, 8);
  rect(tiles, cols, 4, 11, 14, 1, 8);
  rect(tiles, cols, 4, 4, 1, 8, 8);
  rect(tiles, cols, 17, 4, 1, 8, 8);
  scatterVar(tiles, cols, 4, 13, 0.25);

  const props: PropDef[] = [
    {
      id: "mastcrate",
      kind: "crate",
      tx: 10.4,
      ty: 7.2,
      solid: true,
      hitW: 0.55,
      hitH: 0.45,
      drawW: 1.1,
      drawH: 1,
      interact: "hold",
    },
    {
      id: "ampb",
      kind: "amphora",
      tx: 12.2,
      ty: 7.4,
      solid: true,
      hitW: 0.3,
      hitH: 0.3,
      drawW: 0.8,
      drawH: 1,
    },
    {
      id: "rope",
      kind: "mat",
      tx: 7.5,
      ty: 8.5,
      solid: false,
      drawW: 1.2,
      drawH: 0.7,
    },
  ];

  const npcs: NpcDef[] = [
    {
      id: "maximin2",
      name: "Maximin",
      sprite: "sailor",
      tx: 14,
      ty: 8,
      dialogue: "sea-maximin",
    },
  ];

  return {
    id: "boat",
    name: "The White Boat",
    cols,
    rows,
    tiles,
    night: false,
    spawnX: 8 * TILE,
    spawnY: 8 * TILE,
    music: "sea",
    props,
    npcs,
    exits: [
      {
        x: 16,
        y: 7,
        w: 1,
        h: 3,
        to: "shore",
        spawnX: 6 * TILE,
        spawnY: 16 * TILE,
        requireFlag: "stormDone",
        blockedText: "The sea is not finished with you.",
      },
    ],
    triggers: [
      {
        id: "storm",
        x: 9,
        y: 6,
        w: 5,
        h: 4,
        event: "stormFight",
        once: true,
        excludeFlag: "stormDone",
      },
    ],
  };
}

function shore(): MapDef {
  const cols = 34;
  const rows = 24;
  const tiles = grid(cols, rows, 6);
  border(tiles, cols, rows);
  rect(tiles, cols, 1, 16, 32, 7, 3);
  rect(tiles, cols, 1, 20, 32, 3, 2);
  path(tiles, cols, [[16, 22], [16, 4]], 3, 2);
  path(tiles, cols, [[16, 8], [16, 2]], 1, 2);
  rect(tiles, cols, 20, 8, 8, 6, 5);
  scatterVar(tiles, cols, 6, 15, 0.22);
  scatterVar(tiles, cols, 3, 12, 0.15);

  const props: PropDef[] = [
    {
      id: "landboat",
      kind: "boat",
      tx: 8,
      ty: 17.2,
      solid: true,
      hitW: 2,
      hitH: 1,
      drawW: 4,
      drawH: 3,
      occlude: true,
    },
    { id: "rd1", kind: "reeds", tx: 4, ty: 15, solid: true, hitW: 0.4, hitH: 0.3, drawW: 1.4, drawH: 2.2, occlude: true },
    { id: "rd2", kind: "reeds", tx: 12, ty: 18, solid: true, hitW: 0.4, hitH: 0.3, drawW: 1.3, drawH: 2.1, occlude: true },
    { id: "rd3", kind: "reeds", tx: 26, ty: 17, solid: true, hitW: 0.4, hitH: 0.3, drawW: 1.5, drawH: 2.3, occlude: true },
    { id: "rd4", kind: "reeds", tx: 30, ty: 14, solid: true, hitW: 0.4, hitH: 0.3, drawW: 1.3, drawH: 2, occlude: true },
    { id: "rd5", kind: "reeds", tx: 3, ty: 10, solid: true, hitW: 0.4, hitH: 0.3, drawW: 1.4, drawH: 2.2, occlude: true },
    {
      id: "hutwell",
      kind: "well",
      tx: 24,
      ty: 10.5,
      solid: true,
      hitW: 0.65,
      hitH: 0.5,
      drawW: 1.3,
      drawH: 1.3,
      interact: "gaulwell",
    },
    {
      id: "crateh",
      kind: "crate",
      tx: 22.4,
      ty: 11.2,
      solid: true,
      hitW: 0.45,
      hitH: 0.4,
      drawW: 1,
      drawH: 1,
    },
    tree("st1", 10, 6),
    tree("st2", 20, 4),
    tree("st3", 28, 6),
  ];

  const npcs: NpcDef[] = [
    {
      id: "sara",
      name: "Sara of the Shore",
      sprite: "gaul",
      tx: 18,
      ty: 14,
      dialogue: "sara",
    },
  ];

  return {
    id: "shore",
    name: "The Camargue",
    cols,
    rows,
    tiles,
    night: false,
    spawnX: 8 * TILE,
    spawnY: 16 * TILE,
    music: "gaul",
    props,
    npcs,
    exits: [
      {
        x: 14,
        y: 1,
        w: 5,
        h: 1,
        to: "cave",
        spawnX: 8 * TILE,
        spawnY: 12 * TILE,
        requireFlag: "fisherTalked",
        blockedText: "The hills are strange to you. Ask those who live here.",
      },
    ],
    triggers: [
      {
        id: "brigands",
        x: 14,
        y: 5,
        w: 5,
        h: 4,
        event: "brigandAmbush",
        once: true,
        excludeFlag: "shoreFightDone",
        requireFlag: "fisherTalked",
      },
    ],
  };
}

function cave(): MapDef {
  const cols = 18;
  const rows = 16;
  const tiles = grid(cols, rows, 7);
  border(tiles, cols, rows, 8);
  // open south as mouth
  rect(tiles, cols, 7, 14, 4, 1, 7);
  setT(tiles, cols, 7, 15, 7);
  setT(tiles, cols, 8, 15, 7);
  setT(tiles, cols, 9, 15, 7);
  setT(tiles, cols, 10, 15, 7);

  const props: PropDef[] = [
    {
      id: "shrine",
      kind: "lamp",
      tx: 8.6,
      ty: 4.2,
      solid: true,
      hitW: 0.3,
      hitH: 0.3,
      drawW: 0.8,
      drawH: 1.2,
      interact: "shrine",
    },
    {
      id: "matc",
      kind: "mat",
      tx: 7.4,
      ty: 5.4,
      solid: false,
      drawW: 1.3,
      drawH: 0.8,
    },
    {
      id: "oiljar",
      kind: "amphora",
      tx: 10.2,
      ty: 5,
      solid: true,
      hitW: 0.3,
      hitH: 0.3,
      drawW: 0.85,
      drawH: 1.05,
    },
  ];

  return {
    id: "cave",
    name: "The Cave of the Hill",
    cols,
    rows,
    tiles,
    night: true,
    spawnX: 8.5 * TILE,
    spawnY: 12 * TILE,
    music: "cave",
    props,
    npcs: [],
    exits: [
      {
        x: 7,
        y: 15,
        w: 4,
        h: 1,
        to: "shore",
        spawnX: 16 * TILE,
        spawnY: 3 * TILE,
      },
    ],
    triggers: [
      {
        id: "ending",
        x: 7,
        y: 3,
        w: 4,
        h: 3,
        event: "ending",
        once: true,
        excludeFlag: "ended",
      },
    ],
  };
}

export const MAPS: Record<string, MapDef> = {
  grove: grove(),
  road: road(),
  jaffa: jaffa(),
  boat: boat(),
  shore: shore(),
  cave: cave(),
};

export function mapPixelSize(map: MapDef) {
  return { w: map.cols * TILE, h: map.rows * TILE };
}
