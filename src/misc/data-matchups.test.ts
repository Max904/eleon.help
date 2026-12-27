import { describe, expect, test } from "vitest";
import * as Matchups from "./data-matchups";
import * as Types from "./data-types";

// For each type, [immune (0), resisted (1/2), weak (2)] when it is the
// attacking type (row summaries from the Eleons chart).
const expectedRowSummaries: Record<string, [number, number, number]> = {
  air: [0, 4, 3],
  basic: [1, 1, 0],
  bug: [0, 4, 3],
  dark: [0, 3, 3],
  earth: [1, 2, 4],
  electric: [1, 2, 3],
  fairy: [1, 2, 3],
  fire: [0, 4, 4],
  flora: [0, 4, 3],
  frost: [0, 4, 4],
  martial: [1, 4, 4],
  metal: [0, 4, 3],
  mystic: [0, 3, 4],
  psychic: [1, 2, 2],
  soul: [2, 1, 2],
  toxic: [1, 4, 3],
  water: [0, 3, 2],
};

// For each type, [immune (0), resisted (1/2), weak (2)] when it is the
// defending type (column summaries from the Eleons chart).
const expectedColumnSummaries: Record<string, [number, number, number]> = {
  air: [1, 3, 3],
  basic: [1, 0, 1],
  bug: [0, 5, 2],
  dark: [1, 2, 3],
  earth: [1, 2, 3],
  electric: [0, 2, 1],
  fairy: [1, 4, 3],
  fire: [0, 5, 4],
  flora: [1, 4, 5],
  frost: [0, 2, 3],
  martial: [0, 3, 3],
  metal: [1, 7, 4],
  mystic: [0, 3, 4],
  psychic: [0, 3, 3],
  soul: [2, 0, 3],
  toxic: [0, 2, 2],
  water: [0, 4, 3],
};

function summarize(values: number[]): [number, number, number] {
  return [
    values.filter((v) => v === 0).length,
    values.filter((v) => v === 1 / 2).length,
    values.filter((v) => v === 2).length,
  ];
}

describe("Eleons type chart", () => {
  test("has 17 types in chart order", () => {
    expect(Types.types).toEqual([
      "air",
      "basic",
      "bug",
      "dark",
      "earth",
      "electric",
      "fairy",
      "fire",
      "flora",
      "frost",
      "martial",
      "metal",
      "mystic",
      "psychic",
      "soul",
      "toxic",
      "water",
    ]);
  });

  test("matrix is square and only uses valid multipliers", () => {
    expect(Matchups.matchupChart).toHaveLength(Types.types.length);
    for (const row of Matchups.matchupChart) {
      expect(row).toHaveLength(Types.types.length);
      for (const value of row) {
        expect([0, 1 / 2, 1, 2]).toContain(value);
      }
    }
  });

  for (const type of Types.types) {
    test(`row summary for attacking ${type}`, () => {
      const row = Types.types.map((defense) =>
        Matchups.matchupForPair(type, defense),
      );
      expect(summarize(row)).toEqual(expectedRowSummaries[type]);
    });

    test(`column summary for defending ${type}`, () => {
      const column = Types.types.map((offense) =>
        Matchups.matchupForPair(offense, type),
      );
      expect(summarize(column)).toEqual(expectedColumnSummaries[type]);
    });
  }

  test("spot checks", () => {
    expect(Matchups.matchupForPair("earth", "air")).toBe(0);
    expect(Matchups.matchupForPair("basic", "soul")).toBe(0);
    expect(Matchups.matchupForPair("soul", "basic")).toBe(0);
    expect(Matchups.matchupForPair("soul", "fairy")).toBe(0);
    expect(Matchups.matchupForPair("martial", "soul")).toBe(0);
    expect(Matchups.matchupForPair("toxic", "metal")).toBe(0);
    expect(Matchups.matchupForPair("fire", "flora")).toBe(2);
    expect(Matchups.matchupForPair("water", "fire")).toBe(2);
    expect(Matchups.matchupForPair("air", "electric")).toBe(1 / 2);
  });
});

describe("matchup calculations", () => {
  test("dual defending types multiply", () => {
    expect(
      Matchups.matchupFor({
        defenseTypes: ["flora", "frost"],
        offenseType: "fire",
      }),
    ).toBe(4);
    expect(
      Matchups.matchupFor({
        defenseTypes: ["air", "basic"],
        offenseType: "earth",
      }),
    ).toBe(0);
    expect(
      Matchups.matchupFor({
        defenseTypes: ["dark", "metal"],
        offenseType: "soul",
      }),
    ).toBe(1 / 2);
  });

  test("defensiveMatchups groups every attacking type", () => {
    const result = Matchups.defensiveMatchups({
      defenseTypes: ["basic"],
    });
    expect(result.toTestFormat()).toMatchInlineSnapshot(`
      {
        "air": 1,
        "basic": 1,
        "bug": 1,
        "dark": 1,
        "earth": 1,
        "electric": 1,
        "fairy": 1,
        "fire": 1,
        "flora": 1,
        "frost": 1,
        "martial": 2,
        "metal": 1,
        "mystic": 1,
        "psychic": 1,
        "soul": 0,
        "toxic": 1,
        "water": 1,
      }
    `);
  });

  test("offensiveMatchups handles no selected types as neutral", () => {
    const result = Matchups.offensiveMatchups({
      offenseTypes: [],
      kind: "single",
    });
    expect(result.matchups).toHaveLength(Types.types.length);
    for (const m of result.matchups) {
      expect(m.effectiveness).toBe(1);
    }
  });
});

for (const type of Types.types) {
  describe(type, () => {
    test("offensiveMatchups", () => {
      const result = Matchups.offensiveMatchups({
        offenseTypes: [type],
        kind: "combination",
      });
      expect(result.toTestFormat()).toMatchSnapshot();
    });
  });
}
