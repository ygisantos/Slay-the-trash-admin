import { useTheme } from '@mui/material/styles';
import { useMemo, type CSSProperties } from 'react';

import type { ThemeMode } from '../theme';
import type { DungeonNumber } from '../types/models';

const FONT_FAMILY = 'Inter Variable, Inter, sans-serif';

const LIGHT_CHART = {
  palette: [
    '#1B3B2C',
    '#7E9F2C',
    '#BF8E35',
    '#C15A46',
    '#4A7893',
    '#7461A3',
    '#4B8978',
    '#A15B7B',
  ],
  actionColors: {
    Authentication: '#1B3B2C',
    Leaderboard: '#4A7893',
    DailyQuest: '#BF8E35',
    Game: '#C15A46',
    Collection: '#7461A3',
    Administration: '#A15B7B',
  } as Record<string, string>,
  dungeonColors: {
    1: '#1B3B2C',
    2: '#8BA933',
    3: '#C18E35',
    4: '#C15A46',
    5: '#4A7893',
  } as Record<DungeonNumber, string>,
  scanCategoryColors: {
    recycled: '#1B3B2C',
    nonBio: '#4A7893',
    bio: '#8BA933',
  },
  cardTypeColors: {
    paper: '#4A7893',
    plastic: '#1B3B2C',
    'food waste': '#8BA933',
    metal: '#6E7C82',
    'e-waste': '#7461A3',
    other: '#93A198',
  } as Record<string, string>,
  rarityColors: {
    0: '#A86445',
    1: '#7D8A92',
    2: '#C69530',
  } as Record<number, string>,
  axisTick: {
    fill: '#718078',
    fontSize: 11,
    fontFamily: FONT_FAMILY,
  },
  gridStroke: '#E7ECE5',
  tooltipStyle: {
    backgroundColor: '#10291F',
    border: '1px solid #10291F',
    borderRadius: 6,
    color: '#F5FAF2',
    boxShadow: '0 8px 20px rgba(16, 41, 31, 0.18)',
    padding: '8px 10px',
    fontSize: 11,
    fontFamily: FONT_FAMILY,
  } as CSSProperties,
  tooltipLabelStyle: {
    color: 'rgba(245, 250, 242, 0.7)',
    marginBottom: 3,
    fontWeight: 500,
  } as CSSProperties,
  tooltipItemStyle: {
    color: '#F5FAF2',
    fontWeight: 600,
  } as CSSProperties,
  surface: '#FFFFFF',
  trendLine: '#1B3B2C',
  hourly: '#1B3B2C',
  hourlyPeak: '#BF8E35',
  activeDotStroke: '#FFFFFF',
  cursor: '#C8D3C8',
  fallback: '#1B3B2C',
};

const DARK_CHART = {
  palette: [
    '#7BC79C',
    '#B9E64B',
    '#D9B25A',
    '#E17F69',
    '#75A9C7',
    '#A68FD9',
    '#6DB7A1',
    '#D28AA8',
  ],
  actionColors: {
    Authentication: '#7BC79C',
    Leaderboard: '#75A9C7',
    DailyQuest: '#D9B25A',
    Game: '#E17F69',
    Collection: '#A68FD9',
    Administration: '#D28AA8',
  } as Record<string, string>,
  dungeonColors: {
    1: '#7BC79C',
    2: '#B9E64B',
    3: '#D9B25A',
    4: '#E17F69',
    5: '#75A9C7',
  } as Record<DungeonNumber, string>,
  scanCategoryColors: {
    recycled: '#7BC79C',
    nonBio: '#75A9C7',
    bio: '#B9E64B',
  },
  cardTypeColors: {
    paper: '#75A9C7',
    plastic: '#7BC79C',
    'food waste': '#B9E64B',
    metal: '#9FB0B7',
    'e-waste': '#A68FD9',
    other: '#8FA39A',
  } as Record<string, string>,
  rarityColors: {
    0: '#D89772',
    1: '#ADBCC4',
    2: '#E0B25C',
  } as Record<number, string>,
  axisTick: {
    fill: '#93A89B',
    fontSize: 11,
    fontFamily: FONT_FAMILY,
  },
  gridStroke: '#1B3125',
  tooltipStyle: {
    backgroundColor: '#0A1711',
    border: '1px solid #244533',
    borderRadius: 6,
    color: '#F5FAF2',
    boxShadow: '0 8px 20px rgba(0, 0, 0, 0.35)',
    padding: '8px 10px',
    fontSize: 11,
    fontFamily: FONT_FAMILY,
  } as CSSProperties,
  tooltipLabelStyle: {
    color: 'rgba(245, 250, 242, 0.65)',
    marginBottom: 3,
    fontWeight: 500,
  } as CSSProperties,
  tooltipItemStyle: {
    color: '#F5FAF2',
    fontWeight: 600,
  } as CSSProperties,
  surface: '#10221A',
  trendLine: '#7BC79C',
  hourly: '#7BC79C',
  hourlyPeak: '#D9B25A',
  activeDotStroke: '#10221A',
  cursor: '#365644',
  fallback: '#7BC79C',
};

export interface ChartTheme {
  palette: string[];
  actionColor: (action: string) => string;
  dungeonColor: (dungeon: DungeonNumber) => string;
  cardTypeColor: (type: string) => string;
  colorFromPalette: (index: number) => string;
  rarityColor: (rarity: number) => string;
  scanCategoryColors: { recycled: string; nonBio: string; bio: string };
  axisTick: { fill: string; fontSize: number; fontFamily: string };
  gridStroke: string;
  tooltipStyle: CSSProperties;
  tooltipLabelStyle: CSSProperties;
  tooltipItemStyle: CSSProperties;
  surface: string;
  trendLine: string;
  hourly: string;
  hourlyPeak: string;
  activeDotStroke: string;
  cursor: string;
  fallback: string;
}

export function hashString(value: string): number {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }

  return Math.abs(hash);
}

function paletteColor(palette: string[], index: number): string {
  const safeIndex = ((index % palette.length) + palette.length) % palette.length;
  return palette[safeIndex];
}

export function getChartTheme(mode: ThemeMode): ChartTheme {
  const source = mode === 'dark' ? DARK_CHART : LIGHT_CHART;

  return {
    palette: source.palette,
    colorFromPalette: (index) => paletteColor(source.palette, index),
    actionColor: (action) =>
      source.actionColors[action] ??
      paletteColor(source.palette, hashString(action)),
    dungeonColor: (dungeon) =>
      source.dungeonColors[dungeon] ?? paletteColor(source.palette, dungeon - 1),
    cardTypeColor: (type) =>
      source.cardTypeColors[type] ?? source.cardTypeColors.other,
    rarityColor: (rarity) =>
      source.rarityColors[rarity] ?? source.rarityColors[1],
    scanCategoryColors: source.scanCategoryColors,
    axisTick: source.axisTick,
    gridStroke: source.gridStroke,
    tooltipStyle: source.tooltipStyle,
    tooltipLabelStyle: source.tooltipLabelStyle,
    tooltipItemStyle: source.tooltipItemStyle,
    surface: source.surface,
    trendLine: source.trendLine,
    hourly: source.hourly,
    hourlyPeak: source.hourlyPeak,
    activeDotStroke: source.activeDotStroke,
    cursor: source.cursor,
    fallback: source.fallback,
  };
}

export function useChartTheme(): ChartTheme {
  const theme = useTheme();

  return useMemo(
    () => getChartTheme(theme.palette.mode),
    [theme.palette.mode],
  );
}
