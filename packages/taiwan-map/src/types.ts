import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export type MapBounds = [number, number, number, number];

export interface MapPadding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface MapViewport {
  zoom: number;
  bounds: MapBounds;
}

export interface TaiwanMapTheme {
  sea: string;
  land: string;
  countyOutline: string;
  townOutline: string;
  glyphs: string;
  hillshadeExaggeration: number;
}

export interface TaiwanMapProps {
  children?: ReactNode;
  initialBounds?: MapBounds;
  initialPadding?: MapPadding;
  onRegionDidChange?: (viewport: MapViewport) => void;
  tileUrl?: string;
  terrainUrl?: string;
  tileMaxZoom?: number;
  attribution?: string;
  theme?: Partial<TaiwanMapTheme>;
  fallback?: ReactNode;
  style?: StyleProp<ViewStyle>;
  showCompass?: boolean;
  showScaleBar?: boolean;
  showLogo?: boolean;
}
