export type Facing = "down" | "left" | "right" | "up";

export type GameMode =
  | "boot"
  | "title"
  | "explore"
  | "dialogue"
  | "combat"
  | "inventory"
  | "pause"
  | "ending";

export type TileId = number;

export interface Vec2 {
  x: number;
  y: number;
}

export interface Actor {
  x: number;
  y: number;
  facing: Facing;
  speed: number;
  sprite: string;
  walk: boolean;
  frame: number;
}

export interface PropDef {
  id: string;
  kind: string;
  tx: number;
  ty: number;
  solid: boolean;
  hitW?: number;
  hitH?: number;
  drawW?: number;
  drawH?: number;
  interact?: string;
  occlude?: boolean;
}

export interface NpcDef {
  id: string;
  name: string;
  sprite: string;
  tx: number;
  ty: number;
  facing?: Facing;
  dialogue: string;
  hideFlag?: string;
}

export interface ExitDef {
  x: number;
  y: number;
  w: number;
  h: number;
  to: string;
  spawnX: number;
  spawnY: number;
  requireFlag?: string;
  blockedText?: string;
}

export interface TriggerDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  event: string;
  once?: boolean;
  requireFlag?: string;
  excludeFlag?: string;
}

export interface MapDef {
  id: string;
  name: string;
  cols: number;
  rows: number;
  tiles: number[];
  night: boolean;
  spawnX: number;
  spawnY: number;
  music: "grove" | "road" | "harbor" | "sea" | "gaul" | "cave";
  props: PropDef[];
  npcs: NpcDef[];
  exits: ExitDef[];
  triggers: TriggerDef[];
}

export interface ItemDef {
  id: string;
  name: string;
  desc: string;
  heal?: number;
  faith?: number;
  key?: boolean;
}

export interface InventorySlot {
  id: string;
  count: number;
}

export interface PartyMember {
  id: "jesus" | "mary";
  name: string;
  hp: number;
  maxHp: number;
  faith: number;
  maxFaith: number;
  atk: number;
  def: number;
  sprite: string;
}

export interface EnemyDef {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  sprite: string;
  skill?: "bolt" | "stab" | "gust";
}

export interface CombatState {
  id: string;
  bg: "night" | "storm" | "marsh";
  enemies: EnemyDef[];
  log: string[];
  phase: "command" | "skill" | "item" | "anim" | "win" | "lose";
  actorIndex: number;
  toast?: string;
  buffAtk: number;
}

export interface DialogueLine {
  speaker: string;
  text: string;
  portrait?: string;
  give?: string;
  setFlag?: string;
  next?: string;
  choices?: { label: string; next: string; setFlag?: string }[];
  combat?: string;
  endDialogue?: boolean;
  healParty?: boolean;
}

export interface SaveData {
  version: number;
  mapId: string;
  x: number;
  y: number;
  facing: Facing;
  flags: Record<string, boolean>;
  inventory: InventorySlot[];
  party: PartyMember[];
  quest: string;
  coins: number;
}

export interface HudSnapshot {
  location: string;
  quest: string;
  party: PartyMember[];
  hint: string;
  toast: string;
  coins: number;
  night: boolean;
  flags: Record<string, boolean>;
}
