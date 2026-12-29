export const TIAN_GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
export const DI_ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;
export const WU_XING = ['木', '火', '土', '金', '水'] as const;

export type TianGan = (typeof TIAN_GAN)[number];
export type DiZhi = (typeof DI_ZHI)[number];
export type WuXing = (typeof WU_XING)[number];

export interface JiaZiItem {
  index: number; // 0..59
  gan: TianGan;
  zhi: DiZhi;
  name: string;
  xunIndex: number; // 0..5
  dayInXun: number; // 0..9
  xunName: string;
  kongWang: readonly [DiZhi, DiZhi];
}

export interface XunInfo {
  index: number;
  name: string; // 例如 '甲戌旬'
  head: string; // 例如 '甲戌'
  tail: string; // 例如 '癸未'
  rangeLabel: string; // 例如 '甲戌~癸未'
  kongWang: readonly [DiZhi, DiZhi];
  days: readonly JiaZiItem[];
  note?: string;
}

export interface ZhiPair {
  a: DiZhi;
  b: DiZhi;
  label: string;
}

export interface MuJueItem {
  element: WuXing;
  mu: DiZhi;
  muOpenBy: DiZhi; // 冲墓开库之支
  jue: DiZhi;
  jueHelpedBy: string; // 绝处逢生简注
  sealLabel: string;
  metaphorMu: string;
  metaphorJue: string;
  themeColor: string;
  themeSoft: string;
  themeInk: string;
}

export type WangShuaiState = '旺' | '相' | '休' | '囚' | '死';

export interface WangShuaiItem {
  element: WuXing;
  state: WangShuaiState;
  relation: string; // 当令者旺 / 我生者相 / 生我者休 / 克我者囚 / 我克者死
  score: number; // 用于战力条比例 0..100
  description: string;
}

export interface ZhiMeta {
  zhi: DiZhi;
  element: WuXing;
  season: string;
  monthLabel: string; // 如 '冬十一月'
  angleDeg: number; // 罗盘方位角（午在上 -90deg，子在下 90deg，顺时针）
  compassNote: string;
}

// 地支对应五行
export const ZHI_TO_WUXING: Record<DiZhi, WuXing> = {
  子: '水',
  丑: '土',
  寅: '木',
  卯: '木',
  辰: '土',
  巳: '火',
  午: '火',
  未: '土',
  申: '金',
  酉: '金',
  戌: '土',
  亥: '水',
};

// 传统罗盘方位：子正北在下，午正南在上，卯正东在左，酉正西在右（顺时针：子→丑→寅→卯→辰→巳→午→未→申→酉→戌→亥）
export const ZHI_META: Record<DiZhi, ZhiMeta> = {
  子: { zhi: '子', element: '水', season: '仲冬', monthLabel: '十一月', angleDeg: 90, compassNote: '正北' },
  丑: { zhi: '丑', element: '土', season: '季冬', monthLabel: '十二月', angleDeg: 120, compassNote: '北偏东' },
  寅: { zhi: '寅', element: '木', season: '孟春', monthLabel: '正月', angleDeg: 150, compassNote: '东偏北' },
  卯: { zhi: '卯', element: '木', season: '仲春', monthLabel: '二月', angleDeg: 180, compassNote: '正东' },
  辰: { zhi: '辰', element: '土', season: '季春', monthLabel: '三月', angleDeg: 210, compassNote: '东偏南' },
  巳: { zhi: '巳', element: '火', season: '孟夏', monthLabel: '四月', angleDeg: 240, compassNote: '南偏东' },
  午: { zhi: '午', element: '火', season: '仲夏', monthLabel: '五月', angleDeg: 270, compassNote: '正南' },
  未: { zhi: '未', element: '土', season: '季夏', monthLabel: '六月', angleDeg: 300, compassNote: '南偏西' },
  申: { zhi: '申', element: '金', season: '孟秋', monthLabel: '七月', angleDeg: 330, compassNote: '西偏南' },
  酉: { zhi: '酉', element: '金', season: '仲秋', monthLabel: '八月', angleDeg: 0, compassNote: '正西' },
  戌: { zhi: '戌', element: '土', season: '季秋', monthLabel: '九月', angleDeg: 30, compassNote: '西偏北' },
  亥: { zhi: '亥', element: '水', season: '孟冬', monthLabel: '十月', angleDeg: 60, compassNote: '北偏西' },
};

// 生成六十甲子（严格按十干十二支循环）
export function generateSixtyJiaZi(): JiaZiItem[] {
  const list: JiaZiItem[] = [];
  for (let i = 0; i < 60; i++) {
    const gan = TIAN_GAN[i % 10];
    const zhi = DI_ZHI[i % 12];
    const xunIndex = Math.floor(i / 10);
    const dayInXun = i % 10;
    const xunStartZhiIndex = (xunIndex * 10) % 12;
    const xunName = `甲${DI_ZHI[xunStartZhiIndex]}旬`;
    const kongA = DI_ZHI[(xunStartZhiIndex + 10) % 12];
    const kongB = DI_ZHI[(xunStartZhiIndex + 11) % 12];
    list.push({
      index: i,
      gan,
      zhi,
      name: `${gan}${zhi}`,
      xunIndex,
      dayInXun,
      xunName,
      kongWang: [kongA, kongB],
    });
  }
  return list;
}

export const SIXTY_JIA_ZI: readonly JiaZiItem[] = generateSixtyJiaZi();

// 六旬总表（按算法由六十甲子分组得出）
export function buildXunList(jiaZiList: readonly JiaZiItem[] = SIXTY_JIA_ZI): XunInfo[] {
  const notes: Record<string, string> = {
    甲戌旬: '2026-12-28 丙子日、12-29 丁丑日在此旬',
  };
  const xuns: XunInfo[] = [];
  for (let x = 0; x < 6; x++) {
    const days = jiaZiList.slice(x * 10, x * 10 + 10);
    const head = days[0];
    const tail = days[9];
    const name = `${head.name}旬`;
    xuns.push({
      index: x,
      name,
      head: head.name,
      tail: tail.name,
      rangeLabel: `${head.name}~${tail.name}`,
      kongWang: head.kongWang,
      days,
      note: notes[name],
    });
  }
  return xuns;
}

export const XUN_LIST: readonly XunInfo[] = buildXunList();

// 默认旬：甲戌旬（index 1），默认日：丁丑（2026-12-29）
export const DEFAULT_XUN_INDEX = 1;
export const DEFAULT_DAY_NAME = '丁丑';
export const DEFAULT_MONTH_ZHI: DiZhi = '子';

// 按干支名查找所属旬
export function findXunByDayName(dayName: string): XunInfo | undefined {
  return XUN_LIST.find((xun) => xun.days.some((d) => d.name === dayName));
}

// 六冲表与计算
export const LIU_CHONG_PAIRS: readonly ZhiPair[] = [
  { a: '子', b: '午', label: '子午' },
  { a: '丑', b: '未', label: '丑未' },
  { a: '寅', b: '申', label: '寅申' },
  { a: '卯', b: '酉', label: '卯酉' },
  { a: '辰', b: '戌', label: '辰戌' },
  { a: '巳', b: '亥', label: '巳亥' },
];

export function getChongZhi(zhi: DiZhi): DiZhi {
  const idx = DI_ZHI.indexOf(zhi);
  return DI_ZHI[(idx + 6) % 12];
}

// 六合表与计算
export const LIU_HE_PAIRS: readonly ZhiPair[] = [
  { a: '子', b: '丑', label: '子丑' },
  { a: '寅', b: '亥', label: '寅亥' },
  { a: '卯', b: '戌', label: '卯戌' },
  { a: '辰', b: '酉', label: '辰酉' },
  { a: '巳', b: '申', label: '巳申' },
  { a: '午', b: '未', label: '午未' },
];

export function getHeZhi(zhi: DiZhi): DiZhi {
  const idx = DI_ZHI.indexOf(zhi);
  return DI_ZHI[(13 - idx) % 12];
}

// 墓绝表（逐项与 TASK.md 一致）
export const MU_JUE_LIST: readonly MuJueItem[] = [
  {
    element: '木',
    mu: '未',
    muOpenBy: getChongZhi('未'), // 丑
    jue: '申',
    jueHelpedBy: '亥子水生、寅卯帮扶',
    sealLabel: '青木',
    metaphorMu: '收枝入库，暂闭未门',
    metaphorJue: '秋金斩气，枝枯绝根',
    themeColor: '#3B6E60',
    themeSoft: 'rgba(59, 110, 96, 0.12)',
    themeInk: '#244A3F',
  },
  {
    element: '火',
    mu: '戌',
    muOpenBy: getChongZhi('戌'), // 辰
    jue: '亥',
    jueHelpedBy: '寅卯木生、巳午帮扶',
    sealLabel: '朱火',
    metaphorMu: '余烬敛炉，封存于戌',
    metaphorJue: '遇水熄焰，灯尽油枯',
    themeColor: '#A9372B',
    themeSoft: 'rgba(169, 55, 43, 0.12)',
    themeInk: '#782218',
  },
  {
    element: '土',
    mu: '辰',
    muOpenBy: getChongZhi('辰'), // 戌
    jue: '巳',
    jueHelpedBy: '巳午火生、辰戌丑未助',
    sealLabel: '厚土',
    metaphorMu: '归仓藏土，关锁于辰',
    metaphorJue: '水土同宫，绝于巳位',
    themeColor: '#8B6B3E',
    themeSoft: 'rgba(139, 107, 62, 0.14)',
    themeInk: '#5E4523',
  },
  {
    element: '金',
    mu: '丑',
    muOpenBy: getChongZhi('丑'), // 未
    jue: '寅',
    jueHelpedBy: '辰戌丑未生、申酉帮扶',
    sealLabel: '素金',
    metaphorMu: '藏锋入匣，锁于丑库',
    metaphorJue: '寒尽春生，金气绝寅',
    themeColor: '#5B6264',
    themeSoft: 'rgba(91, 98, 100, 0.13)',
    themeInk: '#363C3E',
  },
  {
    element: '水',
    mu: '辰',
    muOpenBy: getChongZhi('辰'), // 戌
    jue: '巳',
    jueHelpedBy: '申酉金生、亥子帮扶',
    sealLabel: '玄水',
    metaphorMu: '蓄水成泽，收归辰库',
    metaphorJue: '夏火蒸涸，泉绝于巳',
    themeColor: '#2E4C5E',
    themeSoft: 'rgba(46, 76, 94, 0.13)',
    themeInk: '#1D3340',
  },
];

// 旺相休囚死算法（按月建地支五行计算）
const STATE_ORDER: readonly { state: WangShuaiState; relation: string; score: number; offset: number; desc: string }[] = [
  { state: '旺', relation: '当令者旺', score: 100, offset: 0, desc: '月令亲临，气势最盛，百事可托' },
  { state: '相', relation: '我生者相', score: 78, offset: 1, desc: '得当令者相生，次旺有后劲' },
  { state: '休', relation: '生我者休', score: 50, offset: 4, desc: '生扶月令后歇息，守成无大过' },
  { state: '囚', relation: '克我者囚', score: 28, offset: 3, desc: '失势受困，如入樊笼难以施展' },
  { state: '死', relation: '我克者死', score: 12, offset: 2, desc: '气衰至极，逢冲易散难有作为' },
];

export function calcWangShuai(monthZhi: DiZhi): WangShuaiItem[] {
  const monthElement = ZHI_TO_WUXING[monthZhi];
  const baseIdx = WU_XING.indexOf(monthElement);
  return STATE_ORDER.map((item) => ({
    element: WU_XING[(baseIdx + item.offset) % 5],
    state: item.state,
    relation: item.relation,
    score: item.score,
    description: item.desc,
  }));
}

// 真空 / 假空 演示定义
export type KongDemoMode = 'vacuum' | 'pseudo';

export interface KongDemoInfo {
  mode: KongDemoMode;
  yaoLabel: string; // 休囚静爻 / 旺相动爻
  badge: string; // 真空 / 假空
  verdict: string; // 严格按任务书文案
  detail: string;
}

export const KONG_DEMO_MAP: Record<KongDemoMode, KongDemoInfo> = {
  vacuum: {
    mode: 'vacuum',
    yaoLabel: '休囚静爻',
    badge: '真空',
    verdict: '真空·指望不上',
    detail: '本就失令无气，又不动不发，再逢旬空，如同灯熄人散，当期难有指望。',
  },
  pseudo: {
    mode: 'pseudo',
    yaoLabel: '旺相动爻',
    badge: '假空',
    verdict: '假空·旺不为空，动不为空',
    detail: '虽暂落空席，但本身旺相或发动有势，只是暂时掉线，出空、填实、冲空即发力。',
  },
};

// 模块四：合冲落在爻上 · 推一把与拉住手
export type YaoCondition = 'wangxiang-jing' | 'xiuqiu-jing' | 'dong' | 'kongpo';
export type HeChongAction = 'idle' | 'chong' | 'he';

export interface YaoConditionMeta {
  id: YaoCondition;
  label: string;
  shortDesc: string;
}

export const YAO_CONDITIONS: readonly YaoConditionMeta[] = [
  { id: 'wangxiang-jing', label: '旺相静爻', shortDesc: '气足未动，蓄势在身' },
  { id: 'xiuqiu-jing', label: '休囚静爻', shortDesc: '失令无力，根基单薄' },
  { id: 'dong', label: '动爻', shortDesc: '已然发动，势在奔行' },
  { id: 'kongpo', label: '空破爻', shortDesc: '掉线或受损，待填待救' },
];

export interface HeChongOutcome {
  condition: YaoCondition;
  action: 'chong' | 'he';
  resultTitle: string;
  verdict: string;
  tone: 'positive' | 'negative' | 'warning' | 'neutral';
  detail: string;
  isCoreCase: boolean; // 是否为任务书四个核心例证
}

export const HE_CHONG_OUTCOMES: Record<YaoCondition, Record<'chong' | 'he', HeChongOutcome>> = {
  'wangxiang-jing': {
    chong: {
      condition: 'wangxiang-jing',
      action: 'chong',
      resultTitle: '暗动',
      verdict: '暗动，被撞醒暗中发力',
      tone: 'positive',
      detail: '旺相静爻本有底气，日辰一推（冲），犹如敲醒沉睡之力，暗中发动生克它爻。',
      isCoreCase: true,
    },
    he: {
      condition: 'wangxiang-jing',
      action: 'he',
      resultTitle: '合起',
      verdict: '合起，得手牵引待时而动',
      tone: 'neutral',
      detail: '旺相静爻逢合，并非束缚，而是有伴呼应、气脉更聚，待冲或逢值便能施展。',
      isCoreCase: false,
    },
  },
  'xiuqiu-jing': {
    chong: {
      condition: 'xiuqiu-jing',
      action: 'chong',
      resultTitle: '冲散',
      verdict: '冲散，日破无用',
      tone: 'negative',
      detail: '休囚静爻根基虚浮，经不起日辰猛推，一冲便散架成日破，当下使不上劲。',
      isCoreCase: true,
    },
    he: {
      condition: 'xiuqiu-jing',
      action: 'he',
      resultTitle: '合扶 / 羁绊',
      verdict: '拉住稳住，生合则得助',
      tone: 'neutral',
      detail: '休囚静爻无力独行，若逢生合可暂缓衰势；若逢克合则更受牵制，需待帮扶。',
      isCoreCase: false,
    },
  },
  dong: {
    chong: {
      condition: 'dong',
      action: 'chong',
      resultTitle: '逢冲愈激',
      verdict: '动爻逢冲，事更急迫',
      tone: 'warning',
      detail: '已动之爻再被推一把，节奏陡然加快；旺相者愈冲愈烈，衰弱者仍防冲散。',
      isCoreCase: false,
    },
    he: {
      condition: 'dong',
      action: 'he',
      resultTitle: '合绊',
      verdict: '合绊，暂时使不上劲',
      tone: 'warning',
      detail: '动爻本欲奔走施力，却被另一支拉住手脚（贪合忘冲/忘克），要待冲开合绊才复动。',
      isCoreCase: true,
    },
  },
  kongpo: {
    chong: {
      condition: 'kongpo',
      action: 'chong',
      resultTitle: '空破逢冲',
      verdict: '雪上加霜，需分真假',
      tone: 'negative',
      detail: '真空、真破之爻再受对冲更为散乱；若属假空旺相，则「冲空即实」反成应期。',
      isCoreCase: false,
    },
    he: {
      condition: 'kongpo',
      action: 'he',
      resultTitle: '填补解救',
      verdict: '填补解救',
      tone: 'positive',
      detail: '空亡缺席或月破地基碎裂，逢合如同伸手拉回、补齐缺口，往往能解燃眉之急。',
      isCoreCase: true,
    },
  },
};
