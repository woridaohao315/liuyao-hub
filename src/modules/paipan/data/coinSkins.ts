import type { CoinSkinId } from '../types/case.js';

export interface CoinPatina {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  color: string;
  opacity: number;
  rot?: number;
}

export interface CoinSkin {
  id: CoinSkinId;
  name: string;
  shortName: string;
  material: string;
  era: string;
  desc: string;
  chars: [string, string, string, string] | null; // [上, 下, 右, 左]
  fontWeight: number;
  letterStyle: 'kai' | 'song' | 'bold' | 'none';
  rimStops: [string, string, string, string];
  fieldStops: [string, string, string];
  innerRimStops: [string, string, string];
  textColor: string;
  textHighlight: string;
  textShadow: string;
  strokeLight: string;
  strokeDark: string;
  patinaColors: CoinPatina[];
  backMotif: 'manchu' | 'crescent' | 'huiwen' | 'iron-minimal';
}

export const COIN_SKINS: CoinSkin[] = [
  {
    id: 'qianlong',
    name: '乾隆通宝',
    shortName: '乾隆',
    material: '黄铜',
    era: '清 · 宝泉',
    desc: '经典金黄铜质，温润包浆，字口峻拔',
    chars: ['乾', '隆', '通', '宝'],
    fontWeight: 700,
    letterStyle: 'song',
    rimStops: ['#f6dc8d', '#d6a646', '#9e6f23', '#6b4713'],
    fieldStops: ['#d1a143', '#ab7b29', '#775117'],
    innerRimStops: ['#e8c369', '#b6832c', '#694513'],
    textColor: '#f8e3a2',
    textHighlight: 'rgba(255,248,214,0.72)',
    textShadow: 'rgba(62,38,8,0.85)',
    strokeLight: 'rgba(255,244,196,0.58)',
    strokeDark: 'rgba(54,34,7,0.68)',
    patinaColors: [
      { cx: 34, cy: 26, rx: 14, ry: 9, color: '#5c4116', opacity: 0.28, rot: -22 },
      { cx: 88, cy: 84, rx: 17, ry: 10, color: '#4d3612', opacity: 0.3, rot: 28 },
      { cx: 24, cy: 78, rx: 10, ry: 7, color: '#6b7042', opacity: 0.2, rot: -40 },
      { cx: 92, cy: 36, rx: 9, ry: 6, color: '#fff2be', opacity: 0.22, rot: 35 },
      { cx: 62, cy: 19, rx: 11, ry: 5, color: '#8f5f1e', opacity: 0.22, rot: 8 },
    ],
    backMotif: 'manchu',
  },
  {
    id: 'kaiyuan',
    name: '开元通宝',
    shortName: '开元',
    material: '青铜',
    era: '唐 · 贞观',
    desc: '古拙青铜底色，孔雀石绿锈斑，背含仰月',
    chars: ['开', '元', '通', '宝'],
    fontWeight: 600,
    letterStyle: 'kai',
    rimStops: ['#b6c4a8', '#7d937e', '#4c6153', '#2e3d33'],
    fieldStops: ['#6d8472', '#476154', '#2d4037'],
    innerRimStops: ['#9fb59e', '#587061', '#273830'],
    textColor: '#d9e3cf',
    textHighlight: 'rgba(226,242,224,0.52)',
    textShadow: 'rgba(18,34,26,0.9)',
    strokeLight: 'rgba(218,236,214,0.45)',
    strokeDark: 'rgba(20,34,27,0.72)',
    patinaColors: [
      { cx: 30, cy: 32, rx: 16, ry: 11, color: '#4c947b', opacity: 0.36, rot: -18 },
      { cx: 88, cy: 76, rx: 18, ry: 12, color: '#3b7d68', opacity: 0.38, rot: 25 },
      { cx: 74, cy: 20, rx: 12, ry: 8, color: '#7ea892', opacity: 0.32, rot: -32 },
      { cx: 26, cy: 84, rx: 13, ry: 9, color: '#8f6b47', opacity: 0.24, rot: 40 },
      { cx: 95, cy: 52, rx: 8, ry: 11, color: '#5fa88d', opacity: 0.3, rot: 12 },
    ],
    backMotif: 'crescent',
  },
  {
    id: 'kangxi',
    name: '康熙通宝',
    shortName: '康熙',
    material: '红铜',
    era: '清 · 宝源',
    desc: '沉稳枣红熟铜，皮壳古雅，微透赤金光泽',
    chars: ['康', '熙', '通', '宝'],
    fontWeight: 700,
    letterStyle: 'bold',
    rimStops: ['#e0a184', '#b86246', '#7d3423', '#4d1d13'],
    fieldStops: ['#a9533a', '#7c3424', '#4e1f16'],
    innerRimStops: ['#cf886c', '#8b3e2b', '#491c13'],
    textColor: '#f2cbb5',
    textHighlight: 'rgba(255,222,202,0.58)',
    textShadow: 'rgba(54,15,9,0.9)',
    strokeLight: 'rgba(247,204,178,0.48)',
    strokeDark: 'rgba(46,13,8,0.75)',
    patinaColors: [
      { cx: 29, cy: 29, rx: 15, ry: 10, color: '#4f1e14', opacity: 0.34, rot: -20 },
      { cx: 91, cy: 78, rx: 16, ry: 11, color: '#3b150e', opacity: 0.32, rot: 18 },
      { cx: 80, cy: 25, rx: 10, ry: 7, color: '#e6a887', opacity: 0.22, rot: -35 },
      { cx: 28, cy: 82, rx: 12, ry: 8, color: '#9c4e2e', opacity: 0.28, rot: 30 },
      { cx: 56, cy: 99, rx: 13, ry: 6, color: '#5c2618', opacity: 0.26, rot: -6 },
    ],
    backMotif: 'huiwen',
  },
  {
    id: 'xuantie',
    name: '素面玄铁',
    shortName: '玄铁',
    material: '玄铁',
    era: '古法 · 素铸',
    desc: '乌黑哑光锻铁，无字双弦纹，冷峻内敛',
    chars: null,
    fontWeight: 400,
    letterStyle: 'none',
    rimStops: ['#8a9096', '#50555c', '#2a2d31', '#141618'],
    fieldStops: ['#3e4247', '#26292d', '#16181a'],
    innerRimStops: ['#747a80', '#383c41', '#141618'],
    textColor: '#adb3ba',
    textHighlight: 'rgba(216,222,228,0.42)',
    textShadow: 'rgba(0,0,0,0.92)',
    strokeLight: 'rgba(202,210,218,0.46)',
    strokeDark: 'rgba(0,0,0,0.82)',
    patinaColors: [
      { cx: 34, cy: 28, rx: 14, ry: 8, color: '#98a0a8', opacity: 0.16, rot: -26 },
      { cx: 88, cy: 82, rx: 17, ry: 9, color: '#0d0f11', opacity: 0.42, rot: 22 },
      { cx: 24, cy: 74, rx: 10, ry: 7, color: '#5f6770', opacity: 0.16, rot: -45 },
      { cx: 86, cy: 32, rx: 11, ry: 6, color: '#a5aeb6', opacity: 0.14, rot: 38 },
      { cx: 60, cy: 18, rx: 18, ry: 5, color: '#1b1d20', opacity: 0.3, rot: 4 },
    ],
    backMotif: 'iron-minimal',
  },
];

export function getCoinSkin(id?: string | null): CoinSkin {
  return COIN_SKINS.find((s) => s.id === id) || COIN_SKINS[0];
}
