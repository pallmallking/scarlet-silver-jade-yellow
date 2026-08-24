type Bus = { ctx: AudioContext; master: GainNode; music: GainNode; sfx: GainNode };

let bus: Bus | null = null;
let musicTimer: number | null = null;
let muted = false;
let currentTheme: string | null = null;

export function unlockAudio() {
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  if (!bus) {
    const ctx = new AC({ latencyHint: "interactive" });
    const master = ctx.createGain();
    const music = ctx.createGain();
    const sfx = ctx.createGain();
    music.gain.value = 0.28;
    sfx.gain.value = 0.45;
    music.connect(master);
    sfx.connect(master);
    master.connect(ctx.destination);
    bus = { ctx, master, music, sfx };
  }
  if (bus.ctx.state === "suspended") void bus.ctx.resume();
}

export function setMuted(v: boolean) {
  muted = v;
  if (bus) bus.master.gain.setTargetAtTime(v ? 0 : 1, bus.ctx.currentTime, 0.04);
}

export function isMuted() {
  return muted;
}

function envGain(parent: GainNode, attack = 0.01, dur = 0.2, peak = 0.2) {
  if (!bus) return null;
  const g = bus.ctx.createGain();
  g.gain.setValueAtTime(0.0001, bus.ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(peak, bus.ctx.currentTime + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, bus.ctx.currentTime + dur);
  g.connect(parent);
  return g;
}

function tone(freq: number, type: OscillatorType, dur: number, peak: number, dest: GainNode) {
  if (!bus) return;
  const o = bus.ctx.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  const g = envGain(dest, 0.01, dur, peak);
  if (!g) return;
  o.connect(g);
  o.start();
  o.stop(bus.ctx.currentTime + dur + 0.02);
  o.onended = () => {
    o.disconnect();
    g.disconnect();
  };
}

export function sfx(kind: "step" | "talk" | "ok" | "hit" | "heal" | "ui" | "win" | "lose") {
  if (!bus || muted) return;
  const s = bus.sfx;
  const rate = 1 + (Math.random() * 2 - 1) * 0.06;
  switch (kind) {
    case "step":
      tone(180 * rate, "triangle", 0.05, 0.05, s);
      break;
    case "talk":
      tone(320 * rate, "square", 0.07, 0.06, s);
      break;
    case "ok":
      tone(440, "sine", 0.12, 0.1, s);
      tone(660, "sine", 0.16, 0.07, s);
      break;
    case "hit":
      tone(120 * rate, "sawtooth", 0.14, 0.16, s);
      break;
    case "heal":
      tone(523, "sine", 0.22, 0.1, s);
      tone(784, "sine", 0.28, 0.07, s);
      break;
    case "ui":
      tone(520, "sine", 0.06, 0.05, s);
      break;
    case "win":
      tone(392, "sine", 0.2, 0.1, s);
      window.setTimeout(() => tone(523, "sine", 0.24, 0.1, s), 120);
      window.setTimeout(() => tone(659, "sine", 0.4, 0.12, s), 240);
      break;
    case "lose":
      tone(196, "triangle", 0.5, 0.12, s);
      break;
    default:
      break;
  }
}

const THEMES: Record<string, number[]> = {
  grove: [146.83, 174.61, 196, 220],
  road: [130.81, 155.56, 196, 174.61],
  harbor: [164.81, 196, 220, 246.94],
  sea: [110, 130.81, 146.83, 164.81],
  gaul: [174.61, 196, 220, 261.63],
  cave: [98, 123.47, 146.83, 174.61],
  title: [130.81, 164.81, 196, 246.94],
};

function stopMusicLoop() {
  if (musicTimer != null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function playTheme(name: string) {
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
    g.gain.setValueAtTime(0.0001, bus.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.045, bus.ctx.currentTime + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, bus.ctx.currentTime + 1.6);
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

export function resumeAudio() {
  if (bus?.ctx.state === "suspended") void bus.ctx.resume();
}
