import type { ItemDef, PartyMember } from "./types";

export const TILE = 32;
export const VIEW_W = 320;
export const VIEW_H = 180;
export const PLAYER_SPEED = 92;
export const FOLLOW_DISTANCE = 16;
export const ANIM_FPS = 8;
export const SAVE_KEY = "white-boat-save";
export const SAVE_VERSION = 1;

export const TILE_SOLID = new Set([2, 8, 11]); // water, wall, water variant

export const FACING_VEC = {
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: -1 },
} as const;

export const YAW: Record<string, number> = {
  right: 0,
  down: Math.PI / 2,
  left: Math.PI,
  up: -Math.PI / 2,
};

export const ITEMS: Record<string, ItemDef> = {
  bread: {
    id: "bread",
    name: "Barley loaves",
    desc: "Martha's baking. Restores 10 health.",
    heal: 10,
  },
  water: {
    id: "water",
    name: "Waterskin",
    desc: "Drawn from the well at Joppa. Restores 6 faith.",
    faith: 6,
    key: true,
  },
  lamp: {
    id: "lamp",
    name: "Oil lamp",
    desc: "A clay lamp for the night crossing.",
    key: true,
  },
  herbs: {
    id: "herbs",
    name: "Bitter herbs",
    desc: "Roadside plants. Restores 16 health.",
    heal: 16,
  },
  oil: {
    id: "oil",
    name: "Alabaster oil",
    desc: "Mary's jar. Restores 12 faith.",
    faith: 12,
  },
  purse: {
    id: "purse",
    name: "Denarii",
    desc: "A soldier's forgotten purse.",
    key: true,
  },
};

export const SKILLS: Record<
  string,
  { name: string; cost: number; desc: string; who: "jesus" | "mary" | "both" }
> = {
  peace: {
    name: "Word of Peace",
    cost: 6,
    desc: "Calm a violent heart. May end a fight with soldiers.",
    who: "jesus",
  },
  heal: {
    name: "Lay Hands",
    cost: 5,
    desc: "Restore health to the wounded companion.",
    who: "jesus",
  },
  light: {
    name: "Let There Be Light",
    cost: 7,
    desc: "A sudden brightness. Strong against the storm.",
    who: "jesus",
  },
  anoint: {
    name: "Anoint",
    cost: 5,
    desc: "Oil on the brow. Restore health.",
    who: "mary",
  },
  witness: {
    name: "Witness",
    cost: 4,
    desc: "Speak truth. Raise the next strike.",
    who: "mary",
  },
  courage: {
    name: "Courage",
    cost: 6,
    desc: "A fierce blow with the staff.",
    who: "mary",
  },
};

export function defaultParty(): PartyMember[] {
  return [
    {
      id: "jesus",
      name: "Jesus",
      hp: 36,
      maxHp: 36,
      faith: 22,
      maxFaith: 22,
      atk: 7,
      def: 4,
      sprite: "jesus",
    },
    {
      id: "mary",
      name: "Mary",
      hp: 30,
      maxHp: 30,
      faith: 18,
      maxFaith: 18,
      atk: 8,
      def: 3,
      sprite: "mary",
    },
  ];
}

export const QUEST_TEXT: Record<string, string> = {
  begin: "Speak with Mary in the grove.",
  road: "Take the south road toward Joppa.",
  jaffa: "Gather bread, water, and a lamp.",
  boat: "Board the white boat at the dock.",
  sea: "Endure the crossing.",
  gaul: "Find sanctuary in the hills of Gaul.",
  done: "The voyage is complete.",
};
