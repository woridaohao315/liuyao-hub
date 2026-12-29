import {
  BRANCH_WX,
  PALACE_GUA_NAMES,
  PALACE_ORDER,
  SHI_POS_BY_STEP,
  STEP_NAMES,
  TRIGRAMS,
  WX_KE,
  WX_SHENG,
  YAO_POS_NAMES,
  YAO_SHORT_NAMES,
  type DiZhi,
  type TrigramInfo,
  type TrigramName,
  type WuXing,
} from './data';

export interface LiuqinInfo {
  name: '兄弟' | '父母' | '子孙' | '官鬼' | '妻财';
  rel: '同我' | '生我' | '我生' | '克我' | '我克';
  kind: 'same' | 'sheng' | 'ke';
  formula: string;
}

export interface AssembledYao {
  index: number;
  pos: number;
  posName: string;
  shortName: string;
  isInner: boolean;
  value: number; // 1=阳 0=阴
  branch: DiZhi;
  wx: WuXing;
  liuqin: LiuqinInfo['name'];
  liuqinRel: LiuqinInfo['rel'];
  liuqinKind: LiuqinInfo['kind'];
  liuqinFormula: string;
  isShi: boolean;
  isYing: boolean;
  isChangedThisStep: boolean;
  isDiffFromBase: boolean;
}

export interface GuaInfo {
  palace: TrigramName;
  palaceWx: WuXing;
  step: number;
  stepName: string;
  name: string;
  key: string;
  lines: number[];
  innerName: TrigramName;
  outerName: TrigramName;
  innerSymbol: string;
  outerSymbol: string;
  innerImage: string;
  outerImage: string;
  shiPos: number;
  yingPos: number;
  changedIdx: number[];
  diffFromBase: boolean[];
  branches: DiZhi[];
  yaos: AssembledYao[];
}

const LINES_TO_TRIGRAM: Record<string, TrigramName> = {};
(Object.values(TRIGRAMS) as TrigramInfo[]).forEach((t) => {
  LINES_TO_TRIGRAM[t.lines.join('')] = t.name;
});

export function getTrigramByLines(lines3: readonly number[]): TrigramInfo {
  const key = lines3.join('');
  const name = LINES_TO_TRIGRAM[key];
  if (!name) throw new Error(`无效的三爻组合: ${key}`);
  return TRIGRAMS[name];
}

export function getLiuqin(palaceWx: WuXing, yaoWx: WuXing): LiuqinInfo {
  if (palaceWx === yaoWx) {
    return { name: '兄弟', rel: '同我', kind: 'same', formula: `${yaoWx}同${palaceWx}` };
  }
  if (WX_SHENG[yaoWx] === palaceWx) {
    return { name: '父母', rel: '生我', kind: 'sheng', formula: `${yaoWx}生${palaceWx}` };
  }
  if (WX_SHENG[palaceWx] === yaoWx) {
    return { name: '子孙', rel: '我生', kind: 'sheng', formula: `${palaceWx}生${yaoWx}` };
  }
  if (WX_KE[yaoWx] === palaceWx) {
    return { name: '官鬼', rel: '克我', kind: 'ke', formula: `${yaoWx}克${palaceWx}` };
  }
  if (WX_KE[palaceWx] === yaoWx) {
    return { name: '妻财', rel: '我克', kind: 'ke', formula: `${palaceWx}克${yaoWx}` };
  }
  throw new Error(`无法判断六亲关系: ${palaceWx}, ${yaoWx}`);
}

export function generatePalace(palaceName: TrigramName): GuaInfo[] {
  const baseTri = TRIGRAMS[palaceName];
  const baseLines = baseTri.lines.concat(baseTri.lines);
  const names = PALACE_GUA_NAMES[palaceName];
  const result: GuaInfo[] = [];
  let current = baseLines.slice();

  for (let step = 0; step < 8; step++) {
    let changedIdx: number[] = [];
    if (step === 0) {
      current = baseLines.slice();
    } else if (step >= 1 && step <= 5) {
      const idx = step - 1;
      current = current.slice();
      current[idx] = current[idx] ^ 1;
      changedIdx = [idx];
    } else if (step === 6) {
      current = current.slice();
      current[3] = current[3] ^ 1;
      changedIdx = [3];
    } else {
      current = current.slice();
      changedIdx = [0, 1, 2];
      current[0] = baseLines[0];
      current[1] = baseLines[1];
      current[2] = baseLines[2];
    }

    const innerTri = getTrigramByLines(current.slice(0, 3));
    const outerTri = getTrigramByLines(current.slice(3, 6));
    const branches: DiZhi[] = innerTri.inner.concat(outerTri.outer);
    const shiPos = SHI_POS_BY_STEP[step];
    const yingPos = ((shiPos - 1 + 3) % 6) + 1;
    const diffFromBase = current.map((v, i) => v !== baseLines[i]);

    const yaos: AssembledYao[] = current.map((val, i) => {
      const branch = branches[i];
      const wx = BRANCH_WX[branch];
      const lq = getLiuqin(baseTri.wx, wx);
      return {
        index: i,
        pos: i + 1,
        posName: YAO_POS_NAMES[i],
        shortName: YAO_SHORT_NAMES[i],
        isInner: i < 3,
        value: val,
        branch,
        wx,
        liuqin: lq.name,
        liuqinRel: lq.rel,
        liuqinKind: lq.kind,
        liuqinFormula: lq.formula,
        isShi: i + 1 === shiPos,
        isYing: i + 1 === yingPos,
        isChangedThisStep: changedIdx.includes(i),
        isDiffFromBase: diffFromBase[i],
      };
    });

    result.push({
      palace: palaceName,
      palaceWx: baseTri.wx,
      step,
      stepName: STEP_NAMES[step],
      name: names[step],
      key: current.join(''),
      lines: current.slice(),
      innerName: innerTri.name,
      outerName: outerTri.name,
      innerSymbol: innerTri.symbol,
      outerSymbol: outerTri.symbol,
      innerImage: innerTri.image,
      outerImage: outerTri.image,
      shiPos,
      yingPos,
      changedIdx,
      diffFromBase,
      branches,
      yaos,
    });
  }
  return result;
}

export function generateAll64() {
  const byPalace = {} as Record<TrigramName, GuaInfo[]>;
  const list: GuaInfo[] = [];
  const byName: Record<string, GuaInfo> = {};
  for (const p of PALACE_ORDER) {
    const group = generatePalace(p);
    byPalace[p] = group;
    for (const g of group) {
      list.push(g);
      byName[g.name] = g;
    }
  }
  return { byPalace, list, byName };
}

export const ALL_GUA = generateAll64();

export interface MiniQuizItem {
  guaName: string;
  question: string;
  options: string[];
  answer: string;
  hint: string;
}

export function buildModelMiniQuiz(): MiniQuizItem[] {
  const targets = ['地山谦', '天地否', '火地晋', '水地比', '地天泰', '天风姤'];
  return targets.map((name, i) => {
    const g = ALL_GUA.byName[name];
    if (i % 2 === 0) {
      return {
        guaName: name,
        question: `「${name}」属哪一宫、第几世？`,
        options: [`${g.palace}宫 · ${g.stepName}`, '乾宫 · 三世', '离宫 · 归魂', '坎宫 · 二世'].filter(
          (v, idx, arr) => arr.indexOf(v) === idx,
        ),
        answer: `${g.palace}宫 · ${g.stepName}`,
        hint: `${name} 上${g.outerName}下${g.innerName}，世在${YAO_POS_NAMES[g.shiPos - 1]}，应在${YAO_POS_NAMES[g.yingPos - 1]}。`,
      };
    }
    const yao = g.yaos[g.shiPos - 1];
    return {
      guaName: name,
      question: `「${name}」世爻（${yao.posName}）所纳地支与六亲是？`,
      options: [`${yao.branch}${yao.wx} · ${yao.liuqin}`, '子水 · 兄弟', '午火 · 官鬼', '卯木 · 妻财'].filter(
        (v, idx, arr) => arr.indexOf(v) === idx,
      ),
      answer: `${yao.branch}${yao.wx} · ${yao.liuqin}`,
      hint: `${g.palace}宫属${g.palaceWx}，${yao.branch}属${yao.wx}，${yao.liuqinFormula}为${yao.liuqin}。`,
    };
  });
}
