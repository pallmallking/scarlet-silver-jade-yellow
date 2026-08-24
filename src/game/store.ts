import { create } from "zustand";
import type {
  CombatState,
  DialogueLine,
  GameMode,
  HudSnapshot,
  PartyMember,
} from "./types";

export interface GameUIState {
  mode: GameMode;
  loaded: boolean;
  hasSave: boolean;
  dialogue: DialogueLine | null;
  dialogueId: string | null;
  combat: CombatState | null;
  hud: HudSnapshot;
  party: PartyMember[];
  inventoryOpen: boolean;
  muted: boolean;
  endingShown: boolean;
  setMode: (mode: GameMode) => void;
  setLoaded: (v: boolean) => void;
  setHasSave: (v: boolean) => void;
  setDialogue: (id: string | null, line: DialogueLine | null) => void;
  setCombat: (c: CombatState | null) => void;
  setHud: (h: Partial<HudSnapshot>) => void;
  setParty: (p: PartyMember[]) => void;
  setMuted: (v: boolean) => void;
  setEnding: (v: boolean) => void;
}

const emptyHud: HudSnapshot = {
  location: "",
  quest: "",
  party: [],
  hint: "",
  toast: "",
  coins: 0,
  night: false,
  flags: {},
};

export const useGameUI = create<GameUIState>((set) => ({
  mode: "boot",
  loaded: false,
  hasSave: false,
  dialogue: null,
  dialogueId: null,
  combat: null,
  hud: emptyHud,
  party: [],
  inventoryOpen: false,
  muted: false,
  endingShown: false,
  setMode: (mode) => set({ mode }),
  setLoaded: (loaded) => set({ loaded }),
  setHasSave: (hasSave) => set({ hasSave }),
  setDialogue: (dialogueId, dialogue) => set({ dialogueId, dialogue }),
  setCombat: (combat) => set({ combat }),
  setHud: (h) => set((s) => ({ hud: { ...s.hud, ...h } })),
  setParty: (party) => set({ party }),
  setMuted: (muted) => set({ muted }),
  setEnding: (endingShown) => set({ endingShown }),
}));
