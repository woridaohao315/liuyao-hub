import { Solar } from 'lunar-javascript';
import { ZHI_WUXING } from '../paipan/core/data/ganzhi.js';
import { GUA_CI, HEXAGRAMS, XIANG_CI, YAO_CI } from '../paipan/core/data/hexagrams.js';
import {
  KONG_WANG_LABELS,
  traditionalYaoName,
  WANG_SHUAI_LABELS,
} from '../paipan/core/domains/liuyao/calculate.js';
import type { LiuyaoOutput } from '../paipan/core/domains/liuyao/index.js';
import type {
  DiZhi,
  FullYaoInfo,
  FuShenInfo,
  KongWangState,
  WuXing,
  YongShenGroupInfo,
} from '../paipan/core/domains/shared/types.js';
import {
  gradePowerScore,
  GUA_PLAIN_HINTS,
  JIAOSHI_YILIN_ENTRIES,
  POWER_SCORE_WEIGHTS,
  SHEN_SHA_RULES,
  YAO_PLAIN_HINTS,
  type JiaoshiYilinEntry,
  type PowerGrade,
  type ShenShaRuleDef,
} from './data.js';

/* ===================== 基础五行与地支工具 ===================== */

const WUXING_SHENG: Record<WuXing, WuXing> = {
  木: '火',
  火: '土',
  土: '金',
  金: '水',
  水: '木',
};

const WUXING_KE: Record<WuXing, WuXing> = {
  木: '土',
  土: '水',
  水: '火',
  火: '金',
  金: '木',
};

export const LIU_HE_MAP: Record<string, string> = {
  子: '丑',
  丑: '子',
  寅: '亥',
  亥: '寅',
  卯: '戌',
  戌: '卯',
  辰: '酉',
  酉: '辰',
  巳: '申',
  申: '巳',
  午: '未',
  未: '午',
};

export const LIU_CHONG_MAP: Record<string, string> = {
  子: '午',
  午: '子',
  丑: '未',
  未: '丑',
  寅: '申',
  申: '寅',
  卯: '酉',
  酉: '卯',
  辰: '戌',
  戌: '辰',
  巳: '亥',
  亥: '巳',
};

/** 进神/退神对照 */
const JIN_SHEN_MAP: Record<string, string> = {
  亥: '子',
  寅: '卯',
  巳: '午',
  申: '酉',
  丑: '辰',
  辰: '未',
  未: '戌',
};

const TUI_SHEN_MAP: Record<string, string> = {
  子: '亥',
  卯: '寅',
  午: '巳',
  酉: '申',
  辰: '丑',
  未: '辰',
  戌: '未',
};

/** 五行长生/帝旺/墓/绝地支（按排盘常见土寄水口径，注明于界面） */
const WUXING_CHANGSHENG: Record<WuXing, string> = {
  木: '亥',
  火: '寅',
  土: '申',
  金: '巳',
  水: '申',
};

const WUXING_DIWANG: Record<WuXing, string> = {
  木: '卯',
  火: '午',
  土: '子',
  金: '酉',
  水: '子',
};

const WUXING_MU: Record<WuXing, string> = {
  木: '未',
  火: '戌',
  土: '辰',
  金: '丑',
  水: '辰',
};

const WUXING_JUE: Record<WuXing, string> = {
  木: '申',
  火: '亥',
  土: '巳',
  金: '寅',
  水: '巳',
};

export const WUXING_BY_ZHI: Record<string, WuXing> = ZHI_WUXING as Record<string, WuXing>;

export type ElementRelationType = 'same' | 'sheng' | 'ke' | 'woSheng' | 'woKe';

/** 判断 source 对 target 的五行关系 */
export function getElementRel(source: WuXing, target: WuXing): ElementRelationType {
  if (source === target) return 'same';
  if (WUXING_SHENG[source] === target) return 'sheng';
  if (WUXING_KE[source] === target) return 'ke';
  if (WUXING_SHENG[target] === source) return 'woSheng';
  return 'woKe';
}

export function describeElementRelLabel(source: WuXing, target: WuXing, sourceName: string, targetName: string): string {
  const rel = getElementRel(source, target);
  if (rel === 'same') return `${sourceName}${source}与${targetName}${target}比和`;
  if (rel === 'sheng') return `${sourceName}${source}生${targetName}${target}`;
  if (rel === 'ke') return `${sourceName}${source}克${targetName}${target}`;
  if (rel === 'woSheng') return `${targetName}${target}生${sourceName}${source}（${targetName}泄）`;
  return `${targetName}${target}克${sourceName}${source}（耗力）`;
}

/** 六十四卦简称映射：乾为天→乾，地山谦→谦，风天小畜→小畜 */
const HEXAGRAM_SHORT_NAMES: Record<string, string> = {
  乾为天: '乾',
  坤为地: '坤',
  坎为水: '坎',
  离为火: '离',
  震为雷: '震',
  艮为山: '艮',
  巽为风: '巽',
  兑为泽: '兑',
};

export function getShortHexagramName(fullName: string): string {
  if (!fullName) return '';
  if (HEXAGRAM_SHORT_NAMES[fullName]) return HEXAGRAM_SHORT_NAMES[fullName];
  // 其余 56 卦去掉前两字上下卦象即可得到传统卦名（如 地山谦→谦，水雷屯→屯，风天小畜→小畜，水火既济→既济）
  return fullName.length > 2 ? fullName.slice(2) : fullName;
}

export function getHexagramCodeByName(name: string): string | null {
  const found = HEXAGRAMS.find((h) => h.name === name);
  return found ? found.code : null;
}

/* ===================== 类型定义 ===================== */

export interface PrimaryYongShenContext {
  targetLiuQin: string;
  source: 'visible' | 'changed' | 'temporal' | 'fushen';
  naJia: DiZhi;
  wuXing: WuXing;
  position?: number;
  lineName: string;
  yao: FullYaoInfo | null;
  fuShen: FuShenInfo | null;
  group: YongShenGroupInfo | null;
  kongWangState: KongWangState;
  strengthLabel: string;
  isShiYao: boolean;
  isYingYao: boolean;
}

export interface PowerLedgerItem {
  key: string;
  category: string;
  label: string;
  delta: number;
  reason: string;
  basis: string;
}

export interface PowerLedgerResult {
  targetLabel: string;
  targetLiuQin: string;
  naJia: string;
  wuXing: string;
  source: PrimaryYongShenContext['source'];
  items: PowerLedgerItem[];
  totalScore: number;
  grade: PowerGrade;
  summary: string;
  threshold: string;
  /** 排盘核心自身的定性判断（对照校验一致性） */
  coreStrengthLabel: string;
  coreEvidence: string[];
}

export interface KeyPointItem {
  id: 'yongshen' | 'shiying' | 'dongyao';
  title: string;
  conclusion: string;
  basis: string;
  tone: 'good' | 'neutral' | 'warn';
}

export interface ShenShaMatchLine {
  position: number;
  lineName: string;
  naJia: string;
  liuQin: string;
  isYongShen: boolean;
  isShiYao: boolean;
  isYingYao: boolean;
  isChanging: boolean;
  isKong: boolean;
}

export interface ShenShaHit {
  rule: ShenShaRuleDef;
  basisChar: string;
  targetBranches: string[];
  matches: ShenShaMatchLine[];
  inHexagram: boolean;
  hitsYongShen: boolean;
  hitsShiYao: boolean;
  hitsYingYao: boolean;
  noteTag: string;
}

export interface ShenShaAnalysis {
  dayGan: string;
  dayZhi: string;
  hits: ShenShaHit[];
  inHexagramCount: number;
  onYongShenNames: string[];
  onShiYaoNames: string[];
}

export interface FeiFuLineItem {
  position: number;
  lineName: string;
  fuLiuQin: string;
  fuNaJia: string;
  fuWuXing: string;
  feiLiuQin: string;
  feiNaJia: string;
  feiWuXing: string;
  relation: string;
  relationAdvice: string;
  isTargetYongShen: boolean;
  availabilityStatus?: FuShenInfo['availabilityStatus'];
  availabilityReason?: string;
}

export interface FeiFuAnalysis {
  yongShenIsHidden: boolean;
  primaryFuShen: FeiFuLineItem | null;
  allHiddenLines: FeiFuLineItem[];
  summary: string;
}

export interface ClassicYaoEntry {
  position: number;
  lineName: string;
  liuQin: string;
  naJia: string;
  wuXing: string;
  isChanging: boolean;
  isShiYao: boolean;
  original: string;
  hint: string;
  changedOriginal?: string;
}

export interface ClassicsAnalysis {
  mainName: string;
  mainGuaCi: string;
  mainXiangCi: string;
  mainHint: string;
  changedName: string;
  changedGuaCi: string;
  changedXiangCi: string;
  changedHint: string;
  movingYaoEntries: ClassicYaoEntry[];
  staticRefEntry: ClassicYaoEntry | null;
}

export interface YilinLookupResult {
  key: string;
  mainShort: string;
  changedShort: string;
  found: boolean;
  entry: JiaoshiYilinEntry | null;
  message: string;
}

export type YingQiTagTone = 'good' | 'critical' | 'warn' | 'neutral';

export interface YingQiTag {
  type:
    | 'zhiri'
    | 'he'
    | 'chonghe'
    | 'tianshi'
    | 'chongkong'
    | 'chong'
    | 'sheng'
    | 'wang'
    | 'rumu'
    | 'chumu'
    | 'yuanshen'
    | 'jishen'
    | 'chongfei'
    | 'huayao'
    | 'yuechu';
  label: string;
  tone: YingQiTagTone;
  reason: string;
}

export interface YingQiDayEntry {
  offset: number;
  dateStr: string; // YYYY-MM-DD
  weekday: string;
  monthDayLabel: string; // MM/DD
  lunarLabel: string;
  jieQi: string;
  dayGan: string;
  dayZhi: string;
  dayGanZhi: string;
  isCastDay: boolean;
  tags: YingQiTag[];
  level: 'critical' | 'good' | 'warn' | 'normal';
}

export interface FullAnalysisReport {
  primary: PrimaryYongShenContext;
  threePoints: KeyPointItem[];
  powerLedger: PowerLedgerResult;
  shenSha: ShenShaAnalysis;
  feiFu: FeiFuAnalysis;
  classics: ClassicsAnalysis;
  yilin: YilinLookupResult;
  yingQiDays: YingQiDayEntry[];
}

/* ===================== 核心解析函数 ===================== */

export function resolvePrimaryYongShen(result: LiuyaoOutput): PrimaryYongShenContext {
  const group = result.yongShen[0] || null;
  const selected = group?.selected;
  if (!selected) {
    const shi = result.fullYaos.find((y) => y.isShiYao) || result.fullYaos[0];
    return {
      targetLiuQin: shi?.liuQin || '世爻',
      source: 'visible',
      naJia: (shi?.naJia || '子') as DiZhi,
      wuXing: (shi?.wuXing || '水') as WuXing,
      position: shi?.position,
      lineName: shi ? traditionalYaoName(shi.position, shi.type) : '—',
      yao: shi || null,
      fuShen: null,
      group: null,
      kongWangState: shi?.kongWangState || 'not_kong',
      strengthLabel: shi?.strength.isStrong ? '有气' : shi?.strength.level === 'moderate' ? '气平' : '无气',
      isShiYao: Boolean(shi?.isShiYao),
      isYingYao: Boolean(shi?.isYingYao),
    };
  }

  const attachedYao = selected.position
    ? result.fullYaos.find((y) => y.position === selected.position) || null
    : null;
  const matchedFuShen =
    selected.source === 'fushen'
      ? (result.fuShen || []).find((f) => f.liuQin === selected.liuQin) || null
      : null;

  const lineName =
    selected.source === 'fushen' && attachedYao
      ? `伏于${traditionalYaoName(attachedYao.position, attachedYao.type)}下`
      : attachedYao
        ? traditionalYaoName(attachedYao.position, attachedYao.type)
        : selected.source === 'temporal'
          ? '临月/日建'
          : '变爻';

  return {
    targetLiuQin: group.targetLiuQin,
    source: selected.source,
    naJia: (selected.naJia || matchedFuShen?.naJia || '子') as DiZhi,
    wuXing: (selected.element || matchedFuShen?.wuXing || '水') as WuXing,
    position: selected.position,
    lineName,
    yao: selected.source === 'visible' ? attachedYao : null,
    fuShen: matchedFuShen,
    group,
    kongWangState: selected.kongWangState || attachedYao?.kongWangState || 'not_kong',
    strengthLabel: selected.strengthLabel || (selected.strength === 'strong' ? '有气' : '偏弱'),
    isShiYao: Boolean(selected.isShiYao),
    isYingYao: Boolean(selected.isYingYao),
  };
}

/** 2. 力量账（纯函数，规则完全来自 data.ts POWER_SCORE_WEIGHTS） */
export function computePowerLedger(result: LiuyaoOutput): PowerLedgerResult {
  const W = POWER_SCORE_WEIGHTS;
  const primary = resolvePrimaryYongShen(result);
  const items: PowerLedgerItem[] = [];
  const monthZhi = result.ganZhiTime.month.zhi as DiZhi;
  const dayZhi = result.ganZhiTime.day.zhi as DiZhi;
  const monthWx = WUXING_BY_ZHI[monthZhi];
  const dayWx = WUXING_BY_ZHI[dayZhi];
  const targetWx = primary.wuXing;
  const targetZhi = primary.naJia;
  const isChanging = Boolean(primary.yao?.isChanging);
  const isKong = primary.kongWangState !== 'not_kong';
  const isStrongCore = primary.group?.selected.strength === 'strong';

  // 1) 月建生克
  if (monthZhi === targetZhi) {
    items.push({
      key: 'month-rel',
      category: '月建',
      label: `临月建（${monthZhi}）`,
      delta: W.monthSameBranch,
      reason: `用神${targetZhi}${targetWx}与月建同支，得令最旺`,
      basis: '《增删卜易·月建章》临月建为旺相之极',
    });
  } else {
    const mRel = getElementRel(monthWx, targetWx);
    if (mRel === 'sheng') {
      items.push({
        key: 'month-rel',
        category: '月建',
        label: `月建相生（${monthZhi}${monthWx}生${targetWx}）`,
        delta: W.monthSheng,
        reason: '得月令相气生扶，根基充实',
        basis: '四时旺相休囚死：生我者相',
      });
    } else if (mRel === 'same') {
      items.push({
        key: 'month-rel',
        category: '月建',
        label: `月建比和（${monthZhi}${monthWx}助${targetWx}）`,
        delta: W.monthSameElement,
        reason: '五行同气，虽不临建亦为旺相',
        basis: '四时旺相休囚死：同我者旺',
      });
    } else if (mRel === 'woSheng') {
      items.push({
        key: 'month-rel',
        category: '月建',
        label: `月令休（${targetWx}生${monthZhi}${monthWx}）`,
        delta: W.monthXiu,
        reason: '用神泄气于月令，气力稍敛',
        basis: '四时旺相休囚死：我生者休',
      });
    } else if (mRel === 'woKe') {
      items.push({
        key: 'month-rel',
        category: '月建',
        label: `月令囚（${targetWx}克${monthZhi}${monthWx}）`,
        delta: W.monthQiu,
        reason: '当令者强，耗力克之故处囚地',
        basis: '四时旺相休囚死：我克者囚',
      });
    } else {
      items.push({
        key: 'month-rel',
        category: '月建',
        label: `月建克制（${monthZhi}${monthWx}克${targetWx}）`,
        delta: W.monthKe,
        reason: '用神受月令所克，处于死地',
        basis: '四时旺相休囚死：克我者死',
      });
    }
  }

  // 2) 月合 / 月破
  if (LIU_HE_MAP[monthZhi] === targetZhi) {
    items.push({
      key: 'month-he',
      category: '月合',
      label: `月合（${monthZhi}${targetZhi}合）`,
      delta: W.monthHe,
      reason: '得月建相合增气，但亦呈合住待冲之象',
      basis: '《增删卜易·六合章》合能增力，亦待冲开',
    });
  } else if (LIU_CHONG_MAP[monthZhi] === targetZhi) {
    const delta = isChanging ? W.monthPoChanging : W.monthPo;
    items.push({
      key: 'month-po',
      category: '月破',
      label: `${isChanging ? '动爻月破' : '静爻月破'}（${monthZhi}${targetZhi}冲）`,
      delta,
      reason: isChanging ? '发动逢破不为真破，待出月实破可用' : '月建正冲，当下无力，宜待出月填合',
      basis: '《增删卜易·月破章》',
    });
  }

  // 3) 日辰生克
  if (dayZhi === targetZhi) {
    items.push({
      key: 'day-rel',
      category: '日辰',
      label: `临日辰（${dayZhi}）`,
      delta: W.daySameBranch,
      reason: `用神${targetZhi}${targetWx}临日建，当日得实权`,
      basis: '日辰主当日实效，临日为旺',
    });
  } else {
    const dRel = getElementRel(dayWx, targetWx);
    if (dRel === 'sheng') {
      items.push({
        key: 'day-rel',
        category: '日辰',
        label: `日辰相生（${dayZhi}${dayWx}生${targetWx}）`,
        delta: W.daySheng,
        reason: '日建相生，可扶休囚、固旺相',
        basis: '《黄金策》日辰生扶为实助',
      });
    } else if (dRel === 'same') {
      items.push({
        key: 'day-rel',
        category: '日辰',
        label: `日辰比和（${dayZhi}${dayWx}扶${targetWx}）`,
        delta: W.daySameElement,
        reason: '五行同气帮扶',
        basis: '日辰帮扶增气',
      });
    } else if (dRel === 'woSheng') {
      items.push({
        key: 'day-rel',
        category: '日辰',
        label: `日辰泄气（${targetWx}生${dayZhi}${dayWx}）`,
        delta: W.dayXiu,
        reason: '略微耗泄气力',
        basis: '生出则泄',
      });
    } else if (dRel === 'ke') {
      items.push({
        key: 'day-rel',
        category: '日辰',
        label: `日辰克制（${dayZhi}${dayWx}克${targetWx}）`,
        delta: W.dayKe,
        reason: '受日建克伤，气力受损',
        basis: '日辰克制减力',
      });
    } else {
      items.push({
        key: 'day-rel',
        category: '日辰',
        label: `日辰不助不伤（${targetWx}克${dayZhi}${dayWx}）`,
        delta: 0,
        reason: '用神反克日支，非日生非日克，平论',
        basis: '《增删卜易》我克日支不作克论',
      });
    }
  }

  // 4) 日合 / 日冲
  if (LIU_HE_MAP[dayZhi] === targetZhi) {
    const strongHe = isStrongCore || isChanging || LIU_HE_MAP[monthZhi] === targetZhi;
    items.push({
      key: 'day-he',
      category: '日合',
      label: `${strongHe ? '日合助气' : '日合绊住'}（${dayZhi}${targetZhi}合）`,
      delta: strongHe ? W.dayHeStrong : W.dayHeWeak,
      reason: strongHe
        ? '用神有气逢合，既得帮扶又呈合住待冲之象'
        : '静弱之爻逢日合易被绊住，须待冲开方动',
      basis: '《增删卜易·六合章》合起/合绊分论',
    });
  } else if (LIU_CHONG_MAP[dayZhi] === targetZhi) {
    if (isKong) {
      items.push({
        key: 'day-chong',
        category: '日冲',
        label: `冲空则实（${dayZhi}${targetZhi}冲）`,
        delta: W.dayChongKong,
        reason: '旬空逢日冲激起实效，不可作散论',
        basis: '《增删卜易·旬空章》冲空则实',
      });
    } else if (!isChanging && primary.source === 'visible') {
      const anDong = primary.yao?.strength.specialStatus === 'anDong' || isStrongCore;
      items.push({
        key: 'day-chong',
        category: '日冲',
        label: anDong ? `暗动（${dayZhi}${targetZhi}冲）` : `日破（${dayZhi}${targetZhi}冲）`,
        delta: anDong ? W.dayChongAnDong : W.dayChongRiPo,
        reason: anDong ? '旺相静爻逢日冲为暗动，能发挥动爻之用' : '休囚静爻逢日冲为日破，力量大损',
        basis: '《增删卜易·暗动章》',
      });
    }
  }

  // 5) 长生 / 帝旺 / 墓 / 绝（按排盘核心返回的长生阶段与月日支核对）
  const csStage = primary.yao?.changSheng?.stage;
  if (csStage === '帝旺' || csStage === '长生') {
    items.push({
      key: 'day-cs',
      category: '长生',
      label: `日辰${csStage}（${targetWx}见${dayZhi}）`,
      delta: W.dayDiWang,
      reason: `排盘核心标定临日辰「${csStage}」，添一层生机`,
      basis: '十二长生（排盘同源口径）',
    });
  }
  const muZhi = WUXING_MU[targetWx];
  const jueZhi = WUXING_JUE[targetWx];
  if (muZhi === monthZhi || muZhi === dayZhi) {
    items.push({
      key: 'mu',
      category: '墓绝',
      label: `入墓（${muZhi === monthZhi ? '月' : '日'}支${muZhi}）`,
      delta: W.muOrJue,
      reason: isStrongCore ? '旺相入墓为收藏，待冲墓之日而出' : '休囚入墓受困，难以发挥',
      basis: '《增删卜易·墓库章》',
    });
  }
  if (jueZhi === monthZhi || jueZhi === dayZhi) {
    items.push({
      key: 'jue',
      category: '墓绝',
      label: `逢绝（${jueZhi === monthZhi ? '月' : '日'}支${jueZhi}）`,
      delta: W.muOrJue,
      reason: '气入绝地，若无生扶则难继，逢生可「绝处逢生」',
      basis: '《增删卜易·生旺墓绝章》',
    });
  }

  // 6) 动爻 / 原神 / 忌神 / 仇神
  const shenSys = result.shenSystemByYongShen[0];
  const yuanWx = shenSys?.yuanShen?.wuXing as WuXing | undefined;
  const movingActors = result.fullYaos.filter(
    (y) =>
      (y.isChanging || y.strength.specialStatus === 'anDong') &&
      y.position !== primary.position,
  );
  movingActors.forEach((actor) => {
    const aWx = actor.wuXing as WuXing;
    const aName = `${traditionalYaoName(actor.position, actor.type)}${actor.liuQin}${actor.naJia}${aWx}`;
    const weakened =
      actor.strength.specialStatus === 'yuePo' ||
      actor.strength.specialStatus === 'riPo' ||
      actor.changedYao?.relation === '回头克' ||
      actor.kongWangState === 'kong_static';
    const actVerb = actor.isChanging ? '发动' : '暗动';
    const rel = getElementRel(aWx, targetWx);
    if (rel === 'sheng' || rel === 'same') {
      const delta = weakened ? W.movingSupportWeak : W.movingSupport;
      items.push({
        key: `actor-${actor.position}`,
        category: '动爻',
        label: `${aName}${actVerb}${rel === 'sheng' ? '生用' : '帮扶'}`,
        delta,
        reason: weakened
          ? '虽生扶用神，但自身受破/化回头克/真空，作用力折半'
          : `${rel === 'sheng' ? '原神' : '同类'}${actVerb}，源源不断生助用神`,
        basis: '《增删卜易·原神忌神章》',
      });
    } else if (rel === 'ke') {
      const delta = weakened ? W.movingHarmWeak : W.movingHarm;
      items.push({
        key: `actor-${actor.position}`,
        category: '动爻',
        label: `${aName}${actVerb}克用（忌神）`,
        delta,
        reason: weakened
          ? '忌神动克但自身受制/月破/回头克，克害力减半'
          : '忌神明动克制用神，阻碍明显',
        basis: '《增删卜易·原神忌神章》',
      });
    } else if (yuanWx && getElementRel(aWx, yuanWx) === 'ke') {
      items.push({
        key: `actor-${actor.position}`,
        category: '动爻',
        label: `${aName}${actVerb}克原神（仇神）`,
        delta: W.chouShenMoving,
        reason: '仇神发动牵制原神，间接削弱用神来源',
        basis: '《增删卜易·原神忌神仇神》',
      });
    }
  });

  // 7) 自身动变
  if (primary.yao?.isChanging) {
    items.push({
      key: 'self-move',
      category: '自身动变',
      label: '用神自身发动',
      delta: W.selfChanging,
      reason: '主动变化之爻能量高于静爻，先看其动变结果',
      basis: '静不如动',
    });
    const cy = primary.yao.changedYao;
    if (cy) {
      if (cy.relation === '回头生') {
        items.push({
          key: 'self-hua',
          category: '自身动变',
          label: `化回头生（变${cy.naJia}${cy.wuXing}）`,
          delta: W.huaHuiTouSheng,
          reason: '变爻回头生本爻，后劲十足',
          basis: '《增删卜易·动变章》',
        });
      } else if (cy.relation === '回头克') {
        items.push({
          key: 'self-hua',
          category: '自身动变',
          label: `化回头克（变${cy.naJia}${cy.wuXing}）`,
          delta: W.huaHuiTouKe,
          reason: '变爻反克本爻，纵当前有气亦防后患',
          basis: '《增删卜易·动变章》',
        });
      } else if (cy.relation === '比和' || cy.wuXing === targetWx) {
        if (JIN_SHEN_MAP[targetZhi] === cy.naJia) {
          items.push({
            key: 'self-hua',
            category: '自身动变',
            label: `化进神（${targetZhi}→${cy.naJia}）`,
            delta: W.huaJinShen,
            reason: '五行由弱转强，事情呈递进增长之势',
            basis: '《增删卜易·进神退神章》',
          });
        } else if (TUI_SHEN_MAP[targetZhi] === cy.naJia) {
          items.push({
            key: 'self-hua',
            category: '自身动变',
            label: `化退神（${targetZhi}→${cy.naJia}）`,
            delta: W.huaTuiShen,
            reason: '五行由旺转退，势头趋于收敛或回落',
            basis: '《增删卜易·进神退神章》',
          });
        } else {
          items.push({
            key: 'self-hua',
            category: '自身动变',
            label: `化比和（变${cy.naJia}${cy.wuXing}）`,
            delta: W.huaBiHe,
            reason: '动变同气相帮，稳中有进',
            basis: '《增删卜易·动变章》',
          });
        }
      }
      if (result.kongWang.kongDizhi.includes(cy.naJia as DiZhi)) {
        items.push({
          key: 'self-hua-kong',
          category: '自身动变',
          label: `化空（变${cy.naJia}旬空）`,
          delta: W.huaKong,
          reason: '变爻落空，暂未落地，待出空填实',
          basis: '化空待出空',
        });
      }
      if (WUXING_JUE[targetWx] === cy.naJia) {
        items.push({
          key: 'self-hua-jue',
          category: '自身动变',
          label: `化绝（变${cy.naJia}）`,
          delta: W.huaJue,
          reason: '本爻动而化绝，气势中断之忧',
          basis: '化绝忌无生扶',
        });
      } else if (WUXING_MU[targetWx] === cy.naJia) {
        items.push({
          key: 'self-hua-mu',
          category: '自身动变',
          label: `化墓（变${cy.naJia}）`,
          delta: W.huaMu,
          reason: '动而化墓，宜待冲开墓库',
          basis: '化墓待冲',
        });
      }
    }
  }

  // 8) 空亡状态
  if (primary.kongWangState === 'kong_static') {
    items.push({
      key: 'kong',
      category: '空亡',
      label: `真空（${targetZhi}落旬空）`,
      delta: W.kongStatic,
      reason: '静而无气又逢旬空，当下难以着力',
      basis: '《卜筮正宗·旬空论》',
    });
  } else if (primary.kongWangState === 'kong_supported') {
    items.push({
      key: 'kong',
      category: '空亡',
      label: `假空（${targetZhi}落旬空）`,
      delta: W.kongSupported,
      reason: '旬内暂空，但根基有气，出空填实即可有用',
      basis: '《增删卜易·旬空章》',
    });
  } else if (primary.kongWangState === 'kong_changing') {
    items.push({
      key: 'kong',
      category: '空亡',
      label: `动空（${targetZhi}落旬空）`,
      delta: W.kongChanging,
      reason: '发动而空不作真空，待出空冲实应事',
      basis: '《增删卜易·旬空章》',
    });
  } else if (primary.kongWangState === 'kong_ri_chong' || primary.kongWangState === 'kong_yue_jian') {
    items.push({
      key: 'kong',
      category: '空亡',
      label: KONG_WANG_LABELS[primary.kongWangState] || '不真空',
      delta: 0,
      reason: '虽名落空而不算真空，不扣分',
      basis: '《增删卜易·旬空章》',
    });
  }

  // 9) 伏藏与飞神生克
  if (primary.source === 'fushen' && primary.fuShen) {
    items.push({
      key: 'fushen-base',
      category: '飞伏',
      label: `用神伏藏（伏于${primary.fuShen.feiShenLiuQin}下）`,
      delta: W.hiddenPenalty,
      reason: '用神不上卦，气势隐伏，须先看飞伏生克与引拔时机',
      basis: '《增删卜易·飞伏神章》',
    });
    const feiYao = result.fullYaos.find((y) => y.position === primary.fuShen!.feiShenPosition);
    if (feiYao) {
      const ffRel = getElementRel(feiYao.wuXing as WuXing, targetWx);
      if (ffRel === 'sheng') {
        items.push({
          key: 'fushen-rel',
          category: '飞伏',
          label: `飞生伏（${feiYao.naJia}${feiYao.wuXing}生${targetZhi}${targetWx}）`,
          delta: W.feiShengFu,
          reason: '得飞神长生护持，虽伏亦有用',
          basis: '《增删卜易·飞伏神章》飞来生伏得长生',
        });
      } else if (ffRel === 'ke') {
        items.push({
          key: 'fushen-rel',
          category: '飞伏',
          label: `飞克伏（${feiYao.naJia}${feiYao.wuXing}克${targetZhi}${targetWx}）`,
          delta: W.feiKeFu,
          reason: '飞神压制伏神，待飞神受冲克或空破方能出露',
          basis: '《增删卜易·飞伏神章》飞来克伏反伤身',
        });
      } else if (ffRel === 'woSheng') {
        items.push({
          key: 'fushen-rel',
          category: '飞伏',
          label: `伏生飞（${targetZhi}${targetWx}泄气）`,
          delta: W.fuShengFei,
          reason: '伏神气力被飞神泄去，略减其势',
          basis: '泄气减力',
        });
      }
    }
  }

  const totalScore = items.reduce((sum, item) => sum + item.delta, 0);
  const graded = gradePowerScore(totalScore);

  return {
    targetLabel: `${primary.targetLiuQin}（${primary.lineName} · ${targetZhi}${targetWx}）`,
    targetLiuQin: primary.targetLiuQin,
    naJia: targetZhi,
    wuXing: targetWx,
    source: primary.source,
    items,
    totalScore,
    grade: graded.grade,
    summary: graded.summary,
    threshold: graded.threshold,
    coreStrengthLabel: primary.strengthLabel,
    coreEvidence: primary.group?.selected.evidence || [],
  };
}

/** 1. 先看三处（用神旺衰 / 世应生克 / 动爻变化） */
export function buildThreeKeyPoints(result: LiuyaoOutput, ledger: PowerLedgerResult): KeyPointItem[] {
  const primary = resolvePrimaryYongShen(result);
  const shi = result.fullYaos.find((y) => y.isShiYao);
  const ying = result.fullYaos.find((y) => y.isYingYao);
  const moving = result.fullYaos.filter((y) => y.isChanging);

  // ① 用神旺衰
  const ysTone: KeyPointItem['tone'] =
    ledger.totalScore >= 2 ? 'good' : ledger.totalScore <= -2 ? 'warn' : 'neutral';
  const ysBasisParts = ledger.coreEvidence.length
    ? ledger.coreEvidence.join('、')
    : ledger.items.slice(0, 3).map((i) => i.label).join('、');
  const ysExtra =
    primary.group?.selectionNote && primary.group.candidates.length > 0
      ? `（${primary.group.selectionNote.replace(/。$/, '')}）`
      : '';
  const ysPoint: KeyPointItem = {
    id: 'yongshen',
    title: '用神旺衰',
    conclusion: `主用神${primary.targetLiuQin}（${primary.lineName} ${primary.naJia}${primary.wuXing}）力量账评为「${ledger.grade}」（${ledger.totalScore >= 0 ? `+${ledger.totalScore}` : ledger.totalScore} 分），与排盘定性「${ledger.coreStrengthLabel}」相合。`,
    basis: `依据：${ysBasisParts || '月建日辰综合判定'}${ysExtra}。`,
    tone: ysTone,
  };

  // ② 世应生克
  let shiYingConclusion = '世应爻位未明。';
  let shiYingBasis = '依据：八宫世应规则。';
  let shiYingTone: KeyPointItem['tone'] = 'neutral';
  if (shi && ying) {
    const sName = `${traditionalYaoName(shi.position, shi.type)}${shi.liuQin}${shi.naJia}${shi.wuXing}`;
    const yName = `${traditionalYaoName(ying.position, ying.type)}${ying.liuQin}${ying.naJia}${ying.wuXing}`;
    const rel = getElementRel(ying.wuXing as WuXing, shi.wuXing as WuXing);
    if (rel === 'sheng') {
      shiYingConclusion = `应生世（相手帮扶），大面利于己方推进。`;
      shiYingTone = 'good';
    } else if (rel === 'ke') {
      shiYingConclusion = `应克世，外界或对方条件易生牵制压力。`;
      shiYingTone = 'warn';
    } else if (rel === 'woSheng') {
      shiYingConclusion = `世生应，己方多需主动付出、耗力去迁就对方或目标。`;
      shiYingTone = 'neutral';
    } else if (rel === 'woKe') {
      shiYingConclusion = `世克应，己方占主导权，事可推进但须看世爻气力。`;
      shiYingTone = shi.strength.isStrong ? 'good' : 'neutral';
    } else {
      shiYingConclusion = `世应比和，立场相近、易于协商配合。`;
      shiYingTone = 'good';
    }
    const shiState = `${WANG_SHUAI_LABELS[shi.strength.wangShuai]}${shi.isChanging ? '动' : '静'}${shi.kongWangState && shi.kongWangState !== 'not_kong' ? '空' : ''}`;
    const yingState = `${WANG_SHUAI_LABELS[ying.strength.wangShuai]}${ying.isChanging ? '动' : '静'}${ying.strength.specialStatus === 'yuePo' ? '月破' : ''}${ying.kongWangState && ying.kongWangState !== 'not_kong' ? '空' : ''}`;
    shiYingBasis = `依据：世爻${sName}（${shiState}），应爻${yName}（${yingState}）；${describeElementRelLabel(ying.wuXing as WuXing, shi.wuXing as WuXing, '应', '世')}。`;
  }
  const syPoint: KeyPointItem = {
    id: 'shiying',
    title: '世应生克',
    conclusion: shiYingConclusion,
    basis: shiYingBasis,
    tone: shiYingTone,
  };

  // ③ 动爻变化
  let dongConclusion = '';
  let dongBasis = '';
  let dongTone: KeyPointItem['tone'] = 'neutral';
  if (moving.length === 0) {
    dongConclusion = '六爻安静（静卦），变数少，重在用神自身与日月生克及卦辞主旨。';
    dongBasis = `依据：全卦无老阴老阳发动${result.liuChongGuaInfo?.isLiuChongGua ? '，且为六冲卦主速或易散' : result.liuHeGuaInfo?.isLiuHeGua ? '，且为六合卦主稳或合绊' : ''}。`;
  } else {
    const details = moving.map((m) => {
      const mName = `${traditionalYaoName(m.position, m.type)}${m.liuQin}${m.naJia}${m.wuXing}`;
      const chg = m.changedYao
        ? `化${m.changedYao.liuQin}${m.changedYao.naJia}${m.changedYao.wuXing}（${m.changedYao.relation}）`
        : '';
      const flags = [
        m.strength.specialStatus === 'yuePo' ? '月破' : '',
        m.kongWangState && m.kongWangState !== 'not_kong' ? '旬空' : '',
      ].filter(Boolean);
      return `${mName}${chg}${flags.length ? `[${flags.join('、')}]` : ''}`;
    });
    const relToYs = moving.map((m) => getElementRel(m.wuXing as WuXing, primary.wuXing));
    const hasSupport = relToYs.some((r) => r === 'sheng' || r === 'same');
    const hasHarm = relToYs.some((r) => r === 'ke');
    const hasHuiTouKe = moving.some((m) => m.changedYao?.relation === '回头克');
    if (moving.length === 1) {
      const only = moving[0];
      const mRel = relToYs[0];
      if (mRel === 'sheng') {
        dongConclusion = hasHuiTouKe
          ? '独发原神来生用神，但动爻化回头克（兼破/空者尤须待时），好意易打折扣。'
          : '独发原神生助用神，动向积极，事有源头活水。';
        dongTone = hasHuiTouKe ? 'warn' : 'good';
      } else if (mRel === 'ke') {
        dongConclusion = '独发忌神克用神，需防核心阻力或中途干扰。';
        dongTone = 'warn';
      } else {
        const isSelfMoving = primary.source === 'visible' && only.position === primary.position;
        const isFeiMoving = primary.source === 'fushen' && only.position === primary.position;
        dongConclusion = isSelfMoving
          ? `用神独发，全卦变化焦点集中于${traditionalYaoName(only.position, only.type)}。`
          : isFeiMoving
            ? `独发之爻为用神飞神（${traditionalYaoName(only.position, only.type)}${only.liuQin}），飞动影响伏神${primary.targetLiuQin}出露。`
            : `单爻独发，全卦变化焦点集中于${traditionalYaoName(only.position, only.type)}。`;
        dongTone = hasHuiTouKe ? 'warn' : 'neutral';
      }
    } else {
      dongConclusion = `共 ${moving.length} 爻发动（多动卦），${hasSupport && !hasHarm ? '动爻偏生扶用神' : hasHarm && !hasSupport ? '动爻偏克制用神' : '生克交错，宜先抓原神忌神主线'}。`;
      dongTone = hasHarm && !hasSupport ? 'warn' : hasSupport && !hasHarm ? 'good' : 'neutral';
    }
    const extraGua: string[] = [];
    if (result.guaFanFuYin?.isFanYin) extraGua.push('卦逢反吟');
    if (result.guaFanFuYin?.isFuYin) extraGua.push('卦逢伏吟');
    if (result.chongHeTransition?.type === 'chong_to_he') extraGua.push('冲变合');
    if (result.chongHeTransition?.type === 'he_to_chong') extraGua.push('合变冲');
    dongBasis = `依据：${details.join('；')}${extraGua.length ? `；${extraGua.join('、')}` : ''}。`;
  }
  const dongPoint: KeyPointItem = {
    id: 'dongyao',
    title: '动爻变化',
    conclusion: dongConclusion,
    basis: dongBasis,
    tone: dongTone,
  };

  return [ysPoint, syPoint, dongPoint];
}

/** 3. 神煞 9 项标准查表 */
export function computeShenShaAnalysis(result: LiuyaoOutput): ShenShaAnalysis {
  const dayGan = result.ganZhiTime.day.gan;
  const dayZhi = result.ganZhiTime.day.zhi;
  const primary = resolvePrimaryYongShen(result);

  const hits: ShenShaHit[] = SHEN_SHA_RULES.map((rule) => {
    const basisChar = rule.basis === '日干' ? dayGan : dayZhi;
    const targetBranches = rule.table[basisChar] || [];
    const matches: ShenShaMatchLine[] = result.fullYaos
      .filter((y) => targetBranches.includes(y.naJia))
      .map((y) => ({
        position: y.position,
        lineName: traditionalYaoName(y.position, y.type),
        naJia: y.naJia,
        liuQin: y.liuQin,
        isYongShen: primary.source === 'visible' && y.position === primary.position,
        isShiYao: y.isShiYao,
        isYingYao: y.isYingYao,
        isChanging: y.isChanging,
        isKong: Boolean(y.kongWangState && y.kongWangState !== 'not_kong'),
      }));

    const hitsYongShen = matches.some((m) => m.isYongShen);
    const hitsShiYao = matches.some((m) => m.isShiYao);
    const hitsYingYao = matches.some((m) => m.isYingYao);
    const tags: string[] = [];
    if (hitsYongShen) tags.push('临用神');
    if (hitsShiYao) tags.push('临世爻');
    if (hitsYingYao) tags.push('临应爻');
    const inMonthOrDay =
      targetBranches.includes(result.ganZhiTime.month.zhi) ||
      targetBranches.includes(dayZhi);
    if (!matches.length && inMonthOrDay) tags.push('未入卦（临月/日）');

    return {
      rule,
      basisChar,
      targetBranches,
      matches,
      inHexagram: matches.length > 0,
      hitsYongShen,
      hitsShiYao,
      hitsYingYao,
      noteTag: tags.join(' · '),
    };
  });

  return {
    dayGan,
    dayZhi,
    hits,
    inHexagramCount: hits.filter((h) => h.inHexagram).length,
    onYongShenNames: hits.filter((h) => h.hitsYongShen).map((h) => h.rule.name),
    onShiYaoNames: hits.filter((h) => h.hitsShiYao).map((h) => h.rule.name),
  };
}

/** 4. 飞伏分析（直接复用 paipan 已有 fuShen 与 perYaoFuShen 数据） */
function adviceForFuFeiRelation(rel: string): string {
  switch (rel) {
    case '飞生伏':
      return '飞神生扶伏神，伏神得长生护持，虽暂隐亦较易引拔。';
    case '飞克伏':
      return '飞神克压伏神，须待飞神空破受冲克、或伏神临旺冲起时出露。';
    case '伏生飞':
      return '伏神去生飞神为泄气，伏神本身气力略有耗损。';
    case '伏克飞':
      return '伏神克制飞神为出暴，有气时可冲出飞神之蔽。';
    case '比和':
      return '飞伏五行同气比和，彼此不伤，待值日冲出即可。';
    default:
      return '按飞伏五行生克论出露难易。';
  }
}

export function buildFeiFuAnalysis(result: LiuyaoOutput): FeiFuAnalysis {
  const primary = resolvePrimaryYongShen(result);
  const allHiddenLines: FeiFuLineItem[] = [];

  for (const yao of result.fullYaos) {
    if (!yao.fuShen) continue;
    const matchedCore = (result.fuShen || []).find(
      (f) => f.feiShenPosition === yao.position && f.liuQin === yao.fuShen!.liuQin,
    );
    const isTarget =
      primary.source === 'fushen' && primary.fuShen?.feiShenPosition === yao.position;
    allHiddenLines.push({
      position: yao.position,
      lineName: traditionalYaoName(yao.position, yao.type),
      fuLiuQin: yao.fuShen.liuQin,
      fuNaJia: yao.fuShen.naJia,
      fuWuXing: yao.fuShen.wuXing,
      feiLiuQin: yao.liuQin,
      feiNaJia: yao.naJia,
      feiWuXing: yao.wuXing,
      relation: yao.fuShen.relation,
      relationAdvice: adviceForFuFeiRelation(yao.fuShen.relation),
      isTargetYongShen: isTarget,
      availabilityStatus: matchedCore?.availabilityStatus,
      availabilityReason: matchedCore?.availabilityReason,
    });
  }

  // 若排盘 fuShen 中存在但 perYaoFuShen 未挂到该爻，兜底补入
  for (const fs of result.fuShen || []) {
    if (allHiddenLines.some((item) => item.position === fs.feiShenPosition && item.fuLiuQin === fs.liuQin)) {
      continue;
    }
    const fei = result.fullYaos.find((y) => y.position === fs.feiShenPosition);
    if (!fei) continue;
    const rel = getElementRel(fei.wuXing as WuXing, fs.wuXing as WuXing);
    const relLabel =
      rel === 'sheng' ? '飞生伏' : rel === 'ke' ? '飞克伏' : rel === 'woSheng' ? '伏生飞' : rel === 'woKe' ? '伏克飞' : '比和';
    allHiddenLines.push({
      position: fs.feiShenPosition,
      lineName: traditionalYaoName(fs.feiShenPosition, fei.type),
      fuLiuQin: fs.liuQin,
      fuNaJia: fs.naJia,
      fuWuXing: fs.wuXing,
      feiLiuQin: fei.liuQin,
      feiNaJia: fei.naJia,
      feiWuXing: fei.wuXing,
      relation: relLabel,
      relationAdvice: adviceForFuFeiRelation(relLabel),
      isTargetYongShen: primary.targetLiuQin === fs.liuQin,
      availabilityStatus: fs.availabilityStatus,
      availabilityReason: fs.availabilityReason,
    });
  }

  const primaryFuShen = allHiddenLines.find((item) => item.isTargetYongShen) || null;
  const yongShenIsHidden = primary.source === 'fushen';
  let summary = '';
  if (yongShenIsHidden && primaryFuShen) {
    summary = `用神${primary.targetLiuQin}不上卦，伏于${primaryFuShen.lineName}${primaryFuShen.feiLiuQin}${primaryFuShen.feiNaJia}${primaryFuShen.feiWuXing}之下（${primaryFuShen.relation}）。`;
  } else if (allHiddenLines.length > 0) {
    summary = `主用神${primary.targetLiuQin}已明现于本卦；另查本卦尚缺 ${allHiddenLines.map((h) => h.fuLiuQin).join('、')}，飞伏生克一并列示供参看。`;
  } else {
    summary = `本卦六亲俱全（如八纯本宫卦），无须起伏神。`;
  }

  return {
    yongShenIsHidden,
    primaryFuShen,
    allHiddenLines: allHiddenLines.sort((a, b) => a.position - b.position),
    summary,
  };
}

/** 5. 卦辞爻辞 & 6. 焦氏易林 */
function buildDynamicYaoHint(hexName: string, yao: FullYaoInfo): string {
  const custom = YAO_PLAIN_HINTS[hexName]?.[yao.position];
  if (custom) return custom;
  const posRole: Record<number, string> = {
    1: '初爻处起步萌动之位，宜重基础、慎始。',
    2: '二爻居中下位，宜踏实守中、循理行事。',
    3: '三爻居下卦之极、过渡交界，宜多防反复与压力。',
    4: '四爻近上卦之初、多须协调各方分寸。',
    5: '五爻居中上位，主导权较重，守正易得响应。',
    6: '上爻处事之终极，盛极防亢、宜适时收尾。',
  };
  const chgTip = yao.changedYao
    ? `动化${yao.changedYao.liuQin}${yao.changedYao.naJia}（${yao.changedYao.relation}），`
    : '';
  return `${chgTip}${posRole[yao.position] || '宜结合用神旺衰与本卦主旨体会。'}`;
}

export function buildClassicsAnalysis(result: LiuyaoOutput): ClassicsAnalysis {
  const mainName = result.hexagramName;
  const changedName = result.changedHexagramName || '';
  const mainYaoCiList = YAO_CI[mainName] || [];
  const changedYaoCiList = changedName ? YAO_CI[changedName] || [] : [];

  const movingYaoEntries: ClassicYaoEntry[] = result.fullYaos
    .filter((y) => y.isChanging)
    .map((y) => ({
      position: y.position,
      lineName: traditionalYaoName(y.position, y.type),
      liuQin: y.liuQin,
      naJia: y.naJia,
      wuXing: y.wuXing,
      isChanging: true,
      isShiYao: y.isShiYao,
      original: y.yaoCi || mainYaoCiList[y.position - 1] || '（暂缺）',
      hint: buildDynamicYaoHint(mainName, y),
      changedOriginal: changedYaoCiList[y.position - 1],
    }));

  const shiYao = result.fullYaos.find((y) => y.isShiYao) || result.fullYaos[0];
  const staticRefEntry: ClassicYaoEntry | null =
    movingYaoEntries.length === 0 && shiYao
      ? {
          position: shiYao.position,
          lineName: traditionalYaoName(shiYao.position, shiYao.type),
          liuQin: shiYao.liuQin,
          naJia: shiYao.naJia,
          wuXing: shiYao.wuXing,
          isChanging: false,
          isShiYao: true,
          original: shiYao.yaoCi || mainYaoCiList[shiYao.position - 1] || '（暂缺）',
          hint: `静卦以本卦卦辞为主；世爻参考：${buildDynamicYaoHint(mainName, shiYao)}`,
        }
      : null;

  return {
    mainName,
    mainGuaCi: result.guaCi || GUA_CI[mainName] || '',
    mainXiangCi: result.xiangCi || XIANG_CI[mainName] || '',
    mainHint: GUA_PLAIN_HINTS[mainName] || '参看卦辞与用神旺衰综合判断。',
    changedName,
    changedGuaCi: changedName ? result.changedGuaCi || GUA_CI[changedName] || '' : '',
    changedXiangCi: changedName ? result.changedXiangCi || XIANG_CI[changedName] || '' : '',
    changedHint: changedName ? GUA_PLAIN_HINTS[changedName] || '' : '',
    movingYaoEntries,
    staticRefEntry,
  };
}

export function lookupJiaoshiYilin(mainName: string, changedName?: string): YilinLookupResult {
  const mainShort = getShortHexagramName(mainName);
  const changedShort = changedName ? getShortHexagramName(changedName) : mainShort;
  const key = `${mainShort}之${changedShort}`;
  const entry = JIAOSHI_YILIN_ENTRIES[key] || null;
  if (entry) {
    return {
      key,
      mainShort,
      changedShort,
      found: true,
      entry,
      message: '',
    };
  }
  return {
    key,
    mainShort,
    changedShort,
    found: false,
    entry: null,
    message: `「${key}」尚未录入本仓库公版语料（当前已核验收录谦林 61 条洁净条目及乾之乾、坤之坤，全本 4096 条待分批补录，绝不编造条目）。`,
  };
}

/** 7. 应期日历（从起卦日起共 30 天，规则透明） */
const WEEKDAY_CN = ['日', '一', '二', '三', '四', '五', '六'];

function parseDateYmd(castDateStr: string): { y: number; m: number; d: number } {
  const match = (castDateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
  }
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function computeYingQiCalendar(
  result: LiuyaoOutput,
  castDateStr: string,
  days = 30,
): YingQiDayEntry[] {
  const primary = resolvePrimaryYongShen(result);
  const targetZhi = primary.naJia;
  const targetWx = primary.wuXing;
  const isKong = primary.kongWangState !== 'not_kong';
  const monthZhi = result.ganZhiTime.month.zhi as DiZhi;
  const dayZhi = result.ganZhiTime.day.zhi as DiZhi;

  const isBoundByMonthHe = LIU_HE_MAP[monthZhi] === targetZhi;
  const isBoundByDayHe = LIU_HE_MAP[dayZhi] === targetZhi;
  const isYuePo = primary.yao?.strength.specialStatus === 'yuePo' || LIU_CHONG_MAP[monthZhi] === targetZhi;
  const yuanShen = result.shenSystemByYongShen[0]?.yuanShen;
  const jiShen = result.shenSystemByYongShen[0]?.jiShen;
  const yuanZhiSet = new Set(
    (yuanShen?.positions || [])
      .map((p) => result.fullYaos.find((y) => y.position === p)?.naJia)
      .filter((z): z is string => Boolean(z)),
  );
  const jiZhiSet = new Set(
    (jiShen?.positions || [])
      .map((p) => result.fullYaos.find((y) => y.position === p)?.naJia)
      .filter((z): z is string => Boolean(z)),
  );
  const feiYao =
    primary.source === 'fushen' && primary.fuShen
      ? result.fullYaos.find((y) => y.position === primary.fuShen!.feiShenPosition) || null
      : null;
  const changedZhi = primary.yao?.isChanging ? primary.yao.changedYao?.naJia : undefined;

  const { y, m, d } = parseDateYmd(castDateStr);
  const startSolar = Solar.fromYmd(y, m, d);
  const list: YingQiDayEntry[] = [];

  for (let i = 0; i < days; i += 1) {
    const solar = startSolar.next(i);
    const lunar = solar.getLunar();
    const ec = lunar.getEightChar();
    const dayGanZhi = ec.getDay();
    const curGan = dayGanZhi[0] || '';
    const curZhi = dayGanZhi[1] || '';
    const curWx = WUXING_BY_ZHI[curZhi];
    const dateStr = `${solar.getYear()}-${pad2(solar.getMonth())}-${pad2(solar.getDay())}`;
    const jieQi = lunar.getJieQi() || '';
    const tags: YingQiTag[] = [];

    // 节气换月提示（立节交气为月令更替节点）
    if (jieQi && i > 0) {
      tags.push({
        type: 'yuechu',
        label: `节气·${jieQi}`,
        tone: isYuePo ? 'critical' : 'neutral',
        reason: isYuePo
          ? `交节气「${jieQi}」，关注月令更替是否解除月破/月囚`
          : `当日交节气「${jieQi}」`,
      });
    }

    // 1. 填实 / 值日
    if (curZhi === targetZhi) {
      if (isKong) {
        tags.push({
          type: 'tianshi',
          label: '填实出空',
          tone: 'critical',
          reason: `用神${targetZhi}${targetWx}原落旬空，逢${curZhi}日填实出空应事`,
        });
      } else {
        tags.push({
          type: 'zhiri',
          label: isYuePo ? '实破值日' : '用神值日',
          tone: 'critical',
          reason: isYuePo
            ? `用神${targetZhi}原逢月破，逢${curZhi}日实破发力`
            : `日支临用神${targetZhi}${targetWx}，当日得实权`,
        });
      }
    }

    // 2. 冲空 / 冲开合局 / 逢冲
    if (LIU_CHONG_MAP[curZhi] === targetZhi) {
      if (isKong) {
        tags.push({
          type: 'chongkong',
          label: '冲空则实',
          tone: 'critical',
          reason: `用神${targetZhi}原旬空，逢${curZhi}日冲空激起实效`,
        });
      } else if (isBoundByMonthHe || isBoundByDayHe) {
        tags.push({
          type: 'chonghe',
          label: '冲开合住',
          tone: 'critical',
          reason: `用神${targetZhi}原被${isBoundByMonthHe ? `月${monthZhi}` : ''}${isBoundByMonthHe && isBoundByDayHe ? '、' : ''}${isBoundByDayHe ? `日${dayZhi}` : ''}合住，逢${curZhi}日冲开为要紧应期（《增删卜易》合待冲）`,
        });
      } else {
        tags.push({
          type: 'chong',
          label: '逢冲',
          tone: 'warn',
          reason: `${curZhi}冲用神${targetZhi}，静旺主激起，休囚须防冲散波折`,
        });
      }
    } else if (isBoundByMonthHe && LIU_CHONG_MAP[curZhi] === monthZhi) {
      tags.push({
        type: 'chonghe',
        label: `冲${monthZhi}解合`,
        tone: 'critical',
        reason: `用神${targetZhi}被月建${monthZhi}合住，逢${curZhi}日冲开月合亦可应事`,
      });
    } else if (isBoundByDayHe && LIU_CHONG_MAP[curZhi] === dayZhi) {
      tags.push({
        type: 'chonghe',
        label: `冲${dayZhi}解合`,
        tone: 'critical',
        reason: `用神${targetZhi}被日辰${dayZhi}合住，逢${curZhi}日冲开日合可解绊`,
      });
    }

    // 3. 逢合
    if (LIU_HE_MAP[curZhi] === targetZhi) {
      tags.push({
        type: 'he',
        label: '逢合',
        tone: isYuePo ? 'critical' : 'good',
        reason: isYuePo
          ? `用神${targetZhi}原破，逢${curZhi}日合起补缺`
          : `日支${curZhi}与用神${targetZhi}六合（${isBoundByMonthHe || isBoundByDayHe ? '重逢合日' : '合助促成'}）`,
      });
    }

    // 4. 逢旺（帝旺 / 长生）
    if (curZhi === WUXING_DIWANG[targetWx]) {
      tags.push({
        type: 'wang',
        label: '逢帝旺',
        tone: 'good',
        reason: `${targetWx}在${curZhi}为帝旺之位，气势旺盛`,
      });
    } else if (curZhi === WUXING_CHANGSHENG[targetWx]) {
      tags.push({
        type: 'wang',
        label: '逢长生',
        tone: 'good',
        reason: `${targetWx}在${curZhi}为长生之位，生机萌发`,
      });
    }

    // 5. 逢生
    if (curWx && getElementRel(curWx, targetWx) === 'sheng') {
      tags.push({
        type: 'sheng',
        label: '日生用',
        tone: 'good',
        reason: `${curZhi}${curWx}生用神${targetWx}，利于助力与推进`,
      });
    }

    // 6. 墓库入出
    const muZhi = WUXING_MU[targetWx];
    if (curZhi === muZhi) {
      tags.push({
        type: 'rumu',
        label: '逢墓库',
        tone: 'warn',
        reason: `${targetWx}墓在${curZhi}，旺主收敛待冲，弱防受困`,
      });
    } else if ((muZhi === monthZhi || muZhi === dayZhi) && LIU_CHONG_MAP[curZhi] === muZhi) {
      tags.push({
        type: 'chumu',
        label: '冲墓出库',
        tone: 'critical',
        reason: `用神原墓于${muZhi}，逢${curZhi}日冲开墓库`,
      });
    }

    // 7. 飞神受冲（用神伏藏时）
    if (feiYao && (LIU_CHONG_MAP[curZhi] === feiYao.naJia || getElementRel(curWx, feiYao.wuXing as WuXing) === 'ke')) {
      tags.push({
        type: 'chongfei',
        label: '制飞引伏',
        tone: 'critical',
        reason: `用神伏于${feiYao.naJia}${feiYao.wuXing}下，逢${curZhi}日冲克飞神，利于伏神出露`,
      });
    }

    // 8. 化爻值日
    if (changedZhi && curZhi === changedZhi) {
      tags.push({
        type: 'huayao',
        label: '变爻值日',
        tone: 'neutral',
        reason: `用神动化${changedZhi}，逢变爻值日留意趋势兑现`,
      });
    }

    // 9. 原神 / 忌神值日
    if (yuanZhiSet.has(curZhi)) {
      tags.push({
        type: 'yuanshen',
        label: '原神值日',
        tone: 'good',
        reason: `原神${yuanShen?.liuQin}（${curZhi}）临日，间接生助用神`,
      });
    }
    if (jiZhiSet.has(curZhi)) {
      tags.push({
        type: 'jishen',
        label: '忌神值日',
        tone: 'warn',
        reason: `忌神${jiShen?.liuQin}（${curZhi}）临日，须防阻力或耗损`,
      });
    }

    const level: YingQiDayEntry['level'] = tags.some((t) => t.tone === 'critical')
      ? 'critical'
      : tags.some((t) => t.tone === 'good')
        ? 'good'
        : tags.some((t) => t.tone === 'warn')
          ? 'warn'
          : 'normal';

    list.push({
      offset: i,
      dateStr,
      weekday: `周${WEEKDAY_CN[solar.getWeek()] || ''}`,
      monthDayLabel: `${solar.getMonth()}/${solar.getDay()}`,
      lunarLabel: `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
      jieQi,
      dayGan: curGan,
      dayZhi: curZhi,
      dayGanZhi,
      isCastDay: i === 0,
      tags,
      level,
    });
  }

  return list;
}

/** 总装：由排盘结果与起卦日期一次性生成七块完整解析报告 */
export function buildFullAnalysisReport(result: LiuyaoOutput, castDateStr: string): FullAnalysisReport {
  const primary = resolvePrimaryYongShen(result);
  const powerLedger = computePowerLedger(result);
  const threePoints = buildThreeKeyPoints(result, powerLedger);
  const shenSha = computeShenShaAnalysis(result);
  const feiFu = buildFeiFuAnalysis(result);
  const classics = buildClassicsAnalysis(result);
  const yilin = lookupJiaoshiYilin(result.hexagramName, result.changedHexagramName);
  const yingQiDays = computeYingQiCalendar(result, castDateStr, 30);

  return {
    primary,
    threePoints,
    powerLedger,
    shenSha,
    feiFu,
    classics,
    yilin,
    yingQiDays,
  };
}
