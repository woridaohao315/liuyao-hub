import { describe, expect, it } from 'vitest';
import {
  DI_ZHI,
  HE_CHONG_OUTCOMES,
  KONG_DEMO_MAP,
  LIU_CHONG_PAIRS,
  LIU_HE_PAIRS,
  MU_JUE_LIST,
  SIXTY_JIA_ZI,
  WU_XING,
  XUN_LIST,
  ZHI_TO_WUXING,
  calcWangShuai,
  findXunByDayName,
  generateSixtyJiaZi,
  getChongZhi,
  getHeZhi,
  type DiZhi,
  type WuXing,
} from '../src/modules/wangshuai/data/liuyao';

describe('六十甲子生成算法', () => {
  it('共生成 60 个不重复干支，首为甲子，末为癸亥', () => {
    const list = generateSixtyJiaZi();
    expect(list).toHaveLength(60);
    expect(new Set(list.map((d) => d.name)).size).toBe(60);
    expect(list[0].name).toBe('甲子');
    expect(list[59].name).toBe('癸亥');
  });

  it('甲戌旬包含 2026-12-28 丙子与 2026-12-29 丁丑', () => {
    const bingZi = findXunByDayName('丙子');
    const dingChou = findXunByDayName('丁丑');
    expect(bingZi?.name).toBe('甲戌旬');
    expect(dingChou?.name).toBe('甲戌旬');
    expect(dingChou?.kongWang).toEqual(['申', '酉']);
  });
});

describe('六旬空亡表（与 TASK.md 逐项一致）', () => {
  const expected: Array<{ name: string; range: string; kong: [DiZhi, DiZhi] }> = [
    { name: '甲子旬', range: '甲子~癸酉', kong: ['戌', '亥'] },
    { name: '甲戌旬', range: '甲戌~癸未', kong: ['申', '酉'] },
    { name: '甲申旬', range: '甲申~癸巳', kong: ['午', '未'] },
    { name: '甲午旬', range: '甲午~癸卯', kong: ['辰', '巳'] },
    { name: '甲辰旬', range: '甲辰~癸丑', kong: ['寅', '卯'] },
    { name: '甲寅旬', range: '甲寅~癸亥', kong: ['子', '丑'] },
  ];

  it('包含完整六旬，每旬 10 日且空亡两支准确', () => {
    expect(XUN_LIST).toHaveLength(6);
    expected.forEach((exp, idx) => {
      const xun = XUN_LIST[idx];
      expect(xun.name).toBe(exp.name);
      expect(xun.rangeLabel).toBe(exp.range);
      expect(xun.days).toHaveLength(10);
      expect(xun.kongWang).toEqual(exp.kong);
      // 确认空亡两支不在该旬十日地支中
      const presentZhi = new Set(xun.days.map((d) => d.zhi));
      expect(presentZhi.size).toBe(10);
      expect(presentZhi.has(exp.kong[0])).toBe(false);
      expect(presentZhi.has(exp.kong[1])).toBe(false);
    });
    expect(SIXTY_JIA_ZI.length).toBe(60);
  });
});

describe('六冲与六合表（与 TASK.md 逐项一致）', () => {
  const expectedChong: Array<[DiZhi, DiZhi]> = [
    ['子', '午'],
    ['丑', '未'],
    ['寅', '申'],
    ['卯', '酉'],
    ['辰', '戌'],
    ['巳', '亥'],
  ];

  const expectedHe: Array<[DiZhi, DiZhi]> = [
    ['子', '丑'],
    ['寅', '亥'],
    ['卯', '戌'],
    ['辰', '酉'],
    ['巳', '申'],
    ['午', '未'],
  ];

  it('六冲表与对冲函数双向一致', () => {
    expect(LIU_CHONG_PAIRS.map((p) => [p.a, p.b])).toEqual(expectedChong);
    expectedChong.forEach(([a, b]) => {
      expect(getChongZhi(a)).toBe(b);
      expect(getChongZhi(b)).toBe(a);
    });
    expect(getChongZhi('子')).toBe('午');
  });

  it('六合表与相合函数双向一致', () => {
    expect(LIU_HE_PAIRS.map((p) => [p.a, p.b])).toEqual(expectedHe);
    expectedHe.forEach(([a, b]) => {
      expect(getHeZhi(a)).toBe(b);
      expect(getHeZhi(b)).toBe(a);
    });
  });
});

describe('墓绝表（与 TASK.md 逐项一致）', () => {
  const expectedMuJue: Array<{ element: WuXing; mu: DiZhi; jue: DiZhi; openBy: DiZhi }> = [
    { element: '木', mu: '未', jue: '申', openBy: '丑' },
    { element: '火', mu: '戌', jue: '亥', openBy: '辰' },
    { element: '土', mu: '辰', jue: '巳', openBy: '戌' },
    { element: '金', mu: '丑', jue: '寅', openBy: '未' },
    { element: '水', mu: '辰', jue: '巳', openBy: '戌' },
  ];

  it('五行墓库、绝地与冲墓开库地支完全匹配', () => {
    expect(MU_JUE_LIST).toHaveLength(5);
    expectedMuJue.forEach((exp, idx) => {
      const item = MU_JUE_LIST[idx];
      expect(item.element).toBe(exp.element);
      expect(item.mu).toBe(exp.mu);
      expect(item.jue).toBe(exp.jue);
      expect(item.muOpenBy).toBe(exp.openBy);
    });
  });
});

describe('旺相休囚死算法（覆盖全部十二月建）', () => {
  const expectedByElement: Record<WuXing, Record<'旺' | '相' | '休' | '囚' | '死', WuXing>> = {
    木: { 旺: '木', 相: '火', 休: '水', 囚: '金', 死: '土' },
    火: { 旺: '火', 相: '土', 休: '木', 囚: '水', 死: '金' },
    土: { 旺: '土', 相: '金', 休: '火', 囚: '木', 死: '水' },
    金: { 旺: '金', 相: '水', 休: '土', 囚: '火', 死: '木' },
    水: { 旺: '水', 相: '木', 休: '金', 囚: '土', 死: '火' },
  };

  it('子月水旺、木相、金休、土囚、火死', () => {
    const map = Object.fromEntries(calcWangShuai('子').map((i) => [i.state, i.element]));
    expect(map).toEqual({
      旺: '水',
      相: '木',
      休: '金',
      囚: '土',
      死: '火',
    });
  });

  it('全部十二个月建均产出完整五星五态且符合生克规则', () => {
    expect(DI_ZHI).toHaveLength(12);
    DI_ZHI.forEach((monthZhi) => {
      const result = calcWangShuai(monthZhi);
      expect(result).toHaveLength(5);
      // 五行齐全不重复
      expect(new Set(result.map((r) => r.element)).size).toBe(5);
      WU_XING.forEach((wx) => {
        expect(result.some((r) => r.element === wx)).toBe(true);
      });
      // 状态值严格吻合
      const expectedMap = expectedByElement[ZHI_TO_WUXING[monthZhi]];
      result.forEach((item) => {
        expect(item.element).toBe(expectedMap[item.state]);
      });
    });
  });
});

describe('真空假空与合冲落在爻上核心判语', () => {
  it('真空假空文案严格对应任务书', () => {
    expect(KONG_DEMO_MAP.vacuum.verdict).toBe('真空·指望不上');
    expect(KONG_DEMO_MAP.pseudo.verdict).toBe('假空·旺不为空，动不为空');
  });

  it('四个合冲核心例证准确', () => {
    expect(HE_CHONG_OUTCOMES['wangxiang-jing'].chong.verdict).toBe('暗动，被撞醒暗中发力');
    expect(HE_CHONG_OUTCOMES['xiuqiu-jing'].chong.verdict).toBe('冲散，日破无用');
    expect(HE_CHONG_OUTCOMES['dong'].he.verdict).toBe('合绊，暂时使不上劲');
    expect(HE_CHONG_OUTCOMES['kongpo'].he.verdict).toBe('填补解救');
  });
});
