import { useMemo } from 'react';
import { NativeModules, TurboModuleRegistry, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { MAIN_GROUP_BBOX, taiwanIslands } from './data/taiwan-islands';
import { createTaiwanMapStyle } from './style';
import { DEFAULT_TAIWAN_MAP_THEME } from './theme';
import type { MapBounds, MapPadding, TaiwanMapProps, TaiwanMapTheme } from './types';

type MapLibreModule = typeof import('@maplibre/maplibre-react-native');

const TAIWAN_BOUNDS: MapBounds = [118.15, 21.87, 122.05, 25.32];
const DEFAULT_PADDING: MapPadding = { top: 24, right: 20, bottom: 24, left: 20 };

let mapLibreModule: MapLibreModule | null | undefined;

/**
 * React Native 0.76+ runs the new architecture by default, where native modules
 * are registered as TurboModules. `NativeModules` still covers legacy access,
 * but checking TurboModuleRegistry as well keeps Expo dev clients and release
 * builds from falling back to the SVG map even though MapLibre is installed.
 */
function hasMapLibreNativeModule(): boolean {
  if (NativeModules.MLRNCameraModule) return true;
  try {
    return Boolean(TurboModuleRegistry.get('MLRNCameraModule'));
  } catch {
    return false;
  }
}

export function getMapLibreModule(): MapLibreModule | null {
  if (!hasMapLibreNativeModule()) return null;
  if (mapLibreModule !== undefined) return mapLibreModule;

  try {
    // MapLibre is not bundled into Expo Go. Requiring it only after checking the
    // native module keeps Expo Go previews from crashing at startup.
    mapLibreModule = require('@maplibre/maplibre-react-native') as MapLibreModule;
  } catch {
    mapLibreModule = null;
  }

  return mapLibreModule;
}

export function TaiwanMap({
  children,
  initialBounds = TAIWAN_BOUNDS,
  initialPadding = DEFAULT_PADDING,
  onRegionDidChange,
  tileUrl,
  terrainUrl,
  tileMaxZoom,
  attribution,
  theme,
  fallback,
  style,
  showCompass = false,
  showScaleBar = false,
  showLogo = false,
}: TaiwanMapProps) {
  const mapLibre = getMapLibreModule();
  // 沒有圖磚 URL 時不建立任何 source：套件不提供第三方預設圖磚。
  const hasTiles = Boolean(tileUrl);
  const mapStyle = useMemo(
    () =>
      tileUrl
        ? createTaiwanMapStyle({ tileUrl, terrainUrl, tileMaxZoom, attribution, theme })
        : null,
    [tileUrl, terrainUrl, tileMaxZoom, attribution, theme],
  );

  if (!mapLibre || !hasTiles || !mapStyle) {
    return <>{fallback ?? <TaiwanMapFallback theme={theme} />}</>;
  }

  const { Camera, Map } = mapLibre;

  return (
    <Map
      style={[{ flex: 1 }, style]}
      mapStyle={mapStyle}
      preferredFramesPerSecond={60}
      androidView="surface"
      touchRotate={false}
      touchPitch={false}
      compass={showCompass}
      scaleBar={showScaleBar}
      logo={showLogo}
      // Credits live on the app's licences page instead of under the tab bar.
      attribution={false}
      onRegionDidChange={(event) => onRegionDidChange?.({
        zoom: event.nativeEvent.zoom,
        bounds: event.nativeEvent.bounds,
      })}
    >
      <Camera
        minZoom={4}
        maxZoom={16}
        maxBounds={[110, 10, 132, 35]}
        initialViewState={{
          bounds: initialBounds,
          padding: initialPadding,
        }}
      />
      {children}
    </Map>
  );
}

function TaiwanMapFallback({ theme: themeOverrides }: { theme?: Partial<TaiwanMapTheme> }) {
  const theme = { ...DEFAULT_TAIWAN_MAP_THEME, ...themeOverrides };
  const { minX, minY, maxX, maxY } = MAIN_GROUP_BBOX;
  const width = maxX - minX;
  const height = maxY - minY;

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.sea }}>
      <Svg width="88%" height="78%" viewBox={`${minX - 18} ${minY - 18} ${width + 36} ${height + 36}`}>
        {taiwanIslands.map((island) => (
          <Path
            key={island.id}
            d={island.d}
            fill={theme.land}
            stroke={theme.countyOutline}
            strokeWidth={island.id === 'taiwan' ? 3 : 1.4}
            strokeLinejoin="round"
          />
        ))}
      </Svg>
    </View>
  );
}
