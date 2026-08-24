export interface GameImages {
  tiles: HTMLImageElement;
  sprites: Record<string, HTMLImageElement>;
  props: Record<string, HTMLImageElement>;
  bg: Record<string, HTMLImageElement>;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error(`Failed to load ${src}`));
    im.src = src;
  });
}

const SPRITE_KEYS = [
  "jesus",
  "mary",
  "roman",
  "disciple",
  "martha",
  "sailor",
  "gaul",
  "brigand",
  "storm",
] as const;

const PROP_KEYS = [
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
  "mat",
] as const;

const BG_KEYS = ["title", "battle-night", "battle-storm", "battle-marsh"] as const;

export async function loadGameImages(): Promise<GameImages> {
  const [tiles, ...rest] = await Promise.all([
    loadImage("/game/tiles/tileset.png"),
    ...SPRITE_KEYS.map((k) => loadImage(`/game/sprites/${k}.png`)),
    ...PROP_KEYS.map((k) => loadImage(`/game/props/${k}.png`)),
    ...BG_KEYS.map((k) => loadImage(`/game/bg/${k}.jpg`)),
  ]);
  const sprites: Record<string, HTMLImageElement> = {};
  const props: Record<string, HTMLImageElement> = {};
  const bg: Record<string, HTMLImageElement> = {};
  let i = 0;
  for (const k of SPRITE_KEYS) sprites[k] = rest[i++];
  for (const k of PROP_KEYS) props[k] = rest[i++];
  for (const k of BG_KEYS) bg[k] = rest[i++];
  return { tiles, sprites, props, bg };
}
