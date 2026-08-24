import { ITEMS, SKILLS } from "./constants";
import { sfx } from "./audio";
import type { CombatState, EnemyDef, InventorySlot, PartyMember } from "./types";

function roll(min: number, max: number) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function dmg(atk: number, def: number, bonus = 0) {
  return Math.max(1, atk + bonus + roll(-2, 3) - Math.floor(def * 0.5));
}

export function makeEncounter(id: string): CombatState {
  let enemies: EnemyDef[] = [];
  let bg: CombatState["bg"] = "night";
  if (id === "road-roman" || id === "dock-roman") {
    bg = "night";
    enemies = [
      {
        id: "roman1",
        name: "Watchman",
        hp: 22,
        maxHp: 22,
        atk: 7,
        def: 5,
        sprite: "roman",
        skill: "stab",
      },
    ];
    if (id === "road-roman") {
      enemies.push({
        id: "roman2",
        name: "Auxiliary",
        hp: 16,
        maxHp: 16,
        atk: 6,
        def: 4,
        sprite: "roman",
        skill: "stab",
      });
    }
  } else if (id === "storm") {
    bg = "storm";
    enemies = [
      {
        id: "storm1",
        name: "Squall",
        hp: 30,
        maxHp: 30,
        atk: 8,
        def: 2,
        sprite: "storm",
        skill: "gust",
      },
    ];
  } else {
    bg = "marsh";
    enemies = [
      {
        id: "b1",
        name: "Brigand",
        hp: 18,
        maxHp: 18,
        atk: 6,
        def: 3,
        sprite: "brigand",
        skill: "stab",
      },
      {
        id: "b2",
        name: "Knife-man",
        hp: 14,
        maxHp: 14,
        atk: 6,
        def: 2,
        sprite: "brigand",
        skill: "stab",
      },
    ];
  }
  return {
    id,
    bg,
    enemies,
    log: ["The way is barred."],
    phase: "command",
    actorIndex: 0,
    buffAtk: 0,
  };
}

function living(party: PartyMember[]) {
  return party.filter((p) => p.hp > 0);
}

function livingEnemies(c: CombatState) {
  return c.enemies.filter((e) => e.hp > 0);
}

function nextActor(c: CombatState, party: PartyMember[]) {
  const n = party.length;
  for (let i = 1; i <= n; i++) {
    const idx = (c.actorIndex + i) % n;
    if (party[idx].hp > 0) return idx;
  }
  return 0;
}

export function applyPlayerAction(
  c: CombatState,
  party: PartyMember[],
  inv: InventorySlot[],
  action: { type: "strike" | "skill" | "item" | "flee"; skill?: string; item?: string; target?: number },
): { combat: CombatState; party: PartyMember[]; inv: InventorySlot[]; fled?: boolean; peace?: boolean } {
  const actor = party[c.actorIndex];
  const foes = livingEnemies(c);
  if (!actor || actor.hp <= 0 || foes.length === 0) {
    return { combat: { ...c, phase: foes.length ? "command" : "win" }, party, inv };
  }

  const log = [...c.log];
  let buff = c.buffAtk;
  let peace = false;
  let fled = false;
  const tgtIndex = Math.max(0, Math.min(action.target ?? 0, foes.length - 1));
  const target = foes[tgtIndex];

  if (action.type === "flee") {
    if (c.id === "storm") {
      log.push("There is nowhere to run on the water.");
    } else if (Math.random() < 0.55) {
      log.push("You slip past and go on.");
      fled = true;
      sfx("ok");
      return { combat: { ...c, log, phase: "win" }, party, inv, fled };
    } else {
      log.push("The path is closed. They are on you.");
    }
  } else if (action.type === "strike") {
    const n = dmg(actor.atk, target.def, buff);
    buff = 0;
    target.hp = Math.max(0, target.hp - n);
    log.push(`${actor.name} strikes ${target.name} for ${n}.`);
    sfx("hit");
  } else if (action.type === "skill" && action.skill) {
    const sk = SKILLS[action.skill];
    if (!sk || actor.faith < sk.cost || (sk.who !== "both" && sk.who !== actor.id)) {
      log.push("The word will not come.");
    } else {
      actor.faith -= sk.cost;
      if (action.skill === "peace") {
        if (c.id.includes("roman") && Math.random() < 0.72) {
          log.push(`${actor.name} speaks peace. The soldier's hand falls.`);
          peace = true;
          sfx("ok");
          return { combat: { ...c, log, phase: "win" }, party, inv, peace };
        }
        log.push("The word is heard, but iron is still iron.");
        target.hp = Math.max(0, target.hp - 4);
      } else if (action.skill === "heal" || action.skill === "anoint") {
        const wounded = party.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        const amt = action.skill === "heal" ? 14 : 11;
        wounded.hp = Math.min(wounded.maxHp, wounded.hp + amt);
        log.push(`${actor.name} tends ${wounded.name} (+${amt}).`);
        sfx("heal");
      } else if (action.skill === "light") {
        const n = c.id === "storm" ? roll(12, 18) : roll(6, 10);
        target.hp = Math.max(0, target.hp - n);
        log.push(`Light breaks on ${target.name} for ${n}.`);
        sfx("hit");
      } else if (action.skill === "witness") {
        buff = 5;
        log.push(`${actor.name} bears witness. The next blow will tell.`);
        sfx("ok");
      } else if (action.skill === "courage") {
        const n = dmg(actor.atk + 3, target.def, buff);
        buff = 0;
        target.hp = Math.max(0, target.hp - n);
        log.push(`${actor.name} strikes with courage for ${n}.`);
        sfx("hit");
      }
    }
  } else if (action.type === "item" && action.item) {
    const slot = inv.find((s) => s.id === action.item);
    const def = ITEMS[action.item];
    if (!slot || slot.count <= 0 || !def || def.key) {
      log.push("Nothing useful comes to hand.");
    } else {
      slot.count -= 1;
      if (def.heal) actor.hp = Math.min(actor.maxHp, actor.hp + def.heal);
      if (def.faith) actor.faith = Math.min(actor.maxFaith, actor.faith + def.faith);
      log.push(`${actor.name} uses ${def.name}.`);
      sfx("heal");
    }
  }

  const afterEnemies = c.enemies.map((e) => ({ ...e }));
  if (livingEnemies({ ...c, enemies: afterEnemies }).length === 0) {
    log.push("The way is open.");
    sfx("win");
    return {
      combat: { ...c, enemies: afterEnemies, log: log.slice(-8), phase: "win", buffAtk: buff },
      party: party.map((p) => ({ ...p })),
      inv: inv.filter((s) => s.count > 0),
      fled,
      peace,
    };
  }

  const next = nextActor({ ...c, actorIndex: c.actorIndex }, party);
  // If we wrapped back to first living after last, run enemies
  const wrapped = next <= c.actorIndex && living(party).length > 0;
  let phase: CombatState["phase"] = "command";
  let actorIndex = next;
  let enemiesOut = afterEnemies;

  if (action.type !== "flee" || !fled) {
    const lastLiving = [...party.keys()].filter((i) => party[i].hp > 0).pop() ?? 0;
    if (c.actorIndex >= lastLiving || wrapped) {
      const result = enemyTurn({ ...c, enemies: afterEnemies, log, buffAtk: buff }, party);
      enemiesOut = result.combat.enemies;
      log.push(...result.combat.log.slice(c.log.length));
      party = result.party;
      actorIndex = party.findIndex((p) => p.hp > 0);
      if (actorIndex < 0) {
        sfx("lose");
        return {
          combat: { ...c, enemies: enemiesOut, log: result.combat.log.slice(-8), phase: "lose", buffAtk: 0, actorIndex: 0 },
          party,
          inv: inv.filter((s) => s.count > 0),
        };
      }
    }
  }

  return {
    combat: {
      ...c,
      enemies: enemiesOut,
      log: log.slice(-8),
      phase,
      actorIndex,
      buffAtk: buff,
    },
    party: party.map((p) => ({ ...p })),
    inv: inv.filter((s) => s.count > 0),
    fled,
    peace,
  };
}

function enemyTurn(c: CombatState, party: PartyMember[]): { combat: CombatState; party: PartyMember[] } {
  const log = [...c.log];
  const p = party.map((x) => ({ ...x }));
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    const victims = p.filter((m) => m.hp > 0);
    if (!victims.length) break;
    const v = victims[roll(0, victims.length - 1)];
    const extra = e.skill === "gust" ? roll(0, 3) : 0;
    const n = dmg(e.atk, v.def, extra);
    v.hp = Math.max(0, v.hp - n);
    log.push(`${e.name} strikes ${v.name} for ${n}.`);
    sfx("hit");
  }
  return { combat: { ...c, log }, party: p };
}

export function usableSkills(who: "jesus" | "mary") {
  return Object.entries(SKILLS)
    .filter(([, s]) => s.who === who || s.who === "both")
    .map(([id, s]) => ({ id, ...s }));
}
