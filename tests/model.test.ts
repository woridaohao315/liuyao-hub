import { describe, expect, it } from 'vitest';
import {
  BRANCHES,
  BRANCH_WX,
  BRANCH_YINYANG,
  PALACE_ORDER,
  TRIGRAMS,
  WX_KE,
  WX_SHENG,
} from '../src/modules/model/data';
import { ALL_GUA, buildModelMiniQuiz, generatePalace, getLiuqin } from '../src/modules/model/logic';

describe('装卦模型基础数据与推导', () => {
  it('八卦五行与纳甲阳顺阴逆隔位规律全部正确', () => {
    for (const tri of Object.values(TRIGRAMS)) {
      const step = tri.nature === '阳' ? 2 : 10;
      const seq = tri.inner.concat(tri.outer);
      seq.forEach((b, i) => {
        expect(BRANCH_YINYANG[b]).toBe(tri.nature);
        if (i > 0) {
          const prevIdx = BRANCHES.indexOf(seq[i - 1]);
          const curIdx = BRANCHES.indexOf(b);
          expect((prevIdx + step) % 12).toBe(curIdx);
        }
      });
    }
  });

  it('五行生克闭环与六亲推导正确', () => {
    expect(Object.keys(BRANCH_WX)).toHaveLength(12);
    expect(WX_SHENG.木).toBe('火');
    expect(WX_KE.水).toBe('火');
    expect(getLiuqin('金', '金').name).toBe('兄弟');
    expect(getLiuqin('金', '土').name).toBe('父母');
    expect(getLiuqin('金', '水').name).toBe('子孙');
    expect(getLiuqin('金', '火').name).toBe('官鬼');
    expect(getLiuqin('金', '木').name).toBe('妻财');
  });

  it('八宫 64 卦齐全且世应隔三位准确，地山谦为兑宫五世', () => {
    expect(ALL_GUA.list).toHaveLength(64);
    expect(new Set(ALL_GUA.list.map((g) => g.name)).size).toBe(64);

    const qian = ALL_GUA.byName['地山谦'];
    expect(qian.palace).toBe('兑');
    expect(qian.stepName).toBe('五世');
    expect(qian.shiPos).toBe(5);
    expect(qian.yingPos).toBe(2);
    expect(qian.branches.join('')).toBe('辰午申丑亥酉');

    for (const p of PALACE_ORDER) {
      const group = generatePalace(p);
      expect(group).toHaveLength(8);
      for (const g of group) {
        expect(Math.abs(g.shiPos - g.yingPos)).toBe(3);
      }
    }
  });

  it('装卦小测验题均可正确作答', () => {
    const items = buildModelMiniQuiz();
    expect(items.length).toBeGreaterThanOrEqual(4);
    for (const it of items) {
      expect(it.options).toContain(it.answer);
    }
  });
});
