export interface Actions {
  moveX: number;
  moveY: number;
  interact: boolean;
  interactPressed: boolean;
  menu: boolean;
  menuPressed: boolean;
  cancel: boolean;
  cancelPressed: boolean;
}

const GAME_CODES = new Set([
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
  "KeyP",
]);

function radialDeadzone(x: number, y: number, dz = 0.18) {
  const m = Math.hypot(x, y);
  if (m < dz) return { x: 0, y: 0 };
  const scale = (m - dz) / (1 - dz) / m;
  return { x: x * scale, y: y * scale };
}

export function createInput(target: HTMLElement | Window = window) {
  const keys = new Set<string>();
  const injected = new Set<string>();
  let prevInteract = false;
  let prevMenu = false;
  let prevCancel = false;
  const pointers = new Map<number, { x: number; y: number; role: "stick" | "btn" | "none" }>();
  let touchX = 0;
  let touchY = 0;
  let touchInteract = false;
  let touchMenu = false;

  const onDown = (e: KeyboardEvent) => {
    if (GAME_CODES.has(e.code)) e.preventDefault();
    keys.add(e.code);
  };
  const onUp = (e: KeyboardEvent) => {
    keys.delete(e.code);
  };
  const clear = () => keys.clear();

  const el = target as Window;
  el.addEventListener("keydown", onDown);
  el.addEventListener("keyup", onUp);
  el.addEventListener("blur", clear);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clear();
  });

  function setTouchMove(x: number, y: number) {
    touchX = x;
    touchY = y;
  }
  function setTouchInteract(v: boolean) {
    touchInteract = v;
  }
  function setTouchMenu(v: boolean) {
    touchMenu = v;
  }

  function poll(): Actions {
    const held = new Set([...keys, ...injected]);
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

    const actions: Actions = {
      moveX: x,
      moveY: y,
      interact,
      interactPressed: interact && !prevInteract,
      menu,
      menuPressed: menu && !prevMenu,
      cancel,
      cancelPressed: cancel && !prevCancel,
    };
    prevInteract = interact;
    prevMenu = menu;
    prevCancel = cancel;
    return actions;
  }

  function setKeys(codes: string[]) {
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
    pointers,
  };
}

export type InputHandle = ReturnType<typeof createInput>;
