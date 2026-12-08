# Provenance

This repository starts with map code imported from the legacy weather app
repository.

- Source repository: `https://github.com/bernie23361/weatehr-app`
- Source commit: `10884dddf4cbbeae0d72e0fe60719887fb43a3e0`
- Import date: 2026-12-08

## Imported files

| New path | Legacy path |
|---|---|
| `packages/taiwan-map/src/TaiwanMap.tsx` | `components/taiwan-map.tsx` |
| `packages/taiwan-map/src/data/taiwan-islands.ts` | `data/taiwan-islands.ts` |
| `packages/taiwan-map/src/projection.ts` | `data/taiwan-map-projection.ts` |
| `tiles/*.mjs` | `scripts/map-tiles/*.mjs` |
| `tiles/lib/*.mjs` | `scripts/map-tiles/lib/*.mjs` |
| `worker/map-tiles-worker.mjs` | `cloudflare-worker/map-tiles-worker.mjs` |
| `worker/wrangler.map.jsonc` | `wrangler.map.jsonc` |

## Refactoring after import

- The map component is now a package with theme, tile URL, terrain URL, and
  fallback props.
- Hard-coded colors moved to `DEFAULT_TAIWAN_MAP_THEME`.
- `process.env.EXPO_PUBLIC_MAP_*` reads were removed from the package; the app
  passes the URLs explicitly.
- The tile pipeline directory moved from `scripts/map-tiles` to `tiles`, and
  `tiles/config.mjs` root resolution was adjusted for the new layout.
