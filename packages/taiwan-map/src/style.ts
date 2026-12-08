import type { StyleSpecification } from '@maplibre/maplibre-react-native';
import { DEFAULT_TAIWAN_MAP_THEME } from './theme';
import type { TaiwanMapTheme } from './types';

export const DEFAULT_TILE_URL =
  'https://static.lb.exptech.dev/api/v1/map/tiles/{z}/{x}/{y}.pbf';

const LAND_SOURCE_MAX_ZOOM = 5;
const TERRAIN_BOUNDS: [number, number, number, number] = [118.0, 21.8, 122.1, 25.4];
const TERRAIN_MAX_ZOOM = 12;

export interface TaiwanMapStyleOptions {
  tileUrl?: string;
  terrainUrl?: string;
  tileMaxZoom?: number;
  attribution?: string;
  theme?: Partial<TaiwanMapTheme>;
}

export function createTaiwanMapStyle({
  tileUrl,
  terrainUrl,
  tileMaxZoom,
  attribution,
  theme: themeOverrides,
}: TaiwanMapStyleOptions = {}): StyleSpecification {
  const theme = { ...DEFAULT_TAIWAN_MAP_THEME, ...themeOverrides };
  const isCustom = Boolean(tileUrl && tileUrl !== DEFAULT_TILE_URL);
  const baseTileUrl = tileUrl || DEFAULT_TILE_URL;
  const baseMaxZoom = tileMaxZoom ?? (isCustom ? 10 : 12);
  const sourceAttribution =
    attribution ?? (isCustom ? 'Natural Earth · 內政部國土測繪中心' : 'ExpTechTW');
  const landSourceId = isCustom ? 'weathertas-map-land' : 'weathertas-map';

  const sources: Record<string, unknown> = {
    'weathertas-map': {
      type: 'vector',
      tiles: [baseTileUrl],
      minzoom: 0,
      maxzoom: baseMaxZoom,
      attribution: sourceAttribution,
    },
    ...(isCustom
      ? {
          'weathertas-map-land': {
            type: 'vector',
            tiles: [baseTileUrl],
            minzoom: 0,
            maxzoom: LAND_SOURCE_MAX_ZOOM,
            attribution: sourceAttribution,
          },
        }
      : {}),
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
      source: landSourceId,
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

  return {
    version: 8,
    glyphs: theme.glyphs,
    sources,
    layers,
  } as StyleSpecification;
}
