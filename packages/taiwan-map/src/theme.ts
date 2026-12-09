import type { TaiwanMapTheme } from './types';

export const DEFAULT_TAIWAN_MAP_THEME: TaiwanMapTheme = {
  sea: '#E8F0F8',
  land: '#DCE6EF',
  countyOutline: '#607C95',
  townOutline: '#8AA0B3',
  // 地圖目前沒有 symbol layer，不需要 glyph 伺服器；若之後加標籤，由 App 傳入。
  glyphs: '',
  hillshadeExaggeration: 0.3,
};
