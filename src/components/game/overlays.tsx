import { useRef, useState, type PointerEvent, type ReactNode, type RefObject } from "react";
import { BookOpen, Pause, Volume2, VolumeX, ScrollText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { playTheme, sfx, setMuted, isMuted, unlockAudio } from "@/game/audio";
import { usableSkills } from "@/game/combat";
import { ITEMS } from "@/game/constants";
import type { GameEngine } from "@/game/engine";
import { useGameUI } from "@/game/store";
import { cn } from "@/lib/utils";

export function OverlayRoot({
  engineRef,
  ready,
  error,
}: {
  engineRef: RefObject<GameEngine | null>;
  ready: boolean;
  error: string | null;
}) {
  const mode = useGameUI((s) => s.mode);
  const loaded = useGameUI((s) => s.loaded);

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {(mode === "title" || mode === "boot" || !loaded) && (
        <TitleScreen engineRef={engineRef} ready={ready} error={error} />
      )}
      {mode === "explore" && <Hud />}
      {mode === "dialogue" && <DialogueBox engineRef={engineRef} />}
      {mode === "combat" && <CombatView engineRef={engineRef} />}
      {(mode === "pause" || mode === "inventory") && <PauseMenu engineRef={engineRef} />}
      {mode === "ending" && <EndingScreen />}
      {mode === "explore" && <TouchPad engineRef={engineRef} />}
    </div>
  );
}

function startFromTitle(kind: "new" | "continue", engine: GameEngine | null) {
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

function TitleScreen({
  engineRef,
  ready,
  error,
}: {
  engineRef: RefObject<GameEngine | null>;
  ready: boolean;
  error: string | null;
}) {
  const hasSave = useGameUI((s) => s.hasSave);
  return (
    <div className="pointer-events-auto flex h-full w-full flex-col justify-end bg-gradient-to-t from-bg via-bg/80 to-transparent px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-10 sm:px-12">
      <div className="mx-auto w-full max-w-lg">
        <p className="text-xs uppercase tracking-[0.28em] text-primary">A first-century legend</p>
        <h1 className="mt-2 font-display text-4xl leading-tight tracking-[0.12em] text-fg sm:text-5xl">
          The White Boat
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          After the days in Jerusalem, a small company is driven from Judea. In a boat
          without oars they are carried west — to the reeds of Gaul.
        </p>
        <div className="mt-8 flex max-w-xs flex-col gap-3">
          <Button
            variant="parchment"
            size="wide"
            disabled={!ready || !!error}
            onClick={() => startFromTitle("new", engineRef.current)}
          >
            {error ? "Could not load" : ready ? "New voyage" : "Preparing maps…"}
          </Button>
          {hasSave && (
            <Button
              variant="ghost"
              size="wide"
              disabled={!ready}
              onClick={() => startFromTitle("continue", engineRef.current)}
            >
              Continue
            </Button>
          )}
        </div>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        <p className="mt-6 text-xs text-subtle">
          Move with WASD or arrows. Talk with E or Space. Menu with Esc.
        </p>
      </div>
    </div>
  );
}

function Hud() {
  const hud = useGameUI((s) => s.hud);
  const muted = useGameUI((s) => s.muted);
  return (
    <>
      <div className="pointer-events-none absolute left-3 right-3 top-[max(0.75rem,env(safe-area-inset-top))] flex items-start justify-between gap-3">
        <div className="rounded-[16px] border border-border bg-bg/80 px-3 py-2">
          <p className="font-display text-[10px] uppercase tracking-[0.18em] text-primary">
            {hud.location}
          </p>
          <p className="mt-0.5 max-w-[14rem] text-[11px] leading-snug text-muted">{hud.quest}</p>
          <div className="mt-1.5 flex flex-col gap-1">
            {hud.party.map((p) => (
              <div key={p.id} className="flex items-center gap-2">
                <span className="w-10 text-[10px] uppercase tracking-wide text-subtle">
                  {p.name}
                </span>
                <div className="h-1 w-16 overflow-hidden rounded-full bg-elevated">
                  <div
                    className="h-full rounded-full bg-danger"
                    style={{ width: `${(p.hp / p.maxHp) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="pointer-events-auto flex gap-2">
          <IconBtn label="Journal" onClick={() => useGameUI.getState().setMode("pause")}>
            <ScrollText />
          </IconBtn>
          <IconBtn label={muted ? "Unmute" : "Mute"} onClick={toggleMute}>
            {muted ? <VolumeX /> : <Volume2 />}
          </IconBtn>
        </div>
      </div>
      {hud.hint ? (
        <div className="absolute bottom-24 left-1/2 hidden -translate-x-1/2 rounded-full border border-border bg-bg/80 px-4 py-2 text-xs text-fg sm:block">
          {hud.hint}
        </div>
      ) : null}
      {hud.toast ? (
        <div className="absolute left-1/2 top-1/3 -translate-x-1/2 rounded-[16px] border border-border bg-surface px-4 py-2 text-center text-sm text-fg">
          {hud.toast}
        </div>
      ) : null}
    </>
  );
}

function IconBtn({
  children,
  onClick,
  label,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-[14px] border border-border bg-bg/80 text-fg"
    >
      {children}
    </button>
  );
}

function DialogueBox({ engineRef }: { engineRef: RefObject<GameEngine | null> }) {
  const line = useGameUI((s) => s.dialogue);
  if (!line) return null;
  return (
    <div className="pointer-events-auto absolute inset-x-0 bottom-0 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto max-w-2xl rounded-[28px] border border-border bg-surface/95 p-5 pt-4">
        {line.speaker ? (
          <p className="font-display text-sm tracking-wide text-primary">{line.speaker}</p>
        ) : (
          <p className="text-xs uppercase tracking-[0.2em] text-subtle">Examine</p>
        )}
        <p className="mt-2 text-[15px] leading-relaxed text-fg">{line.text}</p>
        {line.choices ? (
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            {line.choices.map((c) => (
              <Button
                key={c.label}
                variant="ghost"
                size="sm"
                className="justify-start"
                onClick={() => engineRef.current?.advanceDialogue(c.next)}
              >
                {c.label}
              </Button>
            ))}
          </div>
        ) : (
          <div className="mt-4 flex justify-end">
            <Button
              variant="parchment"
              size="sm"
              onClick={() => {
                sfx("ui");
                engineRef.current?.advanceDialogue();
              }}
            >
              Continue
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function CombatView({ engineRef }: { engineRef: RefObject<GameEngine | null> }) {
  const combat = useGameUI((s) => s.combat);
  const party = useGameUI((s) => s.party);
  const [sub, setSub] = useState<"main" | "skill" | "item">("main");
  const engine = engineRef.current;
  const actor = party[combat?.actorIndex ?? 0];
  const bg =
    combat?.bg === "storm"
      ? "/game/bg/battle-storm.jpg"
      : combat?.bg === "marsh"
        ? "/game/bg/battle-marsh.jpg"
        : "/game/bg/battle-night.jpg";

  if (!combat) return null;
  const foes = combat.enemies.filter((e) => e.hp > 0);
  const skills = actor ? usableSkills(actor.id) : [];
  const items = (engine?.inventory ?? []).filter((s) => ITEMS[s.id] && !ITEMS[s.id].key);

  const act = (a: Parameters<GameEngine["combatAction"]>[0]) => {
    setSub("main");
    engineRef.current?.combatAction(a);
  };

  return (
    <div className="pointer-events-auto absolute inset-0 flex flex-col bg-bg">
      <div className="relative min-h-0 flex-1">
        <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-bg/25" />
        <div className="relative flex h-full items-end justify-between px-6 pb-4 pt-10">
          <div className="flex gap-4">
            {foes.map((e) => (
              <div key={e.id} className="text-center">
                <SpriteFace src={`/game/sprites/${e.sprite}.png`} grid={e.sprite === "roman" ? 4 : 2} />
                <p className="mt-1 text-xs text-fg">{e.name}</p>
                <div className="mx-auto mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-elevated">
                  <div className="h-full bg-danger" style={{ width: `${(e.hp / e.maxHp) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-4">
            {party.map((p) => (
              <div key={p.id} className={cn("text-center", p.hp <= 0 && "opacity-40")}>
                <SpriteFace src={`/game/sprites/${p.sprite}.png`} grid={4} />
                <p className="mt-1 text-xs text-fg">{p.name}</p>
                <p className="text-[10px] tabular-nums text-muted">
                  {p.hp}/{p.maxHp}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-border bg-surface px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <p className="mb-2 min-h-[2.4em] text-sm text-muted">{combat.log[combat.log.length - 1]}</p>
        {combat.phase === "win" || combat.phase === "lose" ? (
          <p className="font-display text-sm text-primary">
            {combat.phase === "win" ? "The way opens." : "You cannot hold the ground."}
          </p>
        ) : sub === "skill" ? (
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <Button
                key={s.id}
                size="sm"
                variant="ghost"
                disabled={!actor || actor.faith < s.cost}
                onClick={() => act({ type: "skill", skill: s.id, target: 0 })}
              >
                {s.name} ({s.cost})
              </Button>
            ))}
            <Button size="sm" variant="parchment" onClick={() => setSub("main")}>
              Back
            </Button>
          </div>
        ) : sub === "item" ? (
          <div className="flex flex-wrap gap-2">
            {items.length === 0 && <p className="text-sm text-muted">No provisions to spare.</p>}
            {items.map((s) => (
              <Button key={s.id} size="sm" variant="ghost" onClick={() => act({ type: "item", item: s.id })}>
                {ITEMS[s.id].name} ×{s.count}
              </Button>
            ))}
            <Button size="sm" variant="parchment" onClick={() => setSub("main")}>
              Back
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="parchment" onClick={() => act({ type: "strike", target: 0 })}>
              Strike
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSub("skill")}>
              Word
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSub("item")}>
              Item
            </Button>
            <Button size="sm" variant="ghost" onClick={() => act({ type: "flee" })}>
              Withdraw
            </Button>
            {actor && (
              <span className="ml-auto self-center text-xs tabular-nums text-subtle">
                {actor.name} · faith {actor.faith}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SpriteFace({ src, grid }: { src: string; grid: number }) {
  const size = 64;
  return (
    <div
      className="overflow-hidden rounded-[12px] border border-border bg-elevated"
      style={{ width: size, height: size, imageRendering: "pixelated" }}
    >
      <img
        src={src}
        alt=""
        className="block max-w-none"
        style={{
          width: size * grid,
          height: size * grid,
          imageRendering: "pixelated",
        }}
      />
    </div>
  );
}

function PauseMenu({ engineRef }: { engineRef: RefObject<GameEngine | null> }) {
  const hud = useGameUI((s) => s.hud);
  const muted = useGameUI((s) => s.muted);
  const inv = engineRef.current?.inventory ?? [];
  return (
    <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-bg/70 px-4">
      <div className="w-full max-w-md rounded-[28px] border border-border bg-surface p-6">
        <div className="flex items-center gap-2 text-primary">
          <Pause className="size-4" />
          <h2 className="font-display text-lg tracking-wide">Paused</h2>
        </div>
        <p className="mt-2 text-sm text-muted">{hud.quest}</p>
        <p className="mt-4 text-xs uppercase tracking-[0.2em] text-subtle">Provisions</p>
        <ul className="mt-2 space-y-1 text-sm">
          {inv.length === 0 && <li className="text-muted">None yet.</li>}
          {inv.map((s) => (
            <li key={s.id} className="flex justify-between text-fg">
              <span>{ITEMS[s.id]?.name ?? s.id}</span>
              <span className="tabular-nums text-muted">×{s.count}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-subtle">Denarii: {hud.coins}</p>
        <div className="mt-6 flex flex-col gap-2">
          <Button variant="parchment" onClick={() => useGameUI.getState().setMode("explore")}>
            Resume
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              engineRef.current?.persist();
              sfx("ok");
            }}
          >
            Save voyage
          </Button>
          <Button variant="ghost" onClick={toggleMute}>
            {muted ? "Sound on" : "Sound off"}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              engineRef.current?.persist();
              useGameUI.getState().setMode("title");
            }}
          >
            Return to title
          </Button>
        </div>
      </div>
    </div>
  );
}

function EndingScreen() {
  return (
    <div className="pointer-events-auto flex h-full w-full flex-col items-center justify-center bg-bg/80 px-6 text-center">
      <p className="font-display text-3xl tracking-[0.14em] text-fg">The White Boat</p>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        The old tales of Provence still tell it: that a company came from Judea to the
        Camargue, and a cave in the hill kept their lamp.
      </p>
      <Button className="mt-8" variant="parchment" onClick={() => useGameUI.getState().setMode("title")}>
        Return to title
      </Button>
    </div>
  );
}

function TouchPad({ engineRef }: { engineRef: RefObject<GameEngine | null> }) {
  const origin = useRef<{ x: number; y: number; id: number } | null>(null);

  const onStick = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const r = el.getBoundingClientRect();
    origin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2, id: e.pointerId };
    move(e);
  };
  const move = (e: PointerEvent) => {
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
  const end = (e: PointerEvent) => {
    if (origin.current?.id !== e.pointerId) return;
    origin.current = null;
    engineRef.current?.input.setTouchMove(0, 0);
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:hidden">
      <div
        className="pointer-events-auto size-28 rounded-full border border-border bg-bg/50"
        onPointerDown={onStick}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      />
      <div className="pointer-events-auto flex flex-col gap-3">
        <button
          type="button"
          className="size-14 rounded-full border border-border bg-fg text-sm font-medium text-bg"
          onPointerDown={() => engineRef.current?.input.setTouchInteract(true)}
          onPointerUp={() => engineRef.current?.input.setTouchInteract(false)}
          onPointerCancel={() => engineRef.current?.input.setTouchInteract(false)}
        >
          Talk
        </button>
        <button
          type="button"
          className="size-11 self-end rounded-full border border-border bg-bg/70 text-fg"
          aria-label="Menu"
          onClick={() => {
            unlockAudio();
            useGameUI.getState().setMode("pause");
          }}
        >
          <BookOpen className="mx-auto size-4" />
        </button>
      </div>
    </div>
  );
}
