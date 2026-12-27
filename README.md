# Eleon.help

_Eleons Type Calculator_

An unofficial fan-made type effectiveness calculator for the Roblox game
[Eleons](https://www.roblox.com/), adapted from the open source
[PKMN.help](https://www.pkmn.help) project by Sage Fennel.

## Features

- Check attacking matchups for a single type or a combination of types
- Check defensive matchups for a solo Eleon or an entire team
- Permalinks for sharing calculators
- Translated into many languages (with English fallback)

The 17-type Eleons matchup chart is based on the community chart by Brumblin
(&copy; Brumblin).

## Development

```
$ npm install
$ npm start
```

Then open <http://localhost:1510>.

Useful commands:

- `npm run dev` &mdash; start the dev server
- `npm test` &mdash; typecheck, unit tests, formatting, and linting
- `npm run build` &mdash; run tests and build the production site
- `npm run fix:format` &mdash; auto-format source files

## Editing the type chart

The type list lives in `src/misc/data-types.ts` and the matchup matrix lives in
`src/misc/data-matchups.ts`. Both use the same chart order (Air, Basic, Bug,
Dark, Earth, Electric, Fairy, Fire, Flora, Frost, Martial, Metal, Mystic,
Psychic, Soul, Toxic, Water).

The chart is covered by row and column summary tests in
`src/misc/data-matchups.test.ts`. Run `npx vitest run` after editing it, and
`npx vitest run -u` to update the per-type snapshots.
