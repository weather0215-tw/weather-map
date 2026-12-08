# Map tile pipeline

Builds the self-hosted base and terrain tiles used by `@weather0215-tw/taiwan-map`.

- `base` vector tiles: Natural Earth 1:50m land + MOI county/town boundaries
- `terrain` raster tiles: MOI 20m DTM, encoded as Mapbox Terrain-RGB

Source-layer names are `land`, `county`, and `town`. The MapLibre style's vector
source id is `weathertas-map` (see `packages/taiwan-map/src/style.ts`).

## Commands

```bash
cd tiles

# 1. Download boundary data (county, town, Natural Earth)
pnpm fetch

# 2. Build base vector tiles -> tiles/.cache/tiles/base/
pnpm base

# 3. Download DTM (main island, Penghu, Kinmen; large files)
pnpm dtm

# 4. Build terrain tiles -> tiles/.cache/tiles/terrain/
pnpm terrain

# 5. Upload to R2
R2_ACCOUNT_ID=... R2_ACCESS_KEY_ID=... R2_SECRET_ACCESS_KEY=... \
  pnpm upload --kind base
R2_ACCOUNT_ID=... R2_ACCESS_KEY_ID=... R2_SECRET_ACCESS_KEY=... \
  pnpm upload --kind terrain
```

All raw data and generated tiles go to `tiles/.cache/`, which is gitignored.
The pipeline is pure Node and does not need Docker or GDAL.

## R2

Default bucket: `weather-map-tiles`.

Object keys:

- `base/{z}/{x}/{y}.pbf`
- `terrain/{z}/{x}/{y}.png`

The Worker reads from R2 and uses Cloudflare edge cache. Bind a custom domain to
the Worker; do not serve tiles directly from `r2.dev`, because that bypasses the
edge cache and counts every request as an R2 read.

## Map style

The style defaults to ExpTech tiles when no custom URL is provided. When
`tileUrl` is set, it uses the self-hosted tiles and `land` is capped at z5 so
MapLibre can overzoom the world land layer.

## Data licences

- Natural Earth: public domain
- 內政部國土測繪中心 county/town boundaries: 政府資料開放授權條款第 1 版
- 內政部地政司 20m DTM: 政府資料開放授權條款第 1 版
- ExpTech tiles, when used as the fallback: ExpTechTW

Keep the attribution in the app's licences page.
