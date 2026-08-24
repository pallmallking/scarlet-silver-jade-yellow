import { SAVE_KEY, SAVE_VERSION, defaultParty } from "./constants";
import type { SaveData } from "./types";

function defaults(): SaveData {
  return {
    version: SAVE_VERSION,
    mapId: "grove",
    x: 15.2 * 32,
    y: 9.4 * 32,
    facing: "right",
    flags: {},
    inventory: [],
    party: defaultParty(),
    quest: "begin",
    coins: 0,
  };
}

function migrate(raw: SaveData): SaveData {
  const s = { ...defaults(), ...raw };
  if (!s.version) s.version = 1;
  if (s.version < SAVE_VERSION) s.version = SAVE_VERSION;
  s.party = defaultParty().map((p) => {
    const found = (raw.party ?? []).find((x) => x.id === p.id);
    return found ? { ...p, ...found } : p;
  });
  return s;
}

export function loadSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveData;
    return migrate(parsed);
  } catch {
    return null;
  }
}

export function writeSave(data: SaveData) {
  try {
    const prev = localStorage.getItem(SAVE_KEY);
    if (prev) localStorage.setItem(SAVE_KEY + ":bak", prev);
    const blob = JSON.stringify({ ...data, version: SAVE_VERSION });
    localStorage.setItem(SAVE_KEY, blob);
  } catch {
    // private mode / quota
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}

export function hasSave() {
  try {
    return !!localStorage.getItem(SAVE_KEY);
  } catch {
    return false;
  }
}

export { defaults as defaultSave };
