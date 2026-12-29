import type { LiuyaoOutput } from '../core/domains/liuyao/index.js';

export const YAO_LABEL: Record<number, string> = {
  6: '老阴',
  7: '少阳',
  8: '少阴',
  9: '老阳',
};

export const POS_LABEL = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

export const WANG_SHUAI_LABEL: Record<string, string> = {
  wang: '旺',
  xiang: '相',
  xiu: '休',
  qiu: '囚',
  si: '死',
};

export const LEVEL_LABEL: Record<string, string> = {
  strong: '有气',
  moderate: '气平',
  weak: '无气',
};

export const KONG_LABEL: Record<string, string> = {
  not_kong: '',
  kong_static: '真空',
  kong_supported: '假空',
  kong_changing: '动空',
  kong_ri_chong: '冲空则实',
  kong_yue_jian: '临月建空',
};

export const SOURCE_LABEL: Record<string, string> = {
  visible: '明现',
  changed: '变出',
  temporal: '月日',
  fushen: '伏神',
};

export const METHOD_LABEL: Record<string, string> = {
  shake: '铜钱摇卦',
  manual: '手动选爻',
  time: '时间起卦',
};

export const VERIFICATION_LABEL: Record<string, string> = {
  pending: '待验',
  verified: '已应验',
  unverified: '未应验',
};

export const ORDER_LABEL = [
  '本宫卦',
  '一世卦',
  '二世卦',
  '三世卦',
  '四世卦',
  '五世卦',
  '游魂卦',
  '归魂卦',
];

// 纳甲天干：核心模块只返回地支，展示层按标准纳甲歌补出天干（不改变任何计算）
const TRIGRAM_BY_BITS: Record<string, string> = {
  '111': '乾',
  '110': '兑',
  '101': '离',
  '100': '震',
  '011': '巽',
  '010': '坎',
  '001': '艮',
  '000': '坤',
};

const NAJIA_GAN: Record<string, [string, string]> = {
  乾: ['甲', '壬'],
  坤: ['乙', '癸'],
  震: ['庚', '庚'],
  巽: ['辛', '辛'],
  坎: ['戊', '戊'],
  离: ['己', '己'],
  艮: ['丙', '丙'],
  兑: ['丁', '丁'],
};

export function najiaGan(result: LiuyaoOutput, position: number): string {
  const bits = result.fullYaos.map((y) => y.type).join('');
  const trigram = TRIGRAM_BY_BITS[position <= 3 ? bits.slice(0, 3) : bits.slice(3, 6)];
  if (!trigram) return '';
  return NAJIA_GAN[trigram][position <= 3 ? 0 : 1];
}

export function changedNajiaGan(result: LiuyaoOutput, position: number): string {
  const bits = result.fullYaos.map((y) => (y.isChanging ? 1 - y.type : y.type)).join('');
  const trigram = TRIGRAM_BY_BITS[position <= 3 ? bits.slice(0, 3) : bits.slice(3, 6)];
  if (!trigram) return '';
  return NAJIA_GAN[trigram][position <= 3 ? 0 : 1];
}
