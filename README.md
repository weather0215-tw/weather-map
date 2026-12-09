# weather-map

Taiwan map package, tile pipeline, and tile worker for the Weather app.

```text
packages/taiwan-map   @weather0215-tw/taiwan-map (MapLibre + SVG fallback)
tiles                 Natural Earth + MOI boundaries + DTM pipeline
worker                R2 tile worker
```

## Package

```bash
pnpm install
pnpm build
pnpm typecheck
```

The package is published to GitHub Packages:

```bash
# NODE_AUTH_TOKEN must have packages:write
pnpm publish:package
```

Version tags use `v*`, for example `v0.1.0`. The package version in
`packages/taiwan-map/package.json` must match the tag.

## App integration

```bash
pnpm add @weather0215-tw/taiwan-map @maplibre/maplibre-react-native
```

The app needs a development client or EAS Build for the real MapLibre view.
Expo Go renders the SVG fallback.

Add these plugins to the app's `app.json`:

```json
[
  ["expo-build-properties", {
    "android": { "minSdkVersion": 30 },
    "ios": { "deploymentTarget": "16.4" }
  }],
  "@maplibre/maplibre-react-native"
]
```

Pass the tile URLs from the app:

```tsx
<TaiwanMap
  tileUrl={process.env.EXPO_PUBLIC_MAP_TILE_URL}
  terrainUrl={process.env.EXPO_PUBLIC_MAP_TERRAIN_URL}
/>
```

If `tileUrl` is omitted, the map renders the SVG fallback and makes no tile
requests. The package never falls back to third-party tiles. When `tileUrl` is
set, the package uses the self-hosted tiles and caps the world land layer at z5.

## Tile worker

```bash
pnpm deploy:worker
```

The Worker name is `weather-map-tiles-worker` and the R2 bucket is
`weather-map-tiles`. The tile URL does not change when deploying from this repo.

After regenerating tiles, bump the `?v=` query string in the app environment.

## Tile pipeline

See [`tiles/README.md`](tiles/README.md). The generated `.cache/` is gitignored;
do not commit raw government data or generated tiles.

## Repository split

- `weather-app`: Expo app, design system, screens
- `weather-map`: this repository
- `weather-api`: Cloudflare Workers and ingestion

The map package is presentational. It does not call the weather API. The app
passes stations, layers, and theme through props.

## Licences

See [`docs/ATTRIBUTION.md`](docs/ATTRIBUTION.md). The app's licences page must
keep the map data credits visible.

## Provenance

The initial map component and tile pipeline came from the legacy repository at
commit `10884dd`. See [`PROVENANCE.md`](PROVENANCE.md).
