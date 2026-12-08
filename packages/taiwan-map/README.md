# @weather0215-tw/taiwan-map

A reusable React Native map for Taiwan. It wraps MapLibre with a Taiwan-focused
style and falls back to an SVG island outline when the native MapLibre module is
not available (for example, Expo Go).

## Install

```bash
pnpm add @weather0215-tw/taiwan-map @maplibre/maplibre-react-native
```

Peer dependencies:

- `react`
- `react-native`
- `react-native-svg`
- `@maplibre/maplibre-react-native`

The app needs a development client or an EAS build for the real map. Expo Go
renders the SVG fallback.

## Usage

```tsx
import { TaiwanMap } from '@weather0215-tw/taiwan-map';

export function ObservationMap() {
  return (
    <TaiwanMap
      tileUrl={process.env.EXPO_PUBLIC_MAP_TILE_URL}
      terrainUrl={process.env.EXPO_PUBLIC_MAP_TERRAIN_URL}
      onRegionDidChange={(viewport) => console.log(viewport.zoom)}
    >
      {/* MapLibre layers from the app */}
    </TaiwanMap>
  );
}
```

## Theme

Pass any subset of `TaiwanMapTheme` to match the app's design tokens:

```tsx
<TaiwanMap
  theme={{
    sea: '#0B132B',
    land: '#1C2541',
    countyOutline: '#5BC0BE',
    townOutline: '#3A506B',
  }}
/>
```

## Expo app config

```json
{
  "plugins": [
    [
      "expo-build-properties",
      {
        "android": { "minSdkVersion": 30 },
        "ios": { "deploymentTarget": "16.4" }
      }
    ],
    "@maplibre/maplibre-react-native"
  ]
}
```

## Build

```bash
pnpm --filter @weather0215-tw/taiwan-map build
pnpm --filter @weather0215-tw/taiwan-map typecheck
```

The package is published to GitHub Packages under the `@weather0215-tw` scope.
