export type TrigramName = '乾' | '兑' | '离' | '震' | '巽' | '坎' | '艮' | '坤';
export type WuXing = '木' | '火' | '土' | '金' | '水';
export type DiZhi = '子' | '丑' | '寅' | '卯' | '辰' | '巳' | '午' | '未' | '申' | '酉' | '戌' | '亥';
export type YinYang = '阳' | '阴';

export interface TrigramInfo {
  name: TrigramName;
  symbol: string;
  wx: WuXing;
  nature: YinYang;
  direction: '顺' | '逆';
  lines: [number, number, number];
  inner: [DiZhi, DiZhi, DiZhi];
  outer: [DiZhi, DiZhi, DiZhi];
  image: string;
}

export const YAO_POS_NAMES = ["初爻","二爻","三爻","四爻","五爻","上爻"] as const;
export const YAO_SHORT_NAMES = ["初","二","三","四","五","上"] as const;
export const STEP_NAMES = ["本宫","一世","二世","三世","四世","五世","游魂","归魂"] as const;
export const SHI_POS_BY_STEP: readonly number[] = [6,1,2,3,4,5,4,3];

export const TRIGRAMS: Record<TrigramName, TrigramInfo> = {
  "乾": {
    "name": "乾",
    "symbol": "☰",
    "wx": "金",
    "nature": "阳",
    "direction": "顺",
    "lines": [
      1,
      1,
      1
    ],
    "inner": [
      "子",
      "寅",
      "辰"
    ],
    "outer": [
      "午",
      "申",
      "戌"
    ],
    "image": "天"
  },
  "兑": {
    "name": "兑",
    "symbol": "☱",
    "wx": "金",
    "nature": "阴",
    "direction": "逆",
    "lines": [
      1,
      1,
      0
    ],
    "inner": [
      "巳",
      "卯",
      "丑"
    ],
    "outer": [
      "亥",
      "酉",
      "未"
    ],
    "image": "泽"
  },
  "离": {
    "name": "离",
    "symbol": "☲",
    "wx": "火",
    "nature": "阴",
    "direction": "逆",
    "lines": [
      1,
      0,
      1
    ],
    "inner": [
      "卯",
      "丑",
      "亥"
    ],
    "outer": [
      "酉",
      "未",
      "巳"
    ],
    "image": "火"
  },
  "震": {
    "name": "震",
    "symbol": "☳",
    "wx": "木",
    "nature": "阳",
    "direction": "顺",
    "lines": [
      1,
      0,
      0
    ],
    "inner": [
      "子",
      "寅",
      "辰"
    ],
    "outer": [
      "午",
      "申",
      "戌"
    ],
    "image": "雷"
  },
  "巽": {
    "name": "巽",
    "symbol": "☴",
    "wx": "木",
    "nature": "阴",
    "direction": "逆",
    "lines": [
      0,
      1,
      1
    ],
    "inner": [
      "丑",
      "亥",
      "酉"
    ],
    "outer": [
      "未",
      "巳",
      "卯"
    ],
    "image": "风"
  },
  "坎": {
    "name": "坎",
    "symbol": "☵",
    "wx": "水",
    "nature": "阳",
    "direction": "顺",
    "lines": [
      0,
      1,
      0
    ],
    "inner": [
      "寅",
      "辰",
      "午"
    ],
    "outer": [
      "申",
      "戌",
      "子"
    ],
    "image": "水"
  },
  "艮": {
    "name": "艮",
    "symbol": "☶",
    "wx": "土",
    "nature": "阳",
    "direction": "顺",
    "lines": [
      0,
      0,
      1
    ],
    "inner": [
      "辰",
      "午",
      "申"
    ],
    "outer": [
      "戌",
      "子",
      "寅"
    ],
    "image": "山"
  },
  "坤": {
    "name": "坤",
    "symbol": "☷",
    "wx": "土",
    "nature": "阴",
    "direction": "逆",
    "lines": [
      0,
      0,
      0
    ],
    "inner": [
      "未",
      "巳",
      "卯"
    ],
    "outer": [
      "丑",
      "亥",
      "酉"
    ],
    "image": "地"
  }
};

export const TRIGRAM_ORDER: readonly TrigramName[] = ["乾","震","坎","艮","坤","巽","离","兑"];
export const PALACE_ORDER: readonly TrigramName[] = ["乾","兑","离","震","巽","坎","艮","坤"];
export const BRANCHES: readonly DiZhi[] = ["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
export const BRANCH_WX: Record<DiZhi, WuXing> = {"子":"水","亥":"水","寅":"木","卯":"木","巳":"火","午":"火","申":"金","酉":"金","辰":"土","戌":"土","丑":"土","未":"土"};
export const BRANCH_YINYANG: Record<DiZhi, YinYang> = {"子":"阳","寅":"阳","辰":"阳","午":"阳","申":"阳","戌":"阳","丑":"阴","卯":"阴","巳":"阴","未":"阴","酉":"阴","亥":"阴"};
export const WX_ORDER: readonly WuXing[] = ["木","火","土","金","水"];
export const WX_SHENG: Record<WuXing, WuXing> = {"木":"火","火":"土","土":"金","金":"水","水":"木"};
export const WX_KE: Record<WuXing, WuXing> = {"木":"土","土":"水","水":"火","火":"金","金":"木"};
export const PALACE_GUA_NAMES: Record<TrigramName, readonly string[]> = {
  "乾": [
    "乾为天",
    "天风姤",
    "天山遁",
    "天地否",
    "风地观",
    "山地剥",
    "火地晋",
    "火天大有"
  ],
  "兑": [
    "兑为泽",
    "泽水困",
    "泽地萃",
    "泽山咸",
    "水山蹇",
    "地山谦",
    "雷山小过",
    "雷泽归妹"
  ],
  "离": [
    "离为火",
    "火山旅",
    "火风鼎",
    "火水未济",
    "山水蒙",
    "风水涣",
    "天水讼",
    "天火同人"
  ],
  "震": [
    "震为雷",
    "雷地豫",
    "雷水解",
    "雷风恒",
    "地风升",
    "水风井",
    "泽风大过",
    "泽雷随"
  ],
  "巽": [
    "巽为风",
    "风天小畜",
    "风火家人",
    "风雷益",
    "天雷无妄",
    "火雷噬嗑",
    "山雷颐",
    "山风蛊"
  ],
  "坎": [
    "坎为水",
    "水泽节",
    "水雷屯",
    "水火既济",
    "泽火革",
    "雷火丰",
    "地火明夷",
    "地水师"
  ],
  "艮": [
    "艮为山",
    "山火贲",
    "山天大畜",
    "山泽损",
    "火泽睽",
    "天泽履",
    "风泽中孚",
    "风山渐"
  ],
  "坤": [
    "坤为地",
    "地雷复",
    "地泽临",
    "地天泰",
    "雷天大壮",
    "泽天夬",
    "水天需",
    "水地比"
  ]
};

export const WX_COLORS: Record<WuXing, { fg: string; bg: string; bd: string }> = {
  木: { fg: '#26784c', bg: '#e5f3ea', bd: '#98cca9' },
  火: { fg: '#c2382e', bg: '#fbeae8', bd: '#e8aea9' },
  土: { fg: '#9c6713', bg: '#f7efe0', bd: '#ddc08a' },
  金: { fg: '#525b64', bg: '#f0f2f4', bd: '#b9c1c9' },
  水: { fg: '#1e62a4', bg: '#e4effa', bd: '#98bce2' },
};
