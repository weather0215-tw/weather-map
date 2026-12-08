# Map tile worker

Serves `base/{z}/{x}/{y}.pbf` and `terrain/{z}/{x}/{y}.png` from the
`weather-map-tiles` R2 bucket, with Cloudflare edge caching.

```bash
pnpm deploy:worker
```

Worker name: `weather-map-tiles-worker`.

The public tile URL stays the same during migration:

```text
https://weather-map-tiles-worker.weather0215.workers.dev/base/{z}/{x}/{y}.pbf
```

After regenerating tiles, bump the `?v=` query string in the app environment so
clients and the edge cache fetch the new objects.
