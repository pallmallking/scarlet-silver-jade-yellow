import { loadGameImages, type GameImages } from "./assets";
import { playTheme, resumeAudio, sfx } from "./audio";
import { applyPlayerAction, makeEncounter } from "./combat";
import {
  ANIM_FPS,
  FACING_VEC,
  FOLLOW_DISTANCE,
  ITEMS,
  PLAYER_SPEED,
  QUEST_TEXT,
  TILE,
  TILE_SOLID,
  YAW,
  defaultParty,
} from "./constants";
import { createInput, type InputHandle } from "./input";
import { MAPS, mapPixelSize } from "./maps";
import { defaultSave, loadSave, writeSave } from "./save";
import { DIALOGUE } from "./story";
import { useGameUI } from "./store";
import type {
  Actor,
  Facing,
  InventorySlot,
  MapDef,
  PartyMember,
  PropDef,
  SaveData,
} from "./types";

const FACE_ORDER: Facing[] = ["down", "left", "right", "up"];

function aabb(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function tileAt(map: MapDef, px: number, py: number) {
  const tx = Math.floor(px / TILE);
  const ty = Math.floor(py / TILE);
  if (tx < 0 || ty < 0 || tx >= map.cols || ty >= map.rows) return 8;
  return map.tiles[ty * map.cols + tx] ?? 8;
}

function propHit(p: PropDef) {
  const hw = (p.hitW ?? 0.6) * TILE;
  const hh = (p.hitH ?? 0.4) * TILE;
  const cx = p.tx * TILE + TILE / 2;
  const cy = p.ty * TILE + TILE / 2;
  return { x: cx - hw / 2, y: cy - hh / 2, w: hw, h: hh };
}

export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  images!: GameImages;
  input: InputHandle;
  map!: MapDef;
  player: Actor = {
    x: 0,
    y: 0,
    facing: "down",
    speed: 0,
    sprite: "jesus",
    walk: true,
    frame: 0,
  };
  follower: Actor = {
    x: 0,
    y: 0,
    facing: "down",
    speed: 0,
    sprite: "mary",
    walk: true,
    frame: 0,
  };
  trail: { x: number; y: number; facing: Facing }[] = [];
  flags: Record<string, boolean> = {};
  inventory: InventorySlot[] = [];
  party: PartyMember[] = defaultParty();
  coins = 0;
  quest = "begin";
  animT = 0;
  camX = 0;
  camY = 0;
  fade = 1;
  fadeDir = -1;
  viewW = 320;
  viewH = 180;
  pendingMap: { id: string; x: number; y: number } | null = null;
  running = false;
  raf = 0;
  acc = 0;
  last = 0;
  stepLeft = 0;
  toastT = 0;
  shake = 0;
  interactLock = false;
  offscreen: HTMLCanvasElement | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No 2d context");
    this.ctx = ctx;
    this.input = createInput(window);
  }

  async init() {
    useGameUI.getState().setMode("title");
    useGameUI.getState().setHasSave(!!loadSave());
    this.images = await loadGameImages();
    this.fitCanvas();
    window.addEventListener("resize", this.onResize);
    useGameUI.getState().setLoaded(true);
    this.wireControlsTest();
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame((n) => this.loop(n));
    document.addEventListener("visibilitychange", this.onVis);
  }

  onResize = () => this.fitCanvas();

  fitCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    const scale = Math.max(2, Math.min(4, Math.floor(Math.min(rect.width / 280, rect.height / 160)) || 2));
    this.viewW = Math.max(240, Math.floor(rect.width / scale));
    this.viewH = Math.max(140, Math.floor(rect.height / scale));
    this.canvas.width = this.viewW;
    this.canvas.height = this.viewH;
  }

  onVis = () => {
    if (document.hidden) {
      this.persist();
      this.last = performance.now();
    } else {
      resumeAudio();
      this.last = performance.now();
    }
  };

  destroy() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.input.destroy();
    document.removeEventListener("visibilitychange", this.onVis);
    window.removeEventListener("resize", this.onResize);
  }

  newGame() {
    const d = defaultSave();
    this.applySave(d);
    this.fade = 1;
    this.fadeDir = -1;
    useGameUI.getState().setMode("explore");
    useGameUI.getState().setEnding(false);
    this.toast("The grove is still. Speak with Mary.");
    playTheme(this.map.music);
    this.persist();
  }

  continueGame() {
    const s = loadSave();
    if (!s) {
      this.newGame();
      return;
    }
    this.applySave(s);
    this.fade = 1;
    this.fadeDir = -1;
    useGameUI.getState().setMode("explore");
    playTheme(this.map.music);
  }

  applySave(s: SaveData) {
    this.map = MAPS[s.mapId] ?? MAPS.grove;
    this.player.x = s.x;
    this.player.y = s.y;
    this.player.facing = s.facing;
    this.flags = { ...s.flags };
    this.inventory = s.inventory.map((i) => ({ ...i }));
    this.party = s.party.map((p) => ({ ...p }));
    this.coins = s.coins;
    this.quest = s.quest;
    this.follower.x = s.x - 12;
    this.follower.y = s.y;
    this.trail = [];
    this.syncHud();
  }

  persist() {
    if (!this.map) return;
    writeSave({
      version: 1,
      mapId: this.map.id,
      x: this.player.x,
      y: this.player.y,
      facing: this.player.facing,
      flags: { ...this.flags },
      inventory: this.inventory.map((i) => ({ ...i })),
      party: this.party.map((p) => ({ ...p })),
      quest: this.quest,
      coins: this.coins,
    });
  }

  toast(msg: string) {
    this.toastT = 2.6;
    useGameUI.getState().setHud({ toast: msg });
  }

  setFlag(k: string) {
    this.flags[k] = true;
    if (k === "maryJoined") this.quest = this.quest === "begin" ? "road" : this.quest;
    if (k === "peterTalked" && this.quest === "road") this.quest = "jaffa";
    if (k === "hasBread" || k === "hasWater" || k === "hasLamp") {
      if (this.flags.hasBread && this.flags.hasWater && this.flags.hasLamp) this.quest = "boat";
    }
    if (k === "boarded") this.quest = "sea";
    if (k === "stormDone") this.quest = "gaul";
    if (k === "fisherTalked") this.quest = "gaul";
    if (k === "ended") this.quest = "done";
    this.syncHud();
  }

  give(id: string) {
    const def = ITEMS[id];
    if (!def) return;
    if (this.hasItem(id) && def.key) {
      this.toast(`You already carry ${def.name.toLowerCase()}.`);
      return;
    }
    const slot = this.inventory.find((s) => s.id === id);
    if (slot) slot.count += 1;
    else this.inventory.push({ id, count: 1 });
    this.toast(`Received: ${def.name}.`);
    sfx("ok");
    this.persist();
  }

  hasItem(id: string) {
    return (this.inventory.find((s) => s.id === id)?.count ?? 0) > 0;
  }

  syncHud() {
    const hint = this.lookHint();
    useGameUI.getState().setHud({
      location: this.map.name,
      quest: QUEST_TEXT[this.quest] ?? this.quest,
      party: this.party.map((p) => ({ ...p })),
      hint,
      coins: this.coins,
      night: this.map.night,
      flags: { ...this.flags },
    });
    useGameUI.getState().setParty(this.party.map((p) => ({ ...p })));
  }

  lookHint() {
    const t = this.findInteract();
    if (!t) return "";
    if (t.kind === "npc") return `${t.name} — Talk`;
    if (t.kind === "prop") return "Examine";
    if (t.kind === "exit") return "Leave";
    return "Inspect";
  }

  loop(now: number) {
    if (!this.running) return;
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    this.acc += dt;
    const step = 1 / 60;
    while (this.acc >= step) {
      this.update(step);
      this.acc -= step;
    }
    this.draw();
    this.raf = requestAnimationFrame((n) => this.loop(n));
  }

  update(dt: number) {
    const mode = useGameUI.getState().mode;
    const actions = this.input.poll();

    if (this.toastT > 0) {
      this.toastT -= dt;
      if (this.toastT <= 0) useGameUI.getState().setHud({ toast: "" });
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 8);

    if (this.fadeDir !== 0) {
      this.fade += this.fadeDir * dt * 2.4;
      if (this.fade >= 1 && this.pendingMap) {
        this.enterMap(this.pendingMap.id, this.pendingMap.x, this.pendingMap.y);
        this.pendingMap = null;
        this.fadeDir = -1;
      }
      if (this.fade <= 0) {
        this.fade = 0;
        this.fadeDir = 0;
      }
    }

    if (mode === "dialogue") {
      if (actions.interactPressed) this.advanceDialogue();
      this.animT += dt;
      return;
    }
    if (mode === "pause" && (actions.menuPressed || actions.cancelPressed)) {
      useGameUI.getState().setMode("explore");
      return;
    }

    if (mode !== "explore") {
      this.player.speed = 0;
      this.animT += dt;
      this.updateFollower(dt, false);
      return;
    }

    if (actions.menuPressed) {
      useGameUI.getState().setMode("pause");
      sfx("ui");
      return;
    }

    let mx = actions.moveX;
    let my = actions.moveY;
    const mag = Math.hypot(mx, my);
    if (mag > 1) {
      mx /= mag;
      my /= mag;
    }
    const speed = PLAYER_SPEED;
    const vx = mx * speed;
    const vy = my * speed;
    this.player.speed = Math.hypot(vx, vy);
    if (this.player.speed > 4) {
      if (Math.abs(mx) > Math.abs(my)) this.player.facing = mx < 0 ? "left" : "right";
      else this.player.facing = my < 0 ? "up" : "down";
      this.animT += dt;
      this.player.frame = Math.floor(this.animT * ANIM_FPS) % 4;
      this.stepLeft -= dt;
      if (this.stepLeft <= 0) {
        sfx("step");
        this.stepLeft = 0.32;
      }
    } else {
      this.player.frame = 0;
      this.player.speed = 0;
    }

    this.moveActor(this.player, vx * dt, vy * dt);
    this.updateFollower(dt, this.player.speed > 4);
    this.clampCam();

    if (actions.interactPressed) this.tryInteract();
    this.checkExits();
    this.checkTriggers();
  }

  moveActor(a: Actor, dx: number, dy: number) {
    const hw = 8;
    const hh = 5;
    if (dx !== 0) {
      const nx = a.x + dx;
      if (!this.blocked(nx - hw, a.y - hh, hw * 2, hh * 2)) a.x = nx;
    }
    if (dy !== 0) {
      const ny = a.y + dy;
      if (!this.blocked(a.x - hw, ny - hh, hw * 2, hh * 2)) a.y = ny;
    }
  }

  blocked(x: number, y: number, w: number, h: number) {
    const samples = [
      [x, y],
      [x + w, y],
      [x, y + h],
      [x + w, y + h],
      [x + w / 2, y + h / 2],
    ];
    for (const [sx, sy] of samples) {
      if (TILE_SOLID.has(tileAt(this.map, sx, sy))) return true;
    }
    for (const p of this.map.props) {
      if (!p.solid) continue;
      const b = propHit(p);
      if (aabb(x, y, w, h, b.x, b.y, b.w, b.h)) return true;
    }
    return false;
  }

  updateFollower(dt: number, moving: boolean) {
    if (!this.flags.maryJoined) {
      this.follower.x = this.player.x;
      this.follower.y = this.player.y;
      return;
    }
    const last = this.trail[this.trail.length - 1];
    if (!last || Math.hypot(this.player.x - last.x, this.player.y - last.y) > 5) {
      this.trail.push({ x: this.player.x, y: this.player.y, facing: this.player.facing });
      if (this.trail.length > 80) this.trail.shift();
    }
    const target = this.trail[Math.max(0, this.trail.length - FOLLOW_DISTANCE)];
    if (!target) return;
    const dx = target.x - this.follower.x;
    const dy = target.y - this.follower.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 1) {
      const sp = Math.min(PLAYER_SPEED * 0.95, dist / Math.max(dt, 0.001));
      this.follower.x += (dx / dist) * sp * dt;
      this.follower.y += (dy / dist) * sp * dt;
      this.follower.facing = target.facing;
      this.follower.frame = moving ? this.player.frame : 0;
      this.follower.speed = sp;
    } else {
      this.follower.frame = 0;
      this.follower.speed = 0;
    }
  }

  clampCam() {
    const { w, h } = mapPixelSize(this.map);
    let cx = this.player.x - this.viewW / 2;
    let cy = this.player.y - this.viewH / 2 - 8;
    cx = Math.max(0, Math.min(cx, Math.max(0, w - this.viewW)));
    cy = Math.max(0, Math.min(cy, Math.max(0, h - this.viewH)));
    this.camX += (cx - this.camX) * 0.18;
    this.camY += (cy - this.camY) * 0.18;
  }

  findInteract():
    | { kind: "npc"; id: string; name: string; dialogue: string }
    | { kind: "prop"; id: string; interact: string }
    | { kind: "exit" }
    | null {
    const dir = FACING_VEC[this.player.facing];
    const ix = this.player.x + dir.x * 22;
    const iy = this.player.y + dir.y * 18;
    const facing = { x: ix - 16, y: iy - 16, w: 32, h: 32 };
    const near = { x: this.player.x - 28, y: this.player.y - 28, w: 56, h: 56 };
    const hit = (bx: number, by: number, bw: number, bh: number) =>
      aabb(facing.x, facing.y, facing.w, facing.h, bx, by, bw, bh) ||
      aabb(near.x, near.y, near.w, near.h, bx, by, bw, bh);
    for (const n of this.map.npcs) {
      if (n.hideFlag && this.flags[n.hideFlag]) continue;
      const nx = n.tx * TILE;
      const ny = n.ty * TILE;
      if (hit(nx - 10, ny - 10, 20, 20)) {
        return { kind: "npc", id: n.id, name: n.name, dialogue: n.dialogue };
      }
    }
    for (const p of this.map.props) {
      if (!p.interact) continue;
      const b = propHit(p);
      if (hit(b.x, b.y, b.w, b.h)) {
        return { kind: "prop", id: p.id, interact: p.interact };
      }
    }
    for (const e of this.map.exits) {
      if (aabb(this.player.x - 6, this.player.y - 4, 12, 8, e.x * TILE, e.y * TILE, e.w * TILE, e.h * TILE)) {
        return { kind: "exit" };
      }
    }
    return null;
  }

  tryInteract() {
    const t = this.findInteract();
    if (!t) return;
    sfx("talk");
    if (t.kind === "npc") {
      this.openDialogue(this.resolveNpcDialogue(t.id, t.dialogue));
      return;
    }
    if (t.kind === "prop") {
      this.handleProp(t.interact);
      return;
    }
    if (t.kind === "exit") this.checkExits(true);
  }

  resolveNpcDialogue(id: string, base: string) {
    if (id === "martha" && this.flags.hasBread) return "martha-done";
    if (id === "maximin") {
      if (this.provisioned()) return "maximin-ready";
      return "maximin";
    }
    if (id === "sara" && this.flags.fisherTalked) return "sara-done";
    return base;
  }

  provisioned() {
    return this.flags.hasBread && this.flags.hasWater && this.flags.hasLamp;
  }

  handleProp(kind: string) {
    if (kind === "roadcamp") {
      this.openDialogue(this.flags.hasLamp ? "roadcamp-empty" : "roadcamp");
      return;
    }
    if (kind === "well") {
      this.openDialogue(this.flags.hasWater ? "well-done" : "well");
      return;
    }
    if (kind === "board") {
      if (!this.flags.dockClear && this.map.npcs.some((n) => n.id === "centurion" && !this.flags.dockClear)) {
        this.openDialogue("board-blocked");
        return;
      }
      if (!this.provisioned()) {
        this.openDialogue("board-need");
        return;
      }
      this.openDialogue("board-ready");
      return;
    }
    if (DIALOGUE[kind]) this.openDialogue(kind);
  }

  openDialogue(id: string) {
    let key = id;
    const line = DIALOGUE[key];
    if (!line) return;
    useGameUI.getState().setDialogue(key, line);
    useGameUI.getState().setMode("dialogue");
  }

  advanceDialogue(choiceNext?: string) {
    const ui = useGameUI.getState();
    const id = ui.dialogueId;
    const line = ui.dialogue;
    if (!line || !id) {
      ui.setMode("explore");
      return;
    }
    if (line.give) this.give(line.give);
    if (line.setFlag) this.setFlag(line.setFlag);
    if (line.healParty) {
      for (const p of this.party) {
        p.hp = p.maxHp;
        p.faith = p.maxFaith;
      }
    }
    if (line.combat) {
      ui.setDialogue(null, null);
      this.startCombat(line.combat);
      return;
    }
    if (id === "board-ready" || line.setFlag === "boarded") {
      if (this.flags.boarded) {
        ui.setDialogue(null, null);
        this.transition("boat", 8 * TILE, 8 * TILE);
        return;
      }
    }
    if (line.setFlag === "ended") {
      ui.setDialogue(null, null);
      ui.setEnding(true);
      ui.setMode("ending");
      this.persist();
      return;
    }
    const next = choiceNext ?? line.next;
    if (next && DIALOGUE[next]) {
      ui.setDialogue(next, DIALOGUE[next]);
      return;
    }
    if (line.endDialogue || !line.next) {
      ui.setDialogue(null, null);
      ui.setMode("explore");
      this.persist();
      this.syncHud();
    }
  }

  checkExits(forced = false) {
    if (this.fadeDir !== 0) return;
    for (const e of this.map.exits) {
      const hit = aabb(
        this.player.x - 4,
        this.player.y - 3,
        8,
        6,
        e.x * TILE,
        e.y * TILE,
        e.w * TILE,
        e.h * TILE,
      );
      if (!hit) continue;
      if (e.requireFlag && !this.flags[e.requireFlag]) {
        if (forced) this.toast(e.blockedText ?? "Not yet.");
        return;
      }
      this.transition(e.to, e.spawnX, e.spawnY);
      return;
    }
  }

  checkTriggers() {
    for (const t of this.map.triggers) {
      if (t.excludeFlag && this.flags[t.excludeFlag]) continue;
      if (t.requireFlag && !this.flags[t.requireFlag]) continue;
      const hit = aabb(
        this.player.x - 4,
        this.player.y - 3,
        8,
        6,
        t.x * TILE,
        t.y * TILE,
        t.w * TILE,
        t.h * TILE,
      );
      if (!hit) continue;
      if (t.event === "romanAmbush") {
        this.flags.roadFightDone = true;
        this.startCombat("road-roman");
        return;
      }
      if (t.event === "stormFight") {
        this.startCombat("storm");
        return;
      }
      if (t.event === "brigandAmbush") {
        this.flags.shoreFightDone = true;
        this.startCombat("brigands");
        return;
      }
      if (t.event === "ending") {
        this.openDialogue("ending");
        return;
      }
    }
  }

  transition(id: string, x: number, y: number) {
    this.pendingMap = { id, x, y };
    this.fadeDir = 1;
    if (this.fade < 0.05) this.fade = 0.05;
  }

  enterMap(id: string, x: number, y: number) {
    const m = MAPS[id];
    if (!m) return;
    this.map = m;
    this.player.x = x;
    this.player.y = y;
    this.follower.x = x - 10;
    this.follower.y = y;
    this.trail = [];
    this.camX = x - this.viewW / 2;
    this.camY = y - this.viewH / 2;
    playTheme(m.music);
    this.syncHud();
    this.persist();
  }

  startCombat(id: string) {
    const c = makeEncounter(id);
    useGameUI.getState().setCombat(c);
    useGameUI.getState().setMode("combat");
    this.shake = 0.4;
    sfx("hit");
  }

  combatAction(action: {
    type: "strike" | "skill" | "item" | "flee";
    skill?: string;
    item?: string;
    target?: number;
  }) {
    const ui = useGameUI.getState();
    if (!ui.combat) return;
    const res = applyPlayerAction(ui.combat, this.party, this.inventory, action);
    this.party = res.party;
    this.inventory = res.inv;
    ui.setCombat(res.combat);
    ui.setParty(this.party.map((p) => ({ ...p })));
    this.shake = 0.25;
    if (res.combat.phase === "win") {
      window.setTimeout(() => this.endCombat(true, res.peace, res.fled), 700);
    } else if (res.combat.phase === "lose") {
      window.setTimeout(() => this.endCombat(false), 900);
    }
  }

  endCombat(win: boolean, peace = false, fled = false) {
    const ui = useGameUI.getState();
    const id = ui.combat?.id;
    ui.setCombat(null);
    if (!win) {
      for (const p of this.party) {
        p.hp = Math.max(1, Math.floor(p.maxHp * 0.6));
        p.faith = Math.max(4, Math.floor(p.maxFaith * 0.5));
      }
      this.toast("You fall back, breathing hard.");
      if (this.map.id === "road") this.player.x = Math.max(TILE * 6, this.player.x - 48);
      ui.setMode("explore");
      this.syncHud();
      this.persist();
      return;
    }
    if (id === "road-roman") {
      this.flags.roadFightDone = true;
      if (!peace && !fled) {
        this.coins += 8;
        this.give("purse");
        this.toast("A purse of denarii is left in the dust.");
      } else this.toast("The road is yours.");
    }
    if (id === "dock-roman") {
      this.flags.dockClear = true;
      this.toast("The dock lies open.");
    }
    if (id === "storm") {
      this.flags.stormDone = true;
      this.quest = "gaul";
      this.toast("The squall tears itself to pieces. Land is near.");
    }
    if (id === "brigands") {
      this.flags.shoreFightDone = true;
      this.coins += 5;
      this.toast("The path to the hill is clear.");
    }
    for (const p of this.party) {
      if (p.hp > 0) p.hp = Math.min(p.maxHp, p.hp + 4);
    }
    ui.setMode("explore");
    this.syncHud();
    this.persist();
  }

  useItemFromMenu(id: string) {
    const def = ITEMS[id];
    const slot = this.inventory.find((s) => s.id === id);
    if (!def || !slot || def.key) return;
    const p = this.party[0];
    if (def.heal) p.hp = Math.min(p.maxHp, p.hp + def.heal);
    if (def.faith) p.faith = Math.min(p.maxFaith, p.faith + def.faith);
    slot.count -= 1;
    this.inventory = this.inventory.filter((s) => s.count > 0);
    sfx("heal");
    this.toast(`Used ${def.name}.`);
    this.syncHud();
    this.persist();
  }

  draw() {
    const ctx = this.ctx;
    const mode = useGameUI.getState().mode;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#14110e";
    ctx.fillRect(0, 0, this.viewW, this.viewH);
    if (mode === "boot" || mode === "title" || !this.map) {
      this.drawTitleBg();
      return;
    }
    let ox = 0;
    let oy = 0;
    if (this.shake > 0) {
      ox = (Math.random() - 0.5) * 4 * this.shake;
      oy = (Math.random() - 0.5) * 4 * this.shake;
    }
    ctx.save();
    ctx.translate(-this.camX + ox, -this.camY + oy);
    this.drawTiles();
    this.drawWorld();
    ctx.restore();
    if (this.map.night) this.drawNight();
    if (this.fade > 0) {
      ctx.fillStyle = `rgba(12,10,8,${Math.min(1, this.fade)})`;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
    }
  }

  drawTitleBg() {
    const img = this.images?.bg?.title;
    if (!img) return;
    this.ctx.drawImage(img, 0, 0, this.viewW, this.viewH);
    this.ctx.fillStyle = "rgba(12,10,8,0.28)";
    this.ctx.fillRect(0, 0, this.viewW, this.viewH);
  }

  drawTiles() {
    const { tiles } = this.images;
    const tw = 32;
    const atlasCols = 4;
    const x0 = Math.max(0, Math.floor(this.camX / TILE) - 1);
    const y0 = Math.max(0, Math.floor(this.camY / TILE) - 1);
    const x1 = Math.min(this.map.cols, x0 + Math.ceil(this.viewW / TILE) + 3);
    const y1 = Math.min(this.map.rows, y0 + Math.ceil(this.viewH / TILE) + 3);
    for (let ty = y0; ty < y1; ty++) {
      for (let tx = x0; tx < x1; tx++) {
        const id = this.map.tiles[ty * this.map.cols + tx] ?? 8;
        const sx = (id % atlasCols) * tw;
        const sy = Math.floor(id / atlasCols) * tw;
        this.ctx.drawImage(tiles, sx, sy, tw, tw, tx * TILE, ty * TILE, TILE, TILE);
      }
    }
  }

  drawWorld() {
    type Sortable = { y: number; draw: () => void };
    const list: Sortable[] = [];
    for (const p of this.map.props) {
      const py = p.ty * TILE + TILE / 2;
      list.push({ y: py, draw: () => this.drawProp(p) });
    }
    for (const n of this.map.npcs) {
      if (n.hideFlag && this.flags[n.hideFlag]) continue;
      list.push({
        y: n.ty * TILE,
        draw: () => this.drawSprite(n.sprite, n.tx * TILE, n.ty * TILE, n.facing ?? "down", 0, false),
      });
    }
    list.push({
      y: this.player.y,
      draw: () =>
        this.drawSprite(
          "jesus",
          this.player.x,
          this.player.y,
          this.player.facing,
          this.player.frame,
          this.player.speed > 4,
        ),
    });
    if (this.flags.maryJoined) {
      list.push({
        y: this.follower.y,
        draw: () =>
          this.drawSprite(
            "mary",
            this.follower.x,
            this.follower.y,
            this.follower.facing,
            this.follower.frame,
            this.follower.speed > 4,
          ),
      });
    }
    list.sort((a, b) => a.y - b.y);
    for (const s of list) s.draw();
  }

  drawProp(p: PropDef) {
    const img = this.images.props[p.kind];
    if (!img) return;
    const dw = (p.drawW ?? 1) * TILE;
    const dh = (p.drawH ?? 1) * TILE;
    const x = p.tx * TILE + TILE / 2 - dw / 2;
    const y = p.ty * TILE + TILE / 2 - dh + 4;
    this.ctx.drawImage(img, x, y, dw, dh);
  }

  drawSprite(
    key: string,
    x: number,
    y: number,
    facing: Facing,
    frame: number,
    walking: boolean,
  ) {
    const img = this.images.sprites[key];
    if (!img) return;
    const cols = key === "jesus" || key === "mary" || key === "roman" ? 4 : 2;
    const rows = cols;
    const cw = img.width / cols;
    const ch = img.height / rows;
    let row = 0;
    let col = walking ? frame % cols : 0;
    if (cols === 4) {
      row = FACE_ORDER.indexOf(facing);
      col = walking ? frame % 4 : 0;
    } else {
      const i = walking ? frame % 4 : Math.floor(this.animT * 2) % 4;
      row = Math.floor(i / 2);
      col = i % 2;
    }
    const dw = 40;
    const dh = 52;
    this.ctx.drawImage(img, col * cw, row * ch, cw, ch, x - dw / 2, y - dh + 4, dw, dh);
  }

  drawNight() {
    const ctx = this.ctx;
    const gx = this.player.x - this.camX;
    const gy = this.player.y - this.camY - 8;
    const r = this.hasItem("lamp") ? 150 : 120;
    const g = ctx.createRadialGradient(gx, gy, 16, gx, gy, r);
    g.addColorStop(0, "rgba(8,10,22,0)");
    g.addColorStop(0.5, "rgba(8,10,22,0.22)");
    g.addColorStop(1, "rgba(8,10,22,0.48)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.viewW, this.viewH);
  }

  wireControlsTest() {
    window.__controlsTest = {
      getYaw: () => YAW[this.player.facing] ?? 0,
      getSpeed: () => this.player.speed,
      getX: () => this.player.x,
      getY: () => this.player.y,
      setKeys: (codes: string[]) => this.input.setKeys(codes),
    };
  }
}

declare global {
  interface Window {
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      getX: () => number;
      getY: () => number;
      setKeys?: (codes: string[]) => void;
    };
    __game?: GameEngine;
  }
}
