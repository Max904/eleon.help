import { closest } from "fastest-levenshtein";
import removeAccents from "remove-accents";
import { ValueOf } from "./util";

export type Type = ValueOf<typeof Type>;
export const Type = {
  air: "air",
  basic: "basic",
  bug: "bug",
  dark: "dark",
  earth: "earth",
  electric: "electric",
  fairy: "fairy",
  fire: "fire",
  flora: "flora",
  frost: "frost",
  martial: "martial",
  metal: "metal",
  mystic: "mystic",
  psychic: "psychic",
  soul: "soul",
  toxic: "toxic",
  water: "water",
  none: "none",
} as const;

const typeSet = new Set<string>(Object.values(Type));

function isType(str: string): str is Type {
  return typeSet.has(str);
}

function normalizeTypeString(str: string): string {
  return removeAccents(str.toLocaleLowerCase()).replace(/\s+/, "");
}

export function normalizeTypes(types: Type[]): Type[] {
  return removeNones(
    Array.from(new Set(types)).filter((t) => isType(t) && t !== Type.none),
  );
}

export function typesFromString(str: string): Type[] {
  return normalizeTypes(str.split(/\s+/).filter(isType));
}

export function splitTokens(input: string): string[] {
  return input
    .trim()
    .split(/\s+/)
    .filter((x) => x !== "");
}

export function typesFromUserInput({
  types,
  t,
  strict = false,
}: {
  types: string;
  t: (key: string) => string;
  strict?: boolean;
}): Type[] {
  const map = Object.fromEntries(
    typesOrNone.map((type) => {
      const translatedType = t(`types.${type}`);
      const normalizedType = normalizeTypeString(translatedType);
      return [type, normalizedType];
    }),
  );
  const lookup = strict ? reverseLookup : reverseClosestLookup;
  return types
    .split(/\s+/)
    .filter((s) => s)
    .map(normalizeTypeString)
    .map((type) => lookup(type, map) as Type)
    .filter((s) => s);
}

// Order matches the Eleons type chart (and the columns of the matchup matrix).
export const types: Type[] = [
  Type.air,
  Type.basic,
  Type.bug,
  Type.dark,
  Type.earth,
  Type.electric,
  Type.fairy,
  Type.fire,
  Type.flora,
  Type.frost,
  Type.martial,
  Type.metal,
  Type.mystic,
  Type.psychic,
  Type.soul,
  Type.toxic,
  Type.water,
];

export const typesWithoutNone = [...types];

export const typesOrNone = [...types, Type.none];

// An Eleon can have at most two types. Also caps how many move types can be
// selected at once in the offense calculator.
export const MAX_TYPES = 2;

// find closest(key, Object.values(obj)))
// return key of first value that matches

export function reverseClosestLookup<K extends string, V extends string>(
  value: V,
  obj: Record<K, V>,
): K {
  const val = closest(value, Object.values(obj));
  const [key] = Object.entries<V>(obj).find(([, v]) => v === val) || [""];
  return key as K;
}

export function reverseLookup<K extends string, V extends string>(
  value: V,
  obj: Record<K, V>,
): K {
  const [key] = Object.entries<V>(obj).find(([, v]) => v === value) || [""];
  return key as K;
}

function removeNones(types: (Type | undefined | null)[]): Type[] {
  return types.filter((t): t is Type => Boolean(t && t !== Type.none));
}
