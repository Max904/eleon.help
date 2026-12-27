import { clamp } from "./clamp";
import { compare } from "./compare";
import { Type, types } from "./data-types";
import { ItemOf } from "./util";

const _ = 1;
const h = 1 / 2;

// Eleons type chart.
//
// Rows are the attacking type, columns are the defending type. Both follow
// the order of `types` in data-types.ts.
//
//   0 = no effect, h = not very effective (1/2), 1 = normal, 2 = super effective
//
//      air bas bug dar ear ele fai fir flo fro mar met mys psy sou tox wat
export const matchupChart: readonly (readonly number[])[] = [
  [_, _, _, _, h, h, _, 2, 2, h, 2, h, _, _, _, _, _], // air
  [_, _, _, _, _, _, _, _, _, _, _, h, _, _, 0, _, _], // basic
  [h, _, _, 2, _, _, _, h, 2, _, _, h, _, 2, _, h, _], // bug
  [_, _, h, h, _, _, 2, _, _, _, h, _, _, 2, 2, _, _], // dark
  [0, _, h, _, _, 2, _, 2, h, _, _, 2, _, _, _, 2, _], // earth
  [2, _, _, _, 0, h, _, _, _, _, _, 2, h, _, _, _, 2], // electric
  [2, _, _, 2, _, _, h, _, 0, _, _, _, _, h, 2, _, _], // fairy
  [_, _, 2, _, _, _, h, h, 2, 2, _, 2, h, _, _, _, h], // fire
  [h, _, h, _, 2, _, _, h, h, _, _, _, 2, _, _, _, 2], // flora
  [2, _, 2, _, 2, _, _, h, 2, h, _, h, _, _, _, _, h], // frost
  [h, 2, h, 2, _, _, h, _, _, 2, _, 2, _, h, 0, _, _], // martial
  [_, _, _, _, _, _, 2, h, _, 2, h, h, 2, _, _, _, h], // metal
  [_, _, _, _, _, _, 2, 2, h, _, h, h, 2, _, _, _, 2], // mystic
  [_, _, _, 0, _, _, _, _, _, _, 2, h, _, h, _, 2, _], // psychic
  [_, 0, _, h, _, _, 0, _, _, _, _, _, _, 2, 2, _, _], // soul
  [_, _, h, _, h, _, h, _, 2, _, 2, 0, 2, _, _, h, _], // toxic
  [_, _, _, _, 2, _, _, 2, h, _, _, _, h, _, _, _, h], // water
];

function getKey(offenseType: Type, defenseType: Type): string {
  return `${offenseType} > ${defenseType}`;
}

function createMatchupMap(): Map<string, number> {
  const map = new Map<string, number>();
  for (const [r, row] of matchupChart.entries()) {
    for (const [c, value] of row.entries()) {
      const offenseType = types[r];
      const defenseType = types[c];
      map.set(getKey(offenseType, defenseType), value);
    }
  }
  return map;
}

const matchupMap = createMatchupMap();

export function matchupForPair(offenseType: Type, defenseType: Type): number {
  const val = matchupMap.get(getKey(offenseType, defenseType));
  if (val === undefined) {
    // Unknown types (e.g. stale data from an older version of the app) are
    // treated as neutral rather than crashing the calculator.
    return 1;
  }
  return val;
}

export function matchupFor({
  defenseTypes,
  offenseType,
}: {
  defenseTypes: Type[];
  offenseType: Type | undefined;
}): number {
  let n = 1;
  for (const t of defenseTypes) {
    if (t === Type.none || !offenseType) {
      continue;
    }
    n *= matchupForPair(offenseType, t);
  }
  return n;
}

class Matchup {
  public types: Type[];
  public effectiveness: number;

  constructor(types: Type[], effectiveness: number) {
    this.types = types;
    this.effectiveness = snapEffectiveness(effectiveness);
  }
}

export class GroupedMatchups {
  public matchups: Matchup[];

  constructor(matchups: Matchup[]) {
    this.matchups = matchups;
  }

  toTestFormat(): Record<string, number> {
    return Object.fromEntries(
      this.matchups.map((m) => [m.types.join(" / "), m.effectiveness]),
    );
  }

  typesFor(effectiveness: number): Type[][] {
    const eff = snapEffectiveness(effectiveness);
    return this.matchups
      .filter((m) => m.effectiveness === eff)
      .map((m) => m.types);
  }

  groupByEffectiveness(): Matchup[][] {
    const map: Map<number, Matchup[]> = new Map();
    for (const matchup of this.matchups) {
      const list = map.get(matchup.effectiveness);
      if (list) {
        list.push(matchup);
      } else {
        map.set(matchup.effectiveness, [matchup]);
      }
    }
    const effectivenesses = Array.from(map.keys()).sort(compare).reverse();
    return effectivenesses.map((eff) => {
      const list = map.get(eff);
      if (list) {
        return list;
      }
      throw new Error(`groupByEffectiveness: ${eff}`);
    });
  }
}

function makeTypePairs(items: Type[]): [Type, Type][] {
  const ret: [Type, Type][] = [];
  const set = new Set<string>();
  const itemsOrNone = [...items, Type.none] as const;
  for (const a of items) {
    for (const b of itemsOrNone) {
      if (a === b) {
        continue;
      }
      const key1 = `${a} / ${b}`;
      const key2 = `${b} / ${a}`;
      if (set.has(key1) || set.has(key2)) {
        continue;
      }
      set.add(key1);
      ret.push([a, b]);
    }
  }
  return ret;
}

// Given the attacking type(s) selected by the user, groups every defending
// type (or dual type combination) by how effective those attacks are.
export function offensiveMatchups({
  offenseTypes,
  kind,
}: {
  offenseTypes: readonly Type[];
  kind: "single" | "combination";
}): GroupedMatchups {
  const typePairs =
    kind === "combination"
      ? makeTypePairs(types)
      : types.map((t): [Type, Type] => [t, Type.none]);

  const matchups = typePairs.map(([t1, t2]) => {
    const max =
      offenseTypes.length === 0
        ? 1
        : Math.max(
            ...offenseTypes.map((offense) =>
              matchupFor({ defenseTypes: [t1, t2], offenseType: offense }),
            ),
          );
    return new Matchup([t1, t2], max);
  });
  return new GroupedMatchups(matchups);
}

// Given the defending type(s) selected by the user, groups every attacking
// type by how effective it is against the defender.
export function defensiveMatchups({
  defenseTypes,
}: {
  defenseTypes: Type[];
}): GroupedMatchups {
  const matchups = types.map((t) => {
    const eff = matchupFor({ defenseTypes, offenseType: t });
    return new Matchup([t], eff);
  });
  return new GroupedMatchups(matchups);
}

export const matchupKeys = [
  "extremelyEffective",
  "superEffective",
  "effective",
  "notVeryEffective",
  "mostlyIneffective",
  "hasNoEffect",
] as const;

export type MatchupKey = ItemOf<typeof matchupKeys>;

export function effectivenessToMatchupKey(eff: number): MatchupKey {
  const snapped = snapEffectiveness(eff);
  if (snapped === 4) return "extremelyEffective";
  if (snapped === 2) return "superEffective";
  if (snapped === 1) return "effective";
  if (snapped === 1 / 2) return "notVeryEffective";
  if (snapped === 1 / 4) return "mostlyIneffective";
  if (snapped === 0) return "hasNoEffect";
  throw new Error("invalid effectiveness");
}

export function matchupKeyToEffectiveness(key: MatchupKey): number {
  if (key === "extremelyEffective") return 4;
  if (key === "superEffective") return 2;
  if (key === "effective") return 1;
  if (key === "notVeryEffective") return 1 / 2;
  if (key === "mostlyIneffective") return 1 / 4;
  if (key === "hasNoEffect") return 0;
  throw new Error("invalid effectiveness");
}

function snapEffectiveness(eff: number): number {
  if (eff <= 0) return eff;
  const nearestPower = 2 ** Math.round(Math.log2(eff));
  return clamp(nearestPower, 1 / 4, 4);
}
