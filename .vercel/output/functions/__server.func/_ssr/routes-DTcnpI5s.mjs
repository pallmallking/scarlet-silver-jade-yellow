import { i as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { v as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Pause, i as ScrollText, n as Volume2, o as BookOpen, t as VolumeX } from "../_libs/lucide-react.mjs";
import { t as create } from "../_libs/zustand.mjs";
import { t as Slot } from "../_libs/radix-ui__react-slot.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DTcnpI5s.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function loadImage(src) {
	return new Promise((resolve, reject) => {
		const im = new Image();
		im.crossOrigin = "anonymous";
		im.onload = () => resolve(im);
		im.onerror = () => reject(/* @__PURE__ */ new Error(`Failed to load ${src}`));
		im.src = src;
	});
}
var SPRITE_KEYS = [
	"jesus",
	"mary",
	"roman",
	"disciple",
	"martha",
	"sailor",
	"gaul",
	"brigand",
	"storm"
];
var PROP_KEYS = [
	"tree",
	"boat",
	"reeds",
	"amphora",
	"basket",
	"campfire",
	"boulder",
	"lamp",
	"crate",
	"shrub",
	"well",
	"mat"
];
var BG_KEYS = [
	"title",
	"battle-night",
	"battle-storm",
	"battle-marsh"
];
async function loadGameImages() {
	const [tiles, ...rest] = await Promise.all([
		loadImage("/game/tiles/tileset.png"),
		...SPRITE_KEYS.map((k) => loadImage(`/game/sprites/${k}.png`)),
		...PROP_KEYS.map((k) => loadImage(`/game/props/${k}.png`)),
		...BG_KEYS.map((k) => loadImage(`/game/bg/${k}.jpg`))
	]);
	const sprites = {};
	const props = {};
	const bg = {};
	let i = 0;
	for (const k of SPRITE_KEYS) sprites[k] = rest[i++];
	for (const k of PROP_KEYS) props[k] = rest[i++];
	for (const k of BG_KEYS) bg[k] = rest[i++];
	return {
		tiles,
		sprites,
		props,
		bg
	};
}
var bus = null;
var musicTimer = null;
var muted = false;
var currentTheme = null;
function unlockAudio() {
	const AC = window.AudioContext || window.webkitAudioContext;
	if (!AC) return;
	if (!bus) {
		const ctx = new AC({ latencyHint: "interactive" });
		const master = ctx.createGain();
		const music = ctx.createGain();
		const sfx = ctx.createGain();
		music.gain.value = .28;
		sfx.gain.value = .45;
		music.connect(master);
		sfx.connect(master);
		master.connect(ctx.destination);
		bus = {
			ctx,
			master,
			music,
			sfx
		};
	}
	if (bus.ctx.state === "suspended") bus.ctx.resume();
}
function setMuted(v) {
	muted = v;
	if (bus) bus.master.gain.setTargetAtTime(v ? 0 : 1, bus.ctx.currentTime, .04);
}
function isMuted() {
	return muted;
}
function envGain(parent, attack = .01, dur = .2, peak = .2) {
	if (!bus) return null;
	const g = bus.ctx.createGain();
	g.gain.setValueAtTime(1e-4, bus.ctx.currentTime);
	g.gain.exponentialRampToValueAtTime(peak, bus.ctx.currentTime + attack);
	g.gain.exponentialRampToValueAtTime(1e-4, bus.ctx.currentTime + dur);
	g.connect(parent);
	return g;
}
function tone(freq, type, dur, peak, dest) {
	if (!bus) return;
	const o = bus.ctx.createOscillator();
	o.type = type;
	o.frequency.value = freq;
	const g = envGain(dest, .01, dur, peak);
	if (!g) return;
	o.connect(g);
	o.start();
	o.stop(bus.ctx.currentTime + dur + .02);
	o.onended = () => {
		o.disconnect();
		g.disconnect();
	};
}
function sfx(kind) {
	if (!bus || muted) return;
	const s = bus.sfx;
	const rate = 1 + (Math.random() * 2 - 1) * .06;
	switch (kind) {
		case "step":
			tone(180 * rate, "triangle", .05, .05, s);
			break;
		case "talk":
			tone(320 * rate, "square", .07, .06, s);
			break;
		case "ok":
			tone(440, "sine", .12, .1, s);
			tone(660, "sine", .16, .07, s);
			break;
		case "hit":
			tone(120 * rate, "sawtooth", .14, .16, s);
			break;
		case "heal":
			tone(523, "sine", .22, .1, s);
			tone(784, "sine", .28, .07, s);
			break;
		case "ui":
			tone(520, "sine", .06, .05, s);
			break;
		case "win":
			tone(392, "sine", .2, .1, s);
			window.setTimeout(() => tone(523, "sine", .24, .1, s), 120);
			window.setTimeout(() => tone(659, "sine", .4, .12, s), 240);
			break;
		case "lose": tone(196, "triangle", .5, .12, s);
	}
}
var THEMES = {
	grove: [
		146.83,
		174.61,
		196,
		220
	],
	road: [
		130.81,
		155.56,
		196,
		174.61
	],
	harbor: [
		164.81,
		196,
		220,
		246.94
	],
	sea: [
		110,
		130.81,
		146.83,
		164.81
	],
	gaul: [
		174.61,
		196,
		220,
		261.63
	],
	cave: [
		98,
		123.47,
		146.83,
		174.61
	],
	title: [
		130.81,
		164.81,
		196,
		246.94
	]
};
function stopMusicLoop() {
	if (musicTimer != null) {
		window.clearInterval(musicTimer);
		musicTimer = null;
	}
}
function playTheme(name) {
	if (currentTheme === name) return;
	currentTheme = name;
	stopMusicLoop();
	if (!bus) return;
	const notes = THEMES[name] ?? THEMES.grove;
	let i = 0;
	const pulse = () => {
		if (!bus || muted) return;
		const freq = notes[i % notes.length];
		i++;
		const o = bus.ctx.createOscillator();
		const o2 = bus.ctx.createOscillator();
		o.type = "sine";
		o2.type = "triangle";
		o.frequency.value = freq;
		o2.frequency.value = freq * 1.5;
		const g = bus.ctx.createGain();
		g.gain.setValueAtTime(1e-4, bus.ctx.currentTime);
		g.gain.exponentialRampToValueAtTime(.045, bus.ctx.currentTime + .08);
		g.gain.exponentialRampToValueAtTime(1e-4, bus.ctx.currentTime + 1.6);
		o.connect(g);
		o2.connect(g);
		g.connect(bus.music);
		o.start();
		o2.start();
		o.stop(bus.ctx.currentTime + 1.7);
		o2.stop(bus.ctx.currentTime + 1.7);
		o.onended = () => {
			o.disconnect();
			o2.disconnect();
			g.disconnect();
		};
	};
	pulse();
	musicTimer = window.setInterval(pulse, 1800);
}
function resumeAudio() {
	if (bus?.ctx.state === "suspended") bus.ctx.resume();
}
var SAVE_KEY = "white-boat-save";
var TILE_SOLID = /* @__PURE__ */ new Set([
	2,
	8,
	11
]);
var FACING_VEC = {
	down: {
		x: 0,
		y: 1
	},
	left: {
		x: -1,
		y: 0
	},
	right: {
		x: 1,
		y: 0
	},
	up: {
		x: 0,
		y: -1
	}
};
var YAW = {
	right: 0,
	down: Math.PI / 2,
	left: Math.PI,
	up: -Math.PI / 2
};
var ITEMS = {
	bread: {
		id: "bread",
		name: "Barley loaves",
		desc: "Martha's baking. Restores 10 health.",
		heal: 10
	},
	water: {
		id: "water",
		name: "Waterskin",
		desc: "Drawn from the well at Joppa. Restores 6 faith.",
		faith: 6,
		key: true
	},
	lamp: {
		id: "lamp",
		name: "Oil lamp",
		desc: "A clay lamp for the night crossing.",
		key: true
	},
	herbs: {
		id: "herbs",
		name: "Bitter herbs",
		desc: "Roadside plants. Restores 16 health.",
		heal: 16
	},
	oil: {
		id: "oil",
		name: "Alabaster oil",
		desc: "Mary's jar. Restores 12 faith.",
		faith: 12
	},
	purse: {
		id: "purse",
		name: "Denarii",
		desc: "A soldier's forgotten purse.",
		key: true
	}
};
var SKILLS = {
	peace: {
		name: "Word of Peace",
		cost: 6,
		desc: "Calm a violent heart. May end a fight with soldiers.",
		who: "jesus"
	},
	heal: {
		name: "Lay Hands",
		cost: 5,
		desc: "Restore health to the wounded companion.",
		who: "jesus"
	},
	light: {
		name: "Let There Be Light",
		cost: 7,
		desc: "A sudden brightness. Strong against the storm.",
		who: "jesus"
	},
	anoint: {
		name: "Anoint",
		cost: 5,
		desc: "Oil on the brow. Restore health.",
		who: "mary"
	},
	witness: {
		name: "Witness",
		cost: 4,
		desc: "Speak truth. Raise the next strike.",
		who: "mary"
	},
	courage: {
		name: "Courage",
		cost: 6,
		desc: "A fierce blow with the staff.",
		who: "mary"
	}
};
function defaultParty() {
	return [{
		id: "jesus",
		name: "Jesus",
		hp: 36,
		maxHp: 36,
		faith: 22,
		maxFaith: 22,
		atk: 7,
		def: 4,
		sprite: "jesus"
	}, {
		id: "mary",
		name: "Mary",
		hp: 30,
		maxHp: 30,
		faith: 18,
		maxFaith: 18,
		atk: 8,
		def: 3,
		sprite: "mary"
	}];
}
var QUEST_TEXT = {
	begin: "Speak with Mary in the grove.",
	road: "Take the south road toward Joppa.",
	jaffa: "Gather bread, water, and a lamp.",
	boat: "Board the white boat at the dock.",
	sea: "Endure the crossing.",
	gaul: "Find sanctuary in the hills of Gaul.",
	done: "The voyage is complete."
};
function roll(min, max) {
	return min + Math.floor(Math.random() * (max - min + 1));
}
function dmg(atk, def, bonus = 0) {
	return Math.max(1, atk + bonus + roll(-2, 3) - Math.floor(def * .5));
}
function makeEncounter(id) {
	let enemies = [];
	let bg = "night";
	if (id === "road-roman" || id === "dock-roman") {
		bg = "night";
		enemies = [{
			id: "roman1",
			name: "Watchman",
			hp: 22,
			maxHp: 22,
			atk: 7,
			def: 5,
			sprite: "roman",
			skill: "stab"
		}];
		if (id === "road-roman") enemies.push({
			id: "roman2",
			name: "Auxiliary",
			hp: 16,
			maxHp: 16,
			atk: 6,
			def: 4,
			sprite: "roman",
			skill: "stab"
		});
	} else if (id === "storm") {
		bg = "storm";
		enemies = [{
			id: "storm1",
			name: "Squall",
			hp: 30,
			maxHp: 30,
			atk: 8,
			def: 2,
			sprite: "storm",
			skill: "gust"
		}];
	} else {
		bg = "marsh";
		enemies = [{
			id: "b1",
			name: "Brigand",
			hp: 18,
			maxHp: 18,
			atk: 6,
			def: 3,
			sprite: "brigand",
			skill: "stab"
		}, {
			id: "b2",
			name: "Knife-man",
			hp: 14,
			maxHp: 14,
			atk: 6,
			def: 2,
			sprite: "brigand",
			skill: "stab"
		}];
	}
	return {
		id,
		bg,
		enemies,
		log: ["The way is barred."],
		phase: "command",
		actorIndex: 0,
		buffAtk: 0
	};
}
function living(party) {
	return party.filter((p) => p.hp > 0);
}
function livingEnemies(c) {
	return c.enemies.filter((e) => e.hp > 0);
}
function nextActor(c, party) {
	const n = party.length;
	for (let i = 1; i <= n; i++) {
		const idx = (c.actorIndex + i) % n;
		if (party[idx].hp > 0) return idx;
	}
	return 0;
}
function applyPlayerAction(c, party, inv, action) {
	const actor = party[c.actorIndex];
	const foes = livingEnemies(c);
	if (!actor || actor.hp <= 0 || foes.length === 0) return {
		combat: {
			...c,
			phase: foes.length ? "command" : "win"
		},
		party,
		inv
	};
	const log = [...c.log];
	let buff = c.buffAtk;
	let peace = false;
	let fled = false;
	const target = foes[Math.max(0, Math.min(action.target ?? 0, foes.length - 1))];
	if (action.type === "flee") {
		if (c.id === "storm") log.push("There is nowhere to run on the water.");
		else if (Math.random() < .55) {
			log.push("You slip past and go on.");
			fled = true;
			sfx("ok");
			return {
				combat: {
					...c,
					log,
					phase: "win"
				},
				party,
				inv,
				fled
			};
		} else log.push("The path is closed. They are on you.");
	} else if (action.type === "strike") {
		const n = dmg(actor.atk, target.def, buff);
		buff = 0;
		target.hp = Math.max(0, target.hp - n);
		log.push(`${actor.name} strikes ${target.name} for ${n}.`);
		sfx("hit");
	} else if (action.type === "skill" && action.skill) {
		const sk = SKILLS[action.skill];
		if (!sk || actor.faith < sk.cost || sk.who !== "both" && sk.who !== actor.id) log.push("The word will not come.");
		else {
			actor.faith -= sk.cost;
			if (action.skill === "peace") {
				if (c.id.includes("roman") && Math.random() < .72) {
					log.push(`${actor.name} speaks peace. The soldier's hand falls.`);
					peace = true;
					sfx("ok");
					return {
						combat: {
							...c,
							log,
							phase: "win"
						},
						party,
						inv,
						peace
					};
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
		if (!slot || slot.count <= 0 || !def || def.key) log.push("Nothing useful comes to hand.");
		else {
			slot.count -= 1;
			if (def.heal) actor.hp = Math.min(actor.maxHp, actor.hp + def.heal);
			if (def.faith) actor.faith = Math.min(actor.maxFaith, actor.faith + def.faith);
			log.push(`${actor.name} uses ${def.name}.`);
			sfx("heal");
		}
	}
	const afterEnemies = c.enemies.map((e) => ({ ...e }));
	if (livingEnemies({
		...c,
		enemies: afterEnemies
	}).length === 0) {
		log.push("The way is open.");
		sfx("win");
		return {
			combat: {
				...c,
				enemies: afterEnemies,
				log: log.slice(-8),
				phase: "win",
				buffAtk: buff
			},
			party: party.map((p) => ({ ...p })),
			inv: inv.filter((s) => s.count > 0),
			fled,
			peace
		};
	}
	const next = nextActor({
		...c,
		actorIndex: c.actorIndex
	}, party);
	const wrapped = next <= c.actorIndex && living(party).length > 0;
	let phase = "command";
	let actorIndex = next;
	let enemiesOut = afterEnemies;
	if (action.type !== "flee" || !fled) {
		const lastLiving = [...party.keys()].filter((i) => party[i].hp > 0).pop() ?? 0;
		if (c.actorIndex >= lastLiving || wrapped) {
			const result = enemyTurn({
				...c,
				enemies: afterEnemies,
				log,
				buffAtk: buff
			}, party);
			enemiesOut = result.combat.enemies;
			log.push(...result.combat.log.slice(c.log.length));
			party = result.party;
			actorIndex = party.findIndex((p) => p.hp > 0);
			if (actorIndex < 0) {
				sfx("lose");
				return {
					combat: {
						...c,
						enemies: enemiesOut,
						log: result.combat.log.slice(-8),
						phase: "lose",
						buffAtk: 0,
						actorIndex: 0
					},
					party,
					inv: inv.filter((s) => s.count > 0)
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
			buffAtk: buff
		},
		party: party.map((p) => ({ ...p })),
		inv: inv.filter((s) => s.count > 0),
		fled,
		peace
	};
}
function enemyTurn(c, party) {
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
	return {
		combat: {
			...c,
			log
		},
		party: p
	};
}
function usableSkills(who) {
	return Object.entries(SKILLS).filter(([, s]) => s.who === who || s.who === "both").map(([id, s]) => ({
		id,
		...s
	}));
}
var GAME_CODES = /* @__PURE__ */ new Set([
	"KeyW",
	"KeyA",
	"KeyS",
	"KeyD",
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Space",
	"KeyE",
	"Enter",
	"Escape",
	"KeyI",
	"KeyP"
]);
function radialDeadzone(x, y, dz = .18) {
	const m = Math.hypot(x, y);
	if (m < dz) return {
		x: 0,
		y: 0
	};
	const scale = (m - dz) / (1 - dz) / m;
	return {
		x: x * scale,
		y: y * scale
	};
}
function createInput(target = window) {
	const keys = /* @__PURE__ */ new Set();
	const injected = /* @__PURE__ */ new Set();
	let prevInteract = false;
	let prevMenu = false;
	let prevCancel = false;
	const pointers = /* @__PURE__ */ new Map();
	let touchX = 0;
	let touchY = 0;
	let touchInteract = false;
	let touchMenu = false;
	const onDown = (e) => {
		if (GAME_CODES.has(e.code)) e.preventDefault();
		keys.add(e.code);
	};
	const onUp = (e) => {
		keys.delete(e.code);
	};
	const clear = () => keys.clear();
	const el = target;
	el.addEventListener("keydown", onDown);
	el.addEventListener("keyup", onUp);
	el.addEventListener("blur", clear);
	document.addEventListener("visibilitychange", () => {
		if (document.hidden) clear();
	});
	function setTouchMove(x, y) {
		touchX = x;
		touchY = y;
	}
	function setTouchInteract(v) {
		touchInteract = v;
	}
	function setTouchMenu(v) {
		touchMenu = v;
	}
	function poll() {
		const held = /* @__PURE__ */ new Set([...keys, ...injected]);
		let x = 0;
		let y = 0;
		if (held.has("KeyA") || held.has("ArrowLeft")) x -= 1;
		if (held.has("KeyD") || held.has("ArrowRight")) x += 1;
		if (held.has("KeyW") || held.has("ArrowUp")) y -= 1;
		if (held.has("KeyS") || held.has("ArrowDown")) y += 1;
		const pads = typeof navigator !== "undefined" ? navigator.getGamepads?.() ?? [] : [];
		for (const pad of pads) {
			if (!pad) continue;
			const stick = radialDeadzone(pad.axes[0] ?? 0, pad.axes[1] ?? 0);
			x += stick.x;
			y += stick.y;
			if (pad.buttons[14]?.pressed) x -= 1;
			if (pad.buttons[15]?.pressed) x += 1;
			if (pad.buttons[12]?.pressed) y -= 1;
			if (pad.buttons[13]?.pressed) y += 1;
			if (pad.buttons[0]?.pressed) held.add("Space");
			if (pad.buttons[9]?.pressed) held.add("Escape");
		}
		x += touchX;
		y += touchY;
		const mag = Math.hypot(x, y);
		if (mag > 1) {
			x /= mag;
			y /= mag;
		}
		const interact = held.has("Space") || held.has("KeyE") || held.has("Enter") || touchInteract;
		const menu = held.has("Escape") || held.has("KeyI") || held.has("KeyP") || touchMenu;
		const cancel = held.has("Escape");
		const actions = {
			moveX: x,
			moveY: y,
			interact,
			interactPressed: interact && !prevInteract,
			menu,
			menuPressed: menu && !prevMenu,
			cancel,
			cancelPressed: cancel && !prevCancel
		};
		prevInteract = interact;
		prevMenu = menu;
		prevCancel = cancel;
		return actions;
	}
	function setKeys(codes) {
		injected.clear();
		for (const c of codes) injected.add(c);
	}
	function destroy() {
		el.removeEventListener("keydown", onDown);
		el.removeEventListener("keyup", onUp);
		el.removeEventListener("blur", clear);
	}
	return {
		poll,
		setKeys,
		destroy,
		setTouchMove,
		setTouchInteract,
		setTouchMenu,
		pointers
	};
}
function grid(cols, rows, fill) {
	return new Array(cols * rows).fill(fill);
}
function setT(t, cols, x, y, v) {
	if (x < 0 || y < 0 || x >= cols) return;
	if (y >= t.length / cols) return;
	t[y * cols + x] = v;
}
function rect(t, cols, x, y, w, h, v) {
	for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) setT(t, cols, xx, yy, v);
}
function border(t, cols, rows, v = 8) {
	for (let x = 0; x < cols; x++) {
		setT(t, cols, x, 0, v);
		setT(t, cols, x, rows - 1, v);
	}
	for (let y = 0; y < rows; y++) {
		setT(t, cols, 0, y, v);
		setT(t, cols, cols - 1, y, v);
	}
}
function path(t, cols, pts, v, width = 2) {
	for (let i = 0; i < pts.length - 1; i++) {
		const [x0, y0] = pts[i];
		const [x1, y1] = pts[i + 1];
		const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
		for (let s = 0; s <= steps; s++) {
			const x = Math.round(x0 + (x1 - x0) * s / steps);
			const y = Math.round(y0 + (y1 - y0) * s / steps);
			for (let dx = 0; dx < width; dx++) setT(t, cols, x + dx, y, v);
		}
	}
}
function scatterVar(t, cols, from, to, p) {
	for (let i = 0; i < t.length; i++) {
		if (t[i] !== from) continue;
		if ((i * 47 + cols * 13) % 100 / 100 < p) t[i] = to;
	}
}
function tree(id, tx, ty) {
	return {
		id,
		kind: "tree",
		tx,
		ty,
		solid: true,
		hitW: .45,
		hitH: .35,
		drawW: 2.4,
		drawH: 3.1,
		occlude: true
	};
}
function grove() {
	const cols = 30;
	const rows = 22;
	const tiles = grid(cols, rows, 0);
	border(tiles, cols, rows);
	path(tiles, cols, [[14, 8], [14, 20]], 1, 2);
	path(tiles, cols, [[8, 9], [18, 9]], 1, 2);
	path(tiles, cols, [[14, 20], [22, 20]], 1, 2);
	scatterVar(tiles, cols, 0, 9, .18);
	scatterVar(tiles, cols, 1, 10, .2);
	return {
		id: "grove",
		name: "The Olive Grove",
		cols,
		rows,
		tiles,
		night: true,
		spawnX: 486.4,
		spawnY: 300.8,
		music: "grove",
		props: [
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
				hitW: .5,
				hitH: .4,
				drawW: 1.1,
				drawH: 1.1,
				interact: "campfire"
			},
			{
				id: "mat",
				kind: "mat",
				tx: 11.2,
				ty: 8.2,
				solid: false,
				drawW: 1.1,
				drawH: .8
			},
			{
				id: "amp",
				kind: "amphora",
				tx: 13.4,
				ty: 8.1,
				solid: true,
				hitW: .35,
				hitH: .3,
				drawW: .9,
				drawH: 1.1,
				interact: "amphora"
			}
		],
		npcs: [{
			id: "mary",
			name: "Mary",
			sprite: "mary",
			tx: 16,
			ty: 9.2,
			dialogue: "mary-open",
			hideFlag: "maryJoined"
		}, {
			id: "peter",
			name: "Peter",
			sprite: "disciple",
			tx: 15,
			ty: 16,
			dialogue: "peter"
		}],
		exits: [{
			x: 13,
			y: 20,
			w: 4,
			h: 1,
			to: "road",
			spawnX: 128,
			spawnY: 224,
			requireFlag: "maryJoined",
			blockedText: "Mary waits by the fire. Do not leave her in the dark."
		}],
		triggers: []
	};
}
function road() {
	const cols = 42;
	const rows = 16;
	const tiles = grid(cols, rows, 0);
	border(tiles, cols, rows);
	rect(tiles, cols, 1, 6, 40, 4, 1);
	scatterVar(tiles, cols, 0, 9, .2);
	scatterVar(tiles, cols, 1, 10, .15);
	return {
		id: "road",
		name: "The Night Road",
		cols,
		rows,
		tiles,
		night: true,
		spawnX: 128,
		spawnY: 240,
		music: "road",
		props: [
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
				hitW: .7,
				hitH: .5,
				drawW: 1.4,
				drawH: 1.2
			},
			{
				id: "rock2",
				kind: "boulder",
				tx: 21,
				ty: 10.4,
				solid: true,
				hitW: .7,
				hitH: .5,
				drawW: 1.3,
				drawH: 1.1
			},
			{
				id: "camp",
				kind: "campfire",
				tx: 31,
				ty: 8.4,
				solid: true,
				hitW: .45,
				hitH: .35,
				drawW: 1,
				drawH: 1,
				interact: "roadcamp"
			},
			{
				id: "crate",
				kind: "crate",
				tx: 32.2,
				ty: 8.1,
				solid: true,
				hitW: .5,
				hitH: .4,
				drawW: 1,
				drawH: 1
			}
		],
		npcs: [],
		exits: [{
			x: 1,
			y: 6,
			w: 1,
			h: 4,
			to: "grove",
			spawnX: 480,
			spawnY: 608
		}, {
			x: 40,
			y: 6,
			w: 1,
			h: 4,
			to: "jaffa",
			spawnX: 96,
			spawnY: 384
		}],
		triggers: [{
			id: "romans",
			x: 18,
			y: 5,
			w: 5,
			h: 6,
			event: "romanAmbush",
			once: true,
			excludeFlag: "roadFightDone"
		}]
	};
}
function jaffa() {
	const cols = 34;
	const rows = 26;
	const tiles = grid(cols, rows, 5);
	border(tiles, cols, rows);
	rect(tiles, cols, 1, 1, 32, 8, 2);
	rect(tiles, cols, 1, 1, 32, 2, 11);
	rect(tiles, cols, 4, 7, 10, 3, 4);
	rect(tiles, cols, 4, 8, 2, 4, 4);
	rect(tiles, cols, 1, 10, 32, 15, 5);
	path(tiles, cols, [[2, 12], [30, 12]], 10, 2);
	path(tiles, cols, [[16, 10], [16, 24]], 10, 2);
	scatterVar(tiles, cols, 5, 14, .12);
	return {
		id: "jaffa",
		name: "Joppa Harbor",
		cols,
		rows,
		tiles,
		night: true,
		spawnX: 128,
		spawnY: 448,
		music: "harbor",
		props: [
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
				occlude: true
			},
			{
				id: "well",
				kind: "well",
				tx: 22,
				ty: 16,
				solid: true,
				hitW: .7,
				hitH: .55,
				drawW: 1.4,
				drawH: 1.4,
				interact: "well"
			},
			{
				id: "crate1",
				kind: "crate",
				tx: 10,
				ty: 13,
				solid: true,
				hitW: .5,
				hitH: .4,
				drawW: 1,
				drawH: 1
			},
			{
				id: "crate2",
				kind: "crate",
				tx: 11.2,
				ty: 13.2,
				solid: true,
				hitW: .5,
				hitH: .4,
				drawW: 1,
				drawH: 1
			},
			{
				id: "amp1",
				kind: "amphora",
				tx: 9.2,
				ty: 14,
				solid: true,
				hitW: .3,
				hitH: .3,
				drawW: .85,
				drawH: 1
			},
			{
				id: "basket",
				kind: "basket",
				tx: 24.5,
				ty: 14.5,
				solid: true,
				hitW: .4,
				hitH: .35,
				drawW: 1,
				drawH: .9,
				interact: "martha-basket"
			},
			{
				id: "shrub1",
				kind: "shrub",
				tx: 28,
				ty: 20,
				solid: true,
				hitW: .4,
				hitH: .3,
				drawW: 1.2,
				drawH: 1.1
			},
			{
				id: "lampstand",
				kind: "lamp",
				tx: 18.4,
				ty: 11.2,
				solid: true,
				hitW: .25,
				hitH: .25,
				drawW: .7,
				drawH: 1.1
			}
		],
		npcs: [
			{
				id: "martha",
				name: "Martha",
				sprite: "martha",
				tx: 24,
				ty: 15,
				dialogue: "martha"
			},
			{
				id: "lazarus",
				name: "Lazarus",
				sprite: "disciple",
				tx: 20,
				ty: 18,
				dialogue: "lazarus"
			},
			{
				id: "maximin",
				name: "Maximin",
				sprite: "sailor",
				tx: 8,
				ty: 10.5,
				dialogue: "maximin"
			},
			{
				id: "centurion",
				name: "Watchman",
				sprite: "roman",
				tx: 14,
				ty: 10.6,
				dialogue: "centurion",
				hideFlag: "dockClear"
			}
		],
		exits: [{
			x: 1,
			y: 12,
			w: 1,
			h: 4,
			to: "road",
			spawnX: 1216,
			spawnY: 256
		}],
		triggers: []
	};
}
function boat() {
	const cols = 22;
	const rows = 16;
	const tiles = grid(cols, rows, 2);
	border(tiles, cols, rows, 2);
	rect(tiles, cols, 4, 4, 14, 8, 4);
	rect(tiles, cols, 5, 5, 12, 6, 4);
	rect(tiles, cols, 4, 4, 14, 1, 8);
	rect(tiles, cols, 4, 11, 14, 1, 8);
	rect(tiles, cols, 4, 4, 1, 8, 8);
	rect(tiles, cols, 17, 4, 1, 8, 8);
	scatterVar(tiles, cols, 4, 13, .25);
	return {
		id: "boat",
		name: "The White Boat",
		cols,
		rows,
		tiles,
		night: false,
		spawnX: 256,
		spawnY: 256,
		music: "sea",
		props: [
			{
				id: "mastcrate",
				kind: "crate",
				tx: 10.4,
				ty: 7.2,
				solid: true,
				hitW: .55,
				hitH: .45,
				drawW: 1.1,
				drawH: 1,
				interact: "hold"
			},
			{
				id: "ampb",
				kind: "amphora",
				tx: 12.2,
				ty: 7.4,
				solid: true,
				hitW: .3,
				hitH: .3,
				drawW: .8,
				drawH: 1
			},
			{
				id: "rope",
				kind: "mat",
				tx: 7.5,
				ty: 8.5,
				solid: false,
				drawW: 1.2,
				drawH: .7
			}
		],
		npcs: [{
			id: "maximin2",
			name: "Maximin",
			sprite: "sailor",
			tx: 14,
			ty: 8,
			dialogue: "sea-maximin"
		}],
		exits: [{
			x: 16,
			y: 7,
			w: 1,
			h: 3,
			to: "shore",
			spawnX: 192,
			spawnY: 512,
			requireFlag: "stormDone",
			blockedText: "The sea is not finished with you."
		}],
		triggers: [{
			id: "storm",
			x: 9,
			y: 6,
			w: 5,
			h: 4,
			event: "stormFight",
			once: true,
			excludeFlag: "stormDone"
		}]
	};
}
function shore() {
	const cols = 34;
	const rows = 24;
	const tiles = grid(cols, rows, 6);
	border(tiles, cols, rows);
	rect(tiles, cols, 1, 16, 32, 7, 3);
	rect(tiles, cols, 1, 20, 32, 3, 2);
	path(tiles, cols, [[16, 22], [16, 4]], 3, 2);
	path(tiles, cols, [[16, 8], [16, 2]], 1, 2);
	rect(tiles, cols, 20, 8, 8, 6, 5);
	scatterVar(tiles, cols, 6, 15, .22);
	scatterVar(tiles, cols, 3, 12, .15);
	return {
		id: "shore",
		name: "The Camargue",
		cols,
		rows,
		tiles,
		night: false,
		spawnX: 256,
		spawnY: 512,
		music: "gaul",
		props: [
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
				occlude: true
			},
			{
				id: "rd1",
				kind: "reeds",
				tx: 4,
				ty: 15,
				solid: true,
				hitW: .4,
				hitH: .3,
				drawW: 1.4,
				drawH: 2.2,
				occlude: true
			},
			{
				id: "rd2",
				kind: "reeds",
				tx: 12,
				ty: 18,
				solid: true,
				hitW: .4,
				hitH: .3,
				drawW: 1.3,
				drawH: 2.1,
				occlude: true
			},
			{
				id: "rd3",
				kind: "reeds",
				tx: 26,
				ty: 17,
				solid: true,
				hitW: .4,
				hitH: .3,
				drawW: 1.5,
				drawH: 2.3,
				occlude: true
			},
			{
				id: "rd4",
				kind: "reeds",
				tx: 30,
				ty: 14,
				solid: true,
				hitW: .4,
				hitH: .3,
				drawW: 1.3,
				drawH: 2,
				occlude: true
			},
			{
				id: "rd5",
				kind: "reeds",
				tx: 3,
				ty: 10,
				solid: true,
				hitW: .4,
				hitH: .3,
				drawW: 1.4,
				drawH: 2.2,
				occlude: true
			},
			{
				id: "hutwell",
				kind: "well",
				tx: 24,
				ty: 10.5,
				solid: true,
				hitW: .65,
				hitH: .5,
				drawW: 1.3,
				drawH: 1.3,
				interact: "gaulwell"
			},
			{
				id: "crateh",
				kind: "crate",
				tx: 22.4,
				ty: 11.2,
				solid: true,
				hitW: .45,
				hitH: .4,
				drawW: 1,
				drawH: 1
			},
			tree("st1", 10, 6),
			tree("st2", 20, 4),
			tree("st3", 28, 6)
		],
		npcs: [{
			id: "sara",
			name: "Sara of the Shore",
			sprite: "gaul",
			tx: 18,
			ty: 14,
			dialogue: "sara"
		}],
		exits: [{
			x: 14,
			y: 1,
			w: 5,
			h: 1,
			to: "cave",
			spawnX: 256,
			spawnY: 384,
			requireFlag: "fisherTalked",
			blockedText: "The hills are strange to you. Ask those who live here."
		}],
		triggers: [{
			id: "brigands",
			x: 14,
			y: 5,
			w: 5,
			h: 4,
			event: "brigandAmbush",
			once: true,
			excludeFlag: "shoreFightDone",
			requireFlag: "fisherTalked"
		}]
	};
}
function cave() {
	const cols = 18;
	const rows = 16;
	const tiles = grid(cols, rows, 7);
	border(tiles, cols, rows, 8);
	rect(tiles, cols, 7, 14, 4, 1, 7);
	setT(tiles, cols, 7, 15, 7);
	setT(tiles, cols, 8, 15, 7);
	setT(tiles, cols, 9, 15, 7);
	setT(tiles, cols, 10, 15, 7);
	return {
		id: "cave",
		name: "The Cave of the Hill",
		cols,
		rows,
		tiles,
		night: true,
		spawnX: 272,
		spawnY: 384,
		music: "cave",
		props: [
			{
				id: "shrine",
				kind: "lamp",
				tx: 8.6,
				ty: 4.2,
				solid: true,
				hitW: .3,
				hitH: .3,
				drawW: .8,
				drawH: 1.2,
				interact: "shrine"
			},
			{
				id: "matc",
				kind: "mat",
				tx: 7.4,
				ty: 5.4,
				solid: false,
				drawW: 1.3,
				drawH: .8
			},
			{
				id: "oiljar",
				kind: "amphora",
				tx: 10.2,
				ty: 5,
				solid: true,
				hitW: .3,
				hitH: .3,
				drawW: .85,
				drawH: 1.05
			}
		],
		npcs: [],
		exits: [{
			x: 7,
			y: 15,
			w: 4,
			h: 1,
			to: "shore",
			spawnX: 512,
			spawnY: 96
		}],
		triggers: [{
			id: "ending",
			x: 7,
			y: 3,
			w: 4,
			h: 3,
			event: "ending",
			once: true,
			excludeFlag: "ended"
		}]
	};
}
var MAPS = {
	grove: grove(),
	road: road(),
	jaffa: jaffa(),
	boat: boat(),
	shore: shore(),
	cave: cave()
};
function mapPixelSize(map) {
	return {
		w: map.cols * 32,
		h: map.rows * 32
	};
}
function defaults() {
	return {
		version: 1,
		mapId: "grove",
		x: 486.4,
		y: 300.8,
		facing: "right",
		flags: {},
		inventory: [],
		party: defaultParty(),
		quest: "begin",
		coins: 0
	};
}
function migrate(raw) {
	const s = {
		...defaults(),
		...raw
	};
	if (!s.version) s.version = 1;
	if (s.version < 1) s.version = 1;
	s.party = defaultParty().map((p) => {
		const found = (raw.party ?? []).find((x) => x.id === p.id);
		return found ? {
			...p,
			...found
		} : p;
	});
	return s;
}
function loadSave() {
	try {
		const raw = localStorage.getItem(SAVE_KEY);
		if (!raw) return null;
		return migrate(JSON.parse(raw));
	} catch {
		return null;
	}
}
function writeSave(data) {
	try {
		const prev = localStorage.getItem(SAVE_KEY);
		if (prev) localStorage.setItem(SAVE_KEY + ":bak", prev);
		const blob = JSON.stringify({
			...data,
			version: 1
		});
		localStorage.setItem(SAVE_KEY, blob);
	} catch {}
}
var DIALOGUE = {
	"mary-open": {
		speaker: "Mary of Magdala",
		portrait: "mary",
		text: "The city is a snare tonight. If we stay, more will be taken. Lazarus sent word: a boat waits at Joppa, white as bone, with no oars laid in her.",
		next: "mary-open-2"
	},
	"mary-open-2": {
		speaker: "Mary of Magdala",
		portrait: "mary",
		text: "I will not be left behind. Where you walk, I walk. Speak with Peter, then take the south road before the watch changes.",
		setFlag: "maryJoined",
		endDialogue: true
	},
	peter: {
		speaker: "Peter",
		portrait: "disciple",
		text: "I swore I would not run. Yet here I am, keeping the path. Forgive me. The south road is watched, but the hills still hide a man who knows how to be quiet.",
		next: "peter-2"
	},
	"peter-2": {
		speaker: "Peter",
		portrait: "disciple",
		text: "Martha is already in Joppa with bread. If a lamp still burns at the old drover camp, take it. Night on the water is a blind thing.",
		setFlag: "peterTalked",
		endDialogue: true
	},
	campfire: {
		speaker: "",
		text: "Embers still live in the ash. Someone kept this fire against the dark, then left in haste.",
		endDialogue: true
	},
	amphora: {
		speaker: "",
		text: "A cracked jar. The oil is gone. Mary glances at it and says nothing.",
		endDialogue: true
	},
	roadcamp: {
		speaker: "",
		text: "A drover's camp, abandoned. Among the crates, a clay lamp still holds oil.",
		give: "lamp",
		setFlag: "hasLamp",
		endDialogue: true
	},
	"roadcamp-empty": {
		speaker: "",
		text: "The camp is picked clean. Only the smell of old fire remains.",
		endDialogue: true
	},
	martha: {
		speaker: "Martha",
		portrait: "martha",
		text: "You came. I have been baking since the second watch. Take the loaves — the sea does not feed strangers.",
		give: "bread",
		setFlag: "hasBread",
		next: "martha-2"
	},
	"martha-2": {
		speaker: "Martha",
		portrait: "martha",
		text: "Lazarus is by the well. The sailor Maximin will not cast off without water, bread, and a lamp. He is superstitious. I find I do not blame him.",
		endDialogue: true
	},
	"martha-done": {
		speaker: "Martha",
		portrait: "martha",
		text: "Go. I will follow when the house is shut. If the stories are true, Gaul has a shore that keeps the lost.",
		endDialogue: true
	},
	"martha-basket": {
		speaker: "",
		text: "Baskets of barley bread, still warm. Martha keeps a careful count.",
		endDialogue: true
	},
	lazarus: {
		speaker: "Lazarus",
		portrait: "disciple",
		text: "I have died once. I do not mean to make a habit of it. The well is clean. Fill the skin, and do not linger near the watchman.",
		endDialogue: true
	},
	well: {
		speaker: "",
		text: "The well is deep and cold. You fill the waterskin to the neck.",
		give: "water",
		setFlag: "hasWater",
		endDialogue: true
	},
	"well-done": {
		speaker: "",
		text: "The well gives as it always has. You need no more water tonight.",
		endDialogue: true
	},
	maximin: {
		speaker: "Maximin",
		portrait: "sailor",
		text: "They set us a boat with no oars and no sail worth the name. I should have walked inland. And yet — look at her. White as a washed bone. She wants the west.",
		next: "maximin-2"
	},
	"maximin-2": {
		speaker: "Maximin",
		portrait: "sailor",
		text: "Bring bread, water, and a lamp. Then we go, watch or no watch. I will not starve on a miracle.",
		endDialogue: true
	},
	"maximin-ready": {
		speaker: "Maximin",
		portrait: "sailor",
		text: "Stores are aboard. The watchman still haunts the planks. Speak to him, or walk past if your peace is stronger than his orders. Then take the boat.",
		endDialogue: true
	},
	centurion: {
		speaker: "Watchman",
		portrait: "roman",
		text: "Harbor is closed. Governor's word. Turn back inland, or I will put you on the stones.",
		choices: [{
			label: "We will pass in peace.",
			next: "centurion-peace"
		}, {
			label: "Stand aside.",
			next: "centurion-fight"
		}]
	},
	"centurion-peace": {
		speaker: "Watchman",
		portrait: "roman",
		text: "He looks at your face a long time. The spear-butt lowers. \"I saw nothing,\" he says, and turns toward the warehouses.",
		setFlag: "dockClear",
		endDialogue: true
	},
	"centurion-fight": {
		speaker: "Watchman",
		portrait: "roman",
		text: "The spear comes up. Iron scrapes on stone.",
		combat: "dock-roman",
		endDialogue: true
	},
	board: {
		speaker: "Mary of Magdala",
		portrait: "mary",
		text: "This is the boat they spoke of. Once we leave the quay, Judea is a story behind us.",
		next: "board-2"
	},
	"board-2": {
		speaker: "Mary of Magdala",
		portrait: "mary",
		text: "Are the stores aboard? Bread, water, a lamp — Maximin will not move without them.",
		endDialogue: true
	},
	"board-ready": {
		speaker: "Maximin",
		portrait: "sailor",
		text: "Lines in. May whatever keeps the stars keep us. West, then, into the dark.",
		setFlag: "boarded",
		endDialogue: true
	},
	"board-blocked": {
		speaker: "Maximin",
		portrait: "sailor",
		text: "Not yet. The watchman still owns this dock, and I am not a soldier.",
		endDialogue: true
	},
	"board-need": {
		speaker: "Maximin",
		portrait: "sailor",
		text: "Bread, water, lamp. I can count to three even in the dark.",
		endDialogue: true
	},
	"sea-maximin": {
		speaker: "Maximin",
		portrait: "sailor",
		text: "No wind worth a name, and yet she moves. I have stopped asking the hull for answers. Keep to the deck. The water wants a man who leans too far.",
		endDialogue: true
	},
	"sea-mary": {
		speaker: "Mary of Magdala",
		portrait: "mary",
		text: "I dreamed a shore of pale sand and black reeds, and a cave in a dry hill. If the dream is a map, we are already on it.",
		endDialogue: true
	},
	hold: {
		speaker: "",
		text: "The hold smells of tar and barley. Enough for a crossing, if the crossing is kind.",
		endDialogue: true
	},
	sara: {
		speaker: "Sara of the Shore",
		portrait: "gaul",
		text: "A boat with no oars, and two of you still standing. The reeds keep stranger wrecks than this. You are not the first to come west with a story.",
		next: "sara-2"
	},
	"sara-2": {
		speaker: "Sara of the Shore",
		portrait: "gaul",
		text: "There is a cave in the northern hill where the old ones left lamps. Walk the sand-path. Brigands use it too — they have no hymns, only knives.",
		setFlag: "fisherTalked",
		give: "herbs",
		endDialogue: true
	},
	"sara-done": {
		speaker: "Sara of the Shore",
		portrait: "gaul",
		text: "The hill path is north. If you find the cave, you may keep it. We do not sleep there. The stone remembers too much.",
		endDialogue: true
	},
	gaulwell: {
		speaker: "",
		text: "Brackish water, but drinkable. A village lives by this well, quietly, as if Rome were a rumor.",
		endDialogue: true
	},
	shrine: {
		speaker: "Mary of Magdala",
		portrait: "mary",
		text: "A lamp still burns. Someone kept this place before we were born, and will keep it after.",
		endDialogue: true
	},
	ending: {
		speaker: "Jesus",
		portrait: "jesus",
		text: "Here is a country that does not know our names. Let that be a mercy. What was begun in Galilee is not ended by a sea.",
		next: "ending-2"
	},
	"ending-2": {
		speaker: "Mary of Magdala",
		portrait: "mary",
		text: "I will remain. The hill will have a woman's voice in it. If they ask who crossed, I will say: a white boat, and a man who would not leave the wounded.",
		next: "ending-3"
	},
	"ending-3": {
		speaker: "",
		text: "So the old tales of Provence still tell it: that in the first century a company came from Judea to the Camargue, and a cave in the hill kept their lamp.",
		setFlag: "ended",
		endDialogue: true
	}
};
var emptyHud = {
	location: "",
	quest: "",
	party: [],
	hint: "",
	toast: "",
	coins: 0,
	night: false,
	flags: {}
};
var useGameUI = create((set) => ({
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
	setDialogue: (dialogueId, dialogue) => set({
		dialogueId,
		dialogue
	}),
	setCombat: (combat) => set({ combat }),
	setHud: (h) => set((s) => ({ hud: {
		...s.hud,
		...h
	} })),
	setParty: (party) => set({ party }),
	setMuted: (muted) => set({ muted }),
	setEnding: (endingShown) => set({ endingShown })
}));
var FACE_ORDER = [
	"down",
	"left",
	"right",
	"up"
];
function aabb(ax, ay, aw, ah, bx, by, bw, bh) {
	return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}
function tileAt(map, px, py) {
	const tx = Math.floor(px / 32);
	const ty = Math.floor(py / 32);
	if (tx < 0 || ty < 0 || tx >= map.cols || ty >= map.rows) return 8;
	return map.tiles[ty * map.cols + tx] ?? 8;
}
function propHit(p) {
	const hw = (p.hitW ?? .6) * 32;
	const hh = (p.hitH ?? .4) * 32;
	const cx = p.tx * 32 + 16;
	const cy = p.ty * 32 + 16;
	return {
		x: cx - hw / 2,
		y: cy - hh / 2,
		w: hw,
		h: hh
	};
}
var GameEngine = class {
	canvas;
	ctx;
	images;
	input;
	map;
	player = {
		x: 0,
		y: 0,
		facing: "down",
		speed: 0,
		sprite: "jesus",
		walk: true,
		frame: 0
	};
	follower = {
		x: 0,
		y: 0,
		facing: "down",
		speed: 0,
		sprite: "mary",
		walk: true,
		frame: 0
	};
	trail = [];
	flags = {};
	inventory = [];
	party = defaultParty();
	coins = 0;
	quest = "begin";
	animT = 0;
	camX = 0;
	camY = 0;
	fade = 1;
	fadeDir = -1;
	viewW = 320;
	viewH = 180;
	pendingMap = null;
	running = false;
	raf = 0;
	acc = 0;
	last = 0;
	stepLeft = 0;
	toastT = 0;
	shake = 0;
	interactLock = false;
	offscreen = null;
	constructor(canvas) {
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
		const d = defaults();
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
	applySave(s) {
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
			coins: this.coins
		});
	}
	toast(msg) {
		this.toastT = 2.6;
		useGameUI.getState().setHud({ toast: msg });
	}
	setFlag(k) {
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
	give(id) {
		const def = ITEMS[id];
		if (!def) return;
		if (this.hasItem(id) && def.key) {
			this.toast(`You already carry ${def.name.toLowerCase()}.`);
			return;
		}
		const slot = this.inventory.find((s) => s.id === id);
		if (slot) slot.count += 1;
		else this.inventory.push({
			id,
			count: 1
		});
		this.toast(`Received: ${def.name}.`);
		sfx("ok");
		this.persist();
	}
	hasItem(id) {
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
			flags: { ...this.flags }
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
	loop(now) {
		if (!this.running) return;
		const dt = Math.min(.1, (now - this.last) / 1e3);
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
	update(dt) {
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
		const speed = 92;
		const vx = mx * speed;
		const vy = my * speed;
		this.player.speed = Math.hypot(vx, vy);
		if (this.player.speed > 4) {
			if (Math.abs(mx) > Math.abs(my)) this.player.facing = mx < 0 ? "left" : "right";
			else this.player.facing = my < 0 ? "up" : "down";
			this.animT += dt;
			this.player.frame = Math.floor(this.animT * 8) % 4;
			this.stepLeft -= dt;
			if (this.stepLeft <= 0) {
				sfx("step");
				this.stepLeft = .32;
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
	moveActor(a, dx, dy) {
		const hw = 8;
		const hh = 5;
		if (dx !== 0) {
			const nx = a.x + dx;
			if (!this.blocked(nx - hw, a.y - hh, 16, 10)) a.x = nx;
		}
		if (dy !== 0) {
			const ny = a.y + dy;
			if (!this.blocked(a.x - hw, ny - hh, 16, 10)) a.y = ny;
		}
	}
	blocked(x, y, w, h) {
		const samples = [
			[x, y],
			[x + w, y],
			[x, y + h],
			[x + w, y + h],
			[x + w / 2, y + h / 2]
		];
		for (const [sx, sy] of samples) if (TILE_SOLID.has(tileAt(this.map, sx, sy))) return true;
		for (const p of this.map.props) {
			if (!p.solid) continue;
			const b = propHit(p);
			if (aabb(x, y, w, h, b.x, b.y, b.w, b.h)) return true;
		}
		return false;
	}
	updateFollower(dt, moving) {
		if (!this.flags.maryJoined) {
			this.follower.x = this.player.x;
			this.follower.y = this.player.y;
			return;
		}
		const last = this.trail[this.trail.length - 1];
		if (!last || Math.hypot(this.player.x - last.x, this.player.y - last.y) > 5) {
			this.trail.push({
				x: this.player.x,
				y: this.player.y,
				facing: this.player.facing
			});
			if (this.trail.length > 80) this.trail.shift();
		}
		const target = this.trail[Math.max(0, this.trail.length - 16)];
		if (!target) return;
		const dx = target.x - this.follower.x;
		const dy = target.y - this.follower.y;
		const dist = Math.hypot(dx, dy);
		if (dist > 1) {
			const sp = Math.min(92 * .95, dist / Math.max(dt, .001));
			this.follower.x += dx / dist * sp * dt;
			this.follower.y += dy / dist * sp * dt;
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
		this.camX += (cx - this.camX) * .18;
		this.camY += (cy - this.camY) * .18;
	}
	findInteract() {
		const dir = FACING_VEC[this.player.facing];
		const ix = this.player.x + dir.x * 22;
		const iy = this.player.y + dir.y * 18;
		const facing = {
			x: ix - 16,
			y: iy - 16,
			w: 32,
			h: 32
		};
		const near = {
			x: this.player.x - 28,
			y: this.player.y - 28,
			w: 56,
			h: 56
		};
		const hit = (bx, by, bw, bh) => aabb(facing.x, facing.y, facing.w, facing.h, bx, by, bw, bh) || aabb(near.x, near.y, near.w, near.h, bx, by, bw, bh);
		for (const n of this.map.npcs) {
			if (n.hideFlag && this.flags[n.hideFlag]) continue;
			const nx = n.tx * 32;
			const ny = n.ty * 32;
			if (hit(nx - 10, ny - 10, 20, 20)) return {
				kind: "npc",
				id: n.id,
				name: n.name,
				dialogue: n.dialogue
			};
		}
		for (const p of this.map.props) {
			if (!p.interact) continue;
			const b = propHit(p);
			if (hit(b.x, b.y, b.w, b.h)) return {
				kind: "prop",
				id: p.id,
				interact: p.interact
			};
		}
		for (const e of this.map.exits) if (aabb(this.player.x - 6, this.player.y - 4, 12, 8, e.x * 32, e.y * 32, e.w * 32, e.h * 32)) return { kind: "exit" };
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
	resolveNpcDialogue(id, base) {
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
	handleProp(kind) {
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
	openDialogue(id) {
		let key = id;
		const line = DIALOGUE[key];
		if (!line) return;
		useGameUI.getState().setDialogue(key, line);
		useGameUI.getState().setMode("dialogue");
	}
	advanceDialogue(choiceNext) {
		const ui = useGameUI.getState();
		const id = ui.dialogueId;
		const line = ui.dialogue;
		if (!line || !id) {
			ui.setMode("explore");
			return;
		}
		if (line.give) this.give(line.give);
		if (line.setFlag) this.setFlag(line.setFlag);
		if (line.healParty) for (const p of this.party) {
			p.hp = p.maxHp;
			p.faith = p.maxFaith;
		}
		if (line.combat) {
			ui.setDialogue(null, null);
			this.startCombat(line.combat);
			return;
		}
		if (id === "board-ready" || line.setFlag === "boarded") {
			if (this.flags.boarded) {
				ui.setDialogue(null, null);
				this.transition("boat", 256, 256);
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
			if (!aabb(this.player.x - 4, this.player.y - 3, 8, 6, e.x * 32, e.y * 32, e.w * 32, e.h * 32)) continue;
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
			if (!aabb(this.player.x - 4, this.player.y - 3, 8, 6, t.x * 32, t.y * 32, t.w * 32, t.h * 32)) continue;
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
	transition(id, x, y) {
		this.pendingMap = {
			id,
			x,
			y
		};
		this.fadeDir = 1;
		if (this.fade < .05) this.fade = .05;
	}
	enterMap(id, x, y) {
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
	startCombat(id) {
		const c = makeEncounter(id);
		useGameUI.getState().setCombat(c);
		useGameUI.getState().setMode("combat");
		this.shake = .4;
		sfx("hit");
	}
	combatAction(action) {
		const ui = useGameUI.getState();
		if (!ui.combat) return;
		const res = applyPlayerAction(ui.combat, this.party, this.inventory, action);
		this.party = res.party;
		this.inventory = res.inv;
		ui.setCombat(res.combat);
		ui.setParty(this.party.map((p) => ({ ...p })));
		this.shake = .25;
		if (res.combat.phase === "win") window.setTimeout(() => this.endCombat(true, res.peace, res.fled), 700);
		else if (res.combat.phase === "lose") window.setTimeout(() => this.endCombat(false), 900);
	}
	endCombat(win, peace = false, fled = false) {
		const ui = useGameUI.getState();
		const id = ui.combat?.id;
		ui.setCombat(null);
		if (!win) {
			for (const p of this.party) {
				p.hp = Math.max(1, Math.floor(p.maxHp * .6));
				p.faith = Math.max(4, Math.floor(p.maxFaith * .5));
			}
			this.toast("You fall back, breathing hard.");
			if (this.map.id === "road") this.player.x = Math.max(192, this.player.x - 48);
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
		for (const p of this.party) if (p.hp > 0) p.hp = Math.min(p.maxHp, p.hp + 4);
		ui.setMode("explore");
		this.syncHud();
		this.persist();
	}
	useItemFromMenu(id) {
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
			ox = (Math.random() - .5) * 4 * this.shake;
			oy = (Math.random() - .5) * 4 * this.shake;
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
		const x0 = Math.max(0, Math.floor(this.camX / 32) - 1);
		const y0 = Math.max(0, Math.floor(this.camY / 32) - 1);
		const x1 = Math.min(this.map.cols, x0 + Math.ceil(this.viewW / 32) + 3);
		const y1 = Math.min(this.map.rows, y0 + Math.ceil(this.viewH / 32) + 3);
		for (let ty = y0; ty < y1; ty++) for (let tx = x0; tx < x1; tx++) {
			const id = this.map.tiles[ty * this.map.cols + tx] ?? 8;
			const sx = id % atlasCols * tw;
			const sy = Math.floor(id / atlasCols) * tw;
			this.ctx.drawImage(tiles, sx, sy, tw, tw, tx * 32, ty * 32, 32, 32);
		}
	}
	drawWorld() {
		const list = [];
		for (const p of this.map.props) {
			const py = p.ty * 32 + 16;
			list.push({
				y: py,
				draw: () => this.drawProp(p)
			});
		}
		for (const n of this.map.npcs) {
			if (n.hideFlag && this.flags[n.hideFlag]) continue;
			list.push({
				y: n.ty * 32,
				draw: () => this.drawSprite(n.sprite, n.tx * 32, n.ty * 32, n.facing ?? "down", 0, false)
			});
		}
		list.push({
			y: this.player.y,
			draw: () => this.drawSprite("jesus", this.player.x, this.player.y, this.player.facing, this.player.frame, this.player.speed > 4)
		});
		if (this.flags.maryJoined) list.push({
			y: this.follower.y,
			draw: () => this.drawSprite("mary", this.follower.x, this.follower.y, this.follower.facing, this.follower.frame, this.follower.speed > 4)
		});
		list.sort((a, b) => a.y - b.y);
		for (const s of list) s.draw();
	}
	drawProp(p) {
		const img = this.images.props[p.kind];
		if (!img) return;
		const dw = (p.drawW ?? 1) * 32;
		const dh = (p.drawH ?? 1) * 32;
		const x = p.tx * 32 + 16 - dw / 2;
		const y = p.ty * 32 + 16 - dh + 4;
		this.ctx.drawImage(img, x, y, dw, dh);
	}
	drawSprite(key, x, y, facing, frame, walking) {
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
		g.addColorStop(.5, "rgba(8,10,22,0.22)");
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
			setKeys: (codes) => this.input.setKeys(codes)
		};
	}
};
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-opacity duration-[var(--motion-quick)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", {
	variants: {
		variant: {
			default: "bg-primary text-bg hover:opacity-90 active:scale-[0.98]",
			parchment: "bg-fg text-bg hover:opacity-90 active:scale-[0.98]",
			ghost: "border border-border bg-transparent text-fg hover:bg-surface",
			danger: "bg-danger text-fg hover:opacity-90 active:scale-[0.98]"
		},
		size: {
			default: "h-11 rounded-[var(--radius-md)] px-5 text-sm",
			sm: "h-9 rounded-[var(--radius-sm)] px-3 text-sm",
			lg: "h-12 rounded-[var(--radius-lg)] px-7 text-base",
			wide: "h-12 w-full rounded-[var(--radius-md)] px-5 text-sm"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = import_react.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...props
	});
});
Button.displayName = "Button";
function OverlayRoot({ engineRef, ready, error }) {
	const mode = useGameUI((s) => s.mode);
	const loaded = useGameUI((s) => s.loaded);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-none absolute inset-0 z-10",
		children: [
			(mode === "title" || mode === "boot" || !loaded) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TitleScreen, {
				engineRef,
				ready,
				error
			}),
			mode === "explore" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hud, {}),
			mode === "dialogue" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogueBox, { engineRef }),
			mode === "combat" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CombatView, { engineRef }),
			(mode === "pause" || mode === "inventory") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PauseMenu, { engineRef }),
			mode === "ending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EndingScreen, {}),
			mode === "explore" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TouchPad, { engineRef })
		]
	});
}
function startFromTitle(kind, engine) {
	unlockAudio();
	playTheme("grove");
	sfx("ok");
	if (!engine) return;
	if (kind === "new") engine.newGame();
	else engine.continueGame();
}
function toggleMute() {
	const next = !isMuted();
	setMuted(next);
	useGameUI.getState().setMuted(next);
	sfx("ui");
}
function TitleScreen({ engineRef, ready, error }) {
	const hasSave = useGameUI((s) => s.hasSave);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-auto flex h-full w-full flex-col justify-end bg-gradient-to-t from-bg via-bg/80 to-transparent px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-10 sm:px-12",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-lg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs uppercase tracking-[0.28em] text-primary",
					children: "A first-century legend"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-display text-4xl leading-tight tracking-[0.12em] text-fg sm:text-5xl",
					children: "The White Boat"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 max-w-md text-sm leading-relaxed text-muted",
					children: "After the days in Jerusalem, a small company is driven from Judea. In a boat without oars they are carried west — to the reeds of Gaul."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 flex max-w-xs flex-col gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "parchment",
						size: "wide",
						disabled: !ready || !!error,
						onClick: () => startFromTitle("new", engineRef.current),
						children: error ? "Could not load" : ready ? "New voyage" : "Preparing maps…"
					}), hasSave && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "wide",
						disabled: !ready,
						onClick: () => startFromTitle("continue", engineRef.current),
						children: "Continue"
					})]
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-danger",
					children: error
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-6 text-xs text-subtle",
					children: "Move with WASD or arrows. Talk with E or Space. Menu with Esc."
				})
			]
		})
	});
}
function Hud() {
	const hud = useGameUI((s) => s.hud);
	const muted = useGameUI((s) => s.muted);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pointer-events-none absolute left-3 right-3 top-[max(0.75rem,env(safe-area-inset-top))] flex items-start justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-[16px] border border-border bg-bg/80 px-3 py-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-[10px] uppercase tracking-[0.18em] text-primary",
						children: hud.location
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 max-w-[14rem] text-[11px] leading-snug text-muted",
						children: hud.quest
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1.5 flex flex-col gap-1",
						children: hud.party.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-10 text-[10px] uppercase tracking-wide text-subtle",
								children: p.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-1 w-16 overflow-hidden rounded-full bg-elevated",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full rounded-full bg-danger",
									style: { width: `${p.hp / p.maxHp * 100}%` }
								})
							})]
						}, p.id))
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-auto flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconBtn, {
					label: "Journal",
					onClick: () => useGameUI.getState().setMode("pause"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollText, {})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconBtn, {
					label: muted ? "Unmute" : "Mute",
					onClick: toggleMute,
					children: muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {})
				})]
			})]
		}),
		hud.hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "absolute bottom-24 left-1/2 hidden -translate-x-1/2 rounded-full border border-border bg-bg/80 px-4 py-2 text-xs text-fg sm:block",
			children: hud.hint
		}) : null,
		hud.toast ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "absolute left-1/2 top-1/3 -translate-x-1/2 rounded-[16px] border border-border bg-surface px-4 py-2 text-center text-sm text-fg",
			children: hud.toast
		}) : null
	] });
}
function IconBtn({ children, onClick, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": label,
		onClick,
		className: "flex size-11 items-center justify-center rounded-[14px] border border-border bg-bg/80 text-fg",
		children
	});
}
function DialogueBox({ engineRef }) {
	const line = useGameUI((s) => s.dialogue);
	if (!line) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-auto absolute inset-x-0 bottom-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl rounded-[28px] border border-border bg-surface/95 p-5 pt-4",
			children: [
				line.speaker ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-sm tracking-wide text-primary",
					children: line.speaker
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs uppercase tracking-[0.2em] text-subtle",
					children: "Examine"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-[15px] leading-relaxed text-fg",
					children: line.text
				}),
				line.choices ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 flex flex-col gap-2 sm:flex-row",
					children: line.choices.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "sm",
						className: "justify-start",
						onClick: () => engineRef.current?.advanceDialogue(c.next),
						children: c.label
					}, c.label))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 flex justify-end",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "parchment",
						size: "sm",
						onClick: () => {
							sfx("ui");
							engineRef.current?.advanceDialogue();
						},
						children: "Continue"
					})
				})
			]
		})
	});
}
function CombatView({ engineRef }) {
	const combat = useGameUI((s) => s.combat);
	const party = useGameUI((s) => s.party);
	const [sub, setSub] = (0, import_react.useState)("main");
	const engine = engineRef.current;
	const actor = party[combat?.actorIndex ?? 0];
	const bg = combat?.bg === "storm" ? "/game/bg/battle-storm.jpg" : combat?.bg === "marsh" ? "/game/bg/battle-marsh.jpg" : "/game/bg/battle-night.jpg";
	if (!combat) return null;
	const foes = combat.enemies.filter((e) => e.hp > 0);
	const skills = actor ? usableSkills(actor.id) : [];
	const items = (engine?.inventory ?? []).filter((s) => ITEMS[s.id] && !ITEMS[s.id].key);
	const act = (a) => {
		setSub("main");
		engineRef.current?.combatAction(a);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-auto absolute inset-0 flex flex-col bg-bg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative min-h-0 flex-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: bg,
					alt: "",
					className: "absolute inset-0 h-full w-full object-cover"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-bg/25" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex h-full items-end justify-between px-6 pb-4 pt-10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-4",
						children: foes.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpriteFace, {
									src: `/game/sprites/${e.sprite}.png`,
									grid: e.sprite === "roman" ? 4 : 2
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-fg",
									children: e.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mx-auto mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-elevated",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full bg-danger",
										style: { width: `${e.hp / e.maxHp * 100}%` }
									})
								})
							]
						}, e.id))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-4",
						children: party.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: cn("text-center", p.hp <= 0 && "opacity-40"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpriteFace, {
									src: `/game/sprites/${p.sprite}.png`,
									grid: 4
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-fg",
									children: p.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] tabular-nums text-muted",
									children: [
										p.hp,
										"/",
										p.maxHp
									]
								})
							]
						}, p.id))
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "border-t border-border bg-surface px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-2 min-h-[2.4em] text-sm text-muted",
				children: combat.log[combat.log.length - 1]
			}), combat.phase === "win" || combat.phase === "lose" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-sm text-primary",
				children: combat.phase === "win" ? "The way opens." : "You cannot hold the ground."
			}) : sub === "skill" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [skills.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "sm",
					variant: "ghost",
					disabled: !actor || actor.faith < s.cost,
					onClick: () => act({
						type: "skill",
						skill: s.id,
						target: 0
					}),
					children: [
						s.name,
						" (",
						s.cost,
						")"
					]
				}, s.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "parchment",
					onClick: () => setSub("main"),
					children: "Back"
				})]
			}) : sub === "item" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "No provisions to spare."
					}),
					items.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: () => act({
							type: "item",
							item: s.id
						}),
						children: [
							ITEMS[s.id].name,
							" ×",
							s.count
						]
					}, s.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "parchment",
						onClick: () => setSub("main"),
						children: "Back"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "parchment",
						onClick: () => act({
							type: "strike",
							target: 0
						}),
						children: "Strike"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: () => setSub("skill"),
						children: "Word"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: () => setSub("item"),
						children: "Item"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "ghost",
						onClick: () => act({ type: "flee" }),
						children: "Withdraw"
					}),
					actor && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "ml-auto self-center text-xs tabular-nums text-subtle",
						children: [
							actor.name,
							" · faith ",
							actor.faith
						]
					})
				]
			})]
		})]
	});
}
function SpriteFace({ src, grid }) {
	const size = 64;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-hidden rounded-[12px] border border-border bg-elevated",
		style: {
			width: size,
			height: size,
			imageRendering: "pixelated"
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			className: "block max-w-none",
			style: {
				width: size * grid,
				height: size * grid,
				imageRendering: "pixelated"
			}
		})
	});
}
function PauseMenu({ engineRef }) {
	const hud = useGameUI((s) => s.hud);
	const muted = useGameUI((s) => s.muted);
	const inv = engineRef.current?.inventory ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-auto absolute inset-0 flex items-center justify-center bg-bg/70 px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-[28px] border border-border bg-surface p-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-primary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-lg tracking-wide",
						children: "Paused"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: hud.quest
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-xs uppercase tracking-[0.2em] text-subtle",
					children: "Provisions"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-2 space-y-1 text-sm",
					children: [inv.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-muted",
						children: "None yet."
					}), inv.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between text-fg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: ITEMS[s.id]?.name ?? s.id }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "tabular-nums text-muted",
							children: ["×", s.count]
						})]
					}, s.id))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-xs text-subtle",
					children: ["Denarii: ", hud.coins]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-col gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "parchment",
							onClick: () => useGameUI.getState().setMode("explore"),
							children: "Resume"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => {
								engineRef.current?.persist();
								sfx("ok");
							},
							children: "Save voyage"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: toggleMute,
							children: muted ? "Sound on" : "Sound off"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => {
								engineRef.current?.persist();
								useGameUI.getState().setMode("title");
							},
							children: "Return to title"
						})
					]
				})
			]
		})
	});
}
function EndingScreen() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-auto flex h-full w-full flex-col items-center justify-center bg-bg/80 px-6 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-3xl tracking-[0.14em] text-fg",
				children: "The White Boat"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 max-w-md text-sm leading-relaxed text-muted",
				children: "The old tales of Provence still tell it: that a company came from Judea to the Camargue, and a cave in the hill kept their lamp."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-8",
				variant: "parchment",
				onClick: () => useGameUI.getState().setMode("title"),
				children: "Return to title"
			})
		]
	});
}
function TouchPad({ engineRef }) {
	const origin = (0, import_react.useRef)(null);
	const onStick = (e) => {
		const el = e.currentTarget;
		el.setPointerCapture(e.pointerId);
		const r = el.getBoundingClientRect();
		origin.current = {
			x: r.left + r.width / 2,
			y: r.top + r.height / 2,
			id: e.pointerId
		};
		move(e);
	};
	const move = (e) => {
		const o = origin.current;
		if (!o || e.pointerId !== o.id) return;
		let x = (e.clientX - o.x) / 46;
		let y = (e.clientY - o.y) / 46;
		const m = Math.hypot(x, y);
		if (m > 1) {
			x /= m;
			y /= m;
		}
		engineRef.current?.input.setTouchMove(x, y);
	};
	const end = (e) => {
		if (origin.current?.id !== e.pointerId) return;
		origin.current = null;
		engineRef.current?.input.setTouchMove(0, 0);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "pointer-events-auto size-28 rounded-full border border-border bg-bg/50",
			onPointerDown: onStick,
			onPointerMove: move,
			onPointerUp: end,
			onPointerCancel: end
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pointer-events-auto flex flex-col gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "size-14 rounded-full border border-border bg-fg text-sm font-medium text-bg",
				onPointerDown: () => engineRef.current?.input.setTouchInteract(true),
				onPointerUp: () => engineRef.current?.input.setTouchInteract(false),
				onPointerCancel: () => engineRef.current?.input.setTouchInteract(false),
				children: "Talk"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "size-11 self-end rounded-full border border-border bg-bg/70 text-fg",
				"aria-label": "Menu",
				onClick: () => {
					unlockAudio();
					useGameUI.getState().setMode("pause");
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "mx-auto size-4" })
			})]
		})]
	});
}
function GameApp() {
	const canvasRef = (0, import_react.useRef)(null);
	const engineRef = (0, import_react.useRef)(null);
	const [ready, setReady] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const mode = useGameUI((s) => s.mode);
	const onTitle = mode === "boot" || mode === "title" || mode === "ending";
	(0, import_react.useEffect)(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;
		const engine = new GameEngine(canvas);
		engineRef.current = engine;
		window.__game = engine;
		let cancelled = false;
		engine.init().then(() => {
			if (!cancelled) setReady(true);
		}).catch((err) => {
			setError(err instanceof Error ? err.message : "Failed to load");
		});
		return () => {
			cancelled = true;
			engine.destroy();
			engineRef.current = null;
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "relative h-[100dvh] w-full overflow-hidden bg-bg text-fg",
		style: onTitle ? {
			backgroundImage: "url(/game/bg/title.jpg)",
			backgroundSize: "cover",
			backgroundPosition: "center"
		} : void 0,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
			ref: canvasRef,
			className: "absolute inset-0 h-full w-full touch-none",
			style: {
				imageRendering: "pixelated",
				opacity: onTitle ? 0 : 1
			}
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OverlayRoot, {
			engineRef,
			ready,
			error
		})]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GameApp, {});
}
//#endregion
export { Home as component };
