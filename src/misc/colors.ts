import { colord, extend } from "colord";
import a11yPlugin from "colord/plugins/a11y";
import lchPlugin from "colord/plugins/lch";

extend([a11yPlugin, lchPlugin]);

// Colors sampled from the Eleons type chart headers.
const typeColors = {
  air: "#78d0b8",
  basic: "#a8a8a8",
  bug: "#98c848",
  dark: "#504058",
  earth: "#a07060",
  electric: "#f8c818",
  fairy: "#f0a898",
  fire: "#f86800",
  flora: "#38c060",
  frost: "#90c0c0",
  martial: "#c84848",
  metal: "#606898",
  mystic: "#088880",
  psychic: "#f848a0",
  soul: "#6848a8",
  toxic: "#905080",
  water: "#7088f8",
  none: "#808080",
} as const;

export function typeColorAlpha(
  key: keyof typeof typeColors,
  alpha: number,
): string {
  const aa = Math.floor((alpha / 100) * 0xff)
    .toString(16)
    .padStart(2, "0");
  return typeColors[key] + aa;
}

export function typeColor(key: keyof typeof typeColors): string {
  return typeColors[key];
}

export function typeColorBG(key: keyof typeof typeColors): string {
  return darken({
    bg: typeColors[key],
    fg: "#fff",
    contrast: 5.5,
    min: 10,
  });
}

export function typeColorBorder(key: keyof typeof typeColors): string {
  return darken({
    bg: typeColors[key],
    fg: "#fff",
    contrast: 4.5,
    min: 15,
  });
}

function darken({
  bg,
  fg,
  min,
  contrast,
}: {
  bg: string;
  fg: string;
  min: number;
  contrast: number;
}): string {
  const key = [bg, fg, min, contrast].join(" ");
  let val = cache.get(key);
  if (val) {
    return val;
  }
  const lch = colord(bg).toLch();
  const { l } = lch;
  while (colord(lch).contrast(fg) < contrast) {
    lch.l--;
  }
  if (Math.abs(lch.l - l) < min) {
    lch.l = l - min;
  }
  val = colord(lch).toHex();
  cache.set(key, val);
  return val;
}

const cache = new Map<string, string>();
