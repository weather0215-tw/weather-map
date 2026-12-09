import type { StyleSpecification } from '@maplibre/maplibre-react-native';
import { DEFAULT_TAIWAN_MAP_THEME } from './theme';
import type { TaiwanMapTheme } from './types';

const LAND_SOURCE_MAX_ZOOM = 5;
const TERRAIN_BOUNDS: [number, number, number, number] = [118.0, 21.8, 122.1, 25.4];
const TERRAIN_MAX_ZOOM = 12;

export interface TaiwanMapStyleOptions {
  /** 自架圖磚 URL；不使用任何第三方預設圖磚。 */
  tileUrl: string;
  terrainUrl?: string;
  tileMaxZoom?: number;
  attribution?: string;
  theme?: Partial<TaiwanMapTheme>;
}

/**
 * 建立台灣地圖樣式。
 *
 * 只有呼叫端明確提供圖磚 URL 時才會建立 vector source；套件本身不再內建
 * ExpTechTW 或其他第三方圖磚，避免在未設定時偷偷載入別人的資料。
 */
export function createTaiwanMapStyle({
  tileUrl,
  terrainUrl,
  tileMaxZoom,
  attribution,
  theme: themeOverrides,
}: TaiwanMapStyleOptions): StyleSpecification {
  if (!tileUrl) {
    throw new Error('createTaiwanMapStyle 需要 tileUrl；套件不提供第三方預設圖磚。');
  }

  const theme = { ...DEFAULT_TAIWAN_MAP_THEME, ...themeOverrides };
  const baseMaxZoom = tileMaxZoom ?? 10;
  const sourceAttribution = attribution ?? 'Natural Earth · 內政部國土測繪中心';

  const sources: Record<string, unknown> = {
    'weathertas-map': {
      type: 'vector',
      tiles: [tileUrl],
      minzoom: 0,
      maxzoom: baseMaxZoom,
      attribution: sourceAttribution,
    },
    'weathertas-map-land': {
      type: 'vector',
      tiles: [tileUrl],
      minzoom: 0,
      maxzoom: LAND_SOURCE_MAX_ZOOM,
      attribution: sourceAttribution,
    },
    ...(terrainUrl
      ? {
          terrain: {
            type: 'raster-dem',
            tiles: [terrainUrl],
            encoding: 'mapbox',
            tileSize: 256,
            minzoom: 0,
            maxzoom: TERRAIN_MAX_ZOOM,
            bounds: TERRAIN_BOUNDS,
          },
        }
      : {}),
  };

  const layers: Record<string, unknown>[] = [
    { id: 'background', type: 'background', paint: { 'background-color': theme.sea } },
    {
      id: 'land',
      type: 'fill',
      source: 'weathertas-map-land',
      'source-layer': 'land',
      paint: { 'fill-color': theme.land },
    },
    {
      id: 'county-fill',
      type: 'fill',
      source: 'weathertas-map',
      'source-layer': 'county',
      paint: { 'fill-color': theme.land },
    },
    {
      id: 'town-fill',
      type: 'fill',
      source: 'weathertas-map',
      'source-layer': 'town',
      paint: { 'fill-color': theme.land },
    },
    ...(terrainUrl
      ? [
          {
            id: 'terrain-hillshade',
            type: 'hillshade',
            source: 'terrain',
            paint: {
              'hillshade-illumination-direction': 335,
              'hillshade-exaggeration': theme.hillshadeExaggeration,
            },
          },
        ]
      : []),
    {
      id: 'town-outline',
      type: 'line',
      source: 'weathertas-map',
      'source-layer': 'town',
      minzoom: 7.5,
      paint: {
        'line-color': theme.townOutline,
        'line-width': 0.65,
        'line-opacity': ['interpolate', ['linear'], ['zoom'], 7.5, 0, 8.25, 0.58],
      },
    },
    {
      id: 'county-outline',
      type: 'line',
      source: 'weathertas-map',
      'source-layer': 'county',
      paint: {
        'line-color': theme.countyOutline,
        'line-width': ['interpolate', ['linear'], ['zoom'], 4, 0.7, 11, 1.25],
        'line-opacity': 0.82,
      },
    },
  ];

  const style: Record<string, unknown> = {
    version: 8,
    sources,
    layers,
  };
  if (theme.glyphs) style.glyphs = theme.glyphs;
  return style as StyleSpecification;
}
