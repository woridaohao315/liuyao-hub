import { describe, expect, it } from 'vitest';
import { GUA_CI, HEXAGRAMS } from '../src/modules/paipan/core/data/hexagrams.js';
import { buildSampleFirstCase } from '../src/modules/paipan/data/seedCase.js';
import { runLiuyaoCalculation } from '../src/modules/paipan/utils/liuyaoService.js';
import {
  GUA_PLAIN_HINTS,
  JIAOSHI_YILIN_COUNT,
  SHEN_SHA_RULES,
} from '../src/modules/jiexi/data.js';
import {
  buildFullAnalysisReport,
  computePowerLedger,
  computeShenShaAnalysis,
  computeYingQiCalendar,
  getShortHexagramName,
  lookupJiaoshiYilin,
} from '../src/modules/jiexi/logic.js';

describe('完整解析模块（jiexi）单元测试', () => {
  it('首卦回归：地山谦→地风升 七块齐全且力量账与排盘定性一致', async () => {
    const sample = await buildSampleFirstCase();
    const report = buildFullAnalysisReport(sample.snapshot, sample.castDate);

    // 1. 先看三处
    expect(report.threePoints).toHaveLength(3);
    expect(report.threePoints.map((p) => p.title)).toEqual(['用神旺衰', '世应生克', '动爻变化']);
    expect(report.threePoints[0].conclusion).toContain('父母');
    expect(report.threePoints[1].basis).toContain('世爻');
    expect(report.threePoints[2].basis).toContain('回头克');

    // 2. 力量账可追溯（各项之和严格等于 totalScore）且与排盘「有气」一致
    const sum = report.powerLedger.items.reduce((acc, item) => acc + item.delta, 0);
    expect(report.powerLedger.totalScore).toBe(sum);
    expect(report.powerLedger.naJia).toBe('丑');
    expect(report.powerLedger.coreStrengthLabel).toBe('有气');
    expect(report.powerLedger.totalScore).toBeGreaterThanOrEqual(2);
    expect(['强', '偏强']).toContain(report.powerLedger.grade);

    // 3. 神煞九项齐全
    expect(report.shenSha.hits).toHaveLength(9);
    const tianYi = report.shenSha.hits.find((h) => h.rule.id === 'tianyi');
    expect(tianYi?.targetBranches).toEqual(['亥', '酉']);
    expect(tianYi?.hitsShiYao).toBe(true); // 五爻亥水为世爻

    // 4. 飞伏：主用神父母明现，同时列出缺亲伏神妻财卯木
    expect(report.feiFu.yongShenIsHidden).toBe(false);
    expect(report.feiFu.allHiddenLines.some((l) => l.fuLiuQin === '妻财' && l.fuNaJia === '卯')).toBe(true);

    // 5. 卦辞爻辞
    expect(report.classics.mainName).toBe('地山谦');
    expect(report.classics.changedName).toBe('地风升');
    expect(report.classics.mainGuaCi).toBe(GUA_CI['地山谦']);
    expect(report.classics.movingYaoEntries).toHaveLength(1);
    expect(report.classics.movingYaoEntries[0].position).toBe(2);

    // 6. 焦氏易林：谦之升已收录公版原文
    expect(report.yilin.found).toBe(true);
    expect(report.yilin.key).toBe('谦之升');
    expect(report.yilin.entry?.original).toContain('十窍龙身');

    // 7. 应期日历：30 天且包含冲开合住（未/午）与用神值日（丑）
    expect(report.yingQiDays).toHaveLength(30);
    expect(report.yingQiDays[0].dateStr).toBe('2026-12-28');
    expect(report.yingQiDays[0].isCastDay).toBe(true);
    const hasWeiChongHe = report.yingQiDays.some(
      (d) => d.dayZhi === '未' && d.tags.some((t) => t.type === 'chonghe'),
    );
    const hasWuChongZi = report.yingQiDays.some(
      (d) => d.dayZhi === '午' && d.tags.some((t) => t.type === 'chonghe'),
    );
    const hasChouZhiRi = report.yingQiDays.some(
      (d) => d.dayZhi === '丑' && d.tags.some((t) => t.type === 'zhiri'),
    );
    expect(hasWeiChongHe).toBe(true);
    expect(hasWuChongZi).toBe(true);
    expect(hasChouZhiRi).toBe(true);
  });

  it('力量账用例二：强/旺相用神（乾为天静卦，寅月卯日兄弟申金或子月亥水测旺）', async () => {
    // 2026-12-28 子月子日，乾为天静卦（初爻子水子孙，临月建+临日辰）
    const { result } = await runLiuyaoCalculation({
      question: '测试临月建临日辰之旺相用神',
      date: '2026-12-28T12:00',
      method: 'manual',
      yaoValues: [7, 7, 7, 7, 7, 7],
      yongShenChoice: '子孙',
    });
    const ledger = computePowerLedger(result);
    const sum = ledger.items.reduce((acc, i) => acc + i.delta, 0);
    expect(ledger.totalScore).toBe(sum);
    expect(ledger.naJia).toBe('子');
    expect(ledger.totalScore).toBeGreaterThanOrEqual(5);
    expect(ledger.grade).toBe('强');
  });

  it('力量账用例三：弱/受制用神（午火官鬼在子月子日逢月破且化回头克）', async () => {
    const sample = await buildSampleFirstCase();
    // 切换为同一盘取「官鬼」（二爻午火，月破+死地+日冲+化回头克）
    const { result } = await runLiuyaoCalculation({
      question: '测试月破受克之用神',
      date: sample.castDate,
      method: 'manual',
      yaoValues: sample.yaoValues,
      yongShenChoice: '官鬼',
    });
    const ledger = computePowerLedger(result);
    const sum = ledger.items.reduce((acc, i) => acc + i.delta, 0);
    expect(ledger.totalScore).toBe(sum);
    expect(ledger.naJia).toBe('午');
    expect(ledger.totalScore).toBeLessThanOrEqual(-5);
    expect(ledger.grade).toBe('弱');
  });

  it('飞伏与伏藏用神：地山谦取「妻财」时走伏神路径并计算飞伏生克', async () => {
    const sample = await buildSampleFirstCase();
    const { result } = await runLiuyaoCalculation({
      question: '测试用神伏藏',
      date: sample.castDate,
      method: 'manual',
      yaoValues: sample.yaoValues,
      yongShenChoice: '妻财',
    });
    const report = buildFullAnalysisReport(result, sample.castDate);
    expect(report.feiFu.yongShenIsHidden).toBe(true);
    expect(report.feiFu.primaryFuShen?.fuLiuQin).toBe('妻财');
    expect(report.feiFu.primaryFuShen?.fuNaJia).toBe('卯');
    expect(report.feiFu.primaryFuShen?.relation).toBe('伏生飞');
    expect(report.powerLedger.items.some((i) => i.category === '飞伏')).toBe(true);
    expect(report.threePoints[2].conclusion).toContain('飞神');
    expect(report.threePoints[2].conclusion).not.toContain('用神独发');
  });

  it('神煞 9 项查表准确性（丙子日 / 甲戌日跨干支核验）', async () => {
    expect(SHEN_SHA_RULES).toHaveLength(9);
    const sample = await buildSampleFirstCase(); // 丙子日
    const ss = computeShenShaAnalysis(sample.snapshot);
    const byId = Object.fromEntries(ss.hits.map((h) => [h.rule.id, h.targetBranches]));
    expect(byId.tianyi).toEqual(['亥', '酉']);
    expect(byId.lushen).toEqual(['巳']);
    expect(byId.yangren).toEqual(['午']);
    expect(byId.yima).toEqual(['寅']);
    expect(byId.taohua).toEqual(['酉']);
    expect(byId.huagai).toEqual(['辰']);
    expect(byId.jiangxing).toEqual(['子']);
    expect(byId.jiesha).toEqual(['巳']);
    expect(byId.zaisha).toEqual(['午']);

    // 另一干支抽检：庚午日（2026-12-22 为庚午日）
    const { result } = await runLiuyaoCalculation({
      question: '神煞另一干支抽检',
      date: '2026-12-22T12:00',
      method: 'manual',
      yaoValues: [7, 7, 7, 7, 7, 7],
      yongShenChoice: '世爻',
    });
    const ss2 = computeShenShaAnalysis(result);
    const byId2 = Object.fromEntries(ss2.hits.map((h) => [h.rule.id, h.targetBranches]));
    expect(ss2.dayGan).toBe('庚');
    expect(ss2.dayZhi).toBe('午');
    expect(byId2.tianyi).toEqual(['丑', '未']);
    expect(byId2.lushen).toEqual(['申']);
    expect(byId2.yangren).toEqual(['酉']);
    expect(byId2.yima).toEqual(['申']);
    expect(byId2.taohua).toEqual(['卯']);
    expect(byId2.huagai).toEqual(['戌']);
    expect(byId2.jiangxing).toEqual(['午']);
    expect(byId2.jiesha).toEqual(['亥']);
    expect(byId2.zaisha).toEqual(['子']);
  });

  it('应期规则：旬空用神在未来 30 天内必标「填实出空」与「冲空则实」', async () => {
    // 2026-12-28 甲戌旬空申酉；地山谦取「兄弟」（三爻申金真空）
    const sample = await buildSampleFirstCase();
    const { result } = await runLiuyaoCalculation({
      question: '测试旬空应期',
      date: sample.castDate,
      method: 'manual',
      yaoValues: sample.yaoValues,
      yongShenChoice: '兄弟',
    });
    const days = computeYingQiCalendar(result, sample.castDate, 30);
    expect(days).toHaveLength(30);
    expect(days.some((d) => d.tags.some((t) => t.type === 'tianshi'))).toBe(true);
    expect(days.some((d) => d.tags.some((t) => t.type === 'chongkong'))).toBe(true);
  });

  it('64 卦白话提示齐全 & 焦氏易林查询结构（未收录不编造）', () => {
    expect(HEXAGRAMS).toHaveLength(64);
    for (const h of HEXAGRAMS) {
      expect(GUA_CI[h.name]).toBeTruthy();
      expect(GUA_PLAIN_HINTS[h.name]).toBeTruthy();
    }
    expect(getShortHexagramName('地山谦')).toBe('谦');
    expect(getShortHexagramName('乾为天')).toBe('乾');
    expect(getShortHexagramName('风天小畜')).toBe('小畜');
    expect(JIAOSHI_YILIN_COUNT).toBeGreaterThanOrEqual(60);

    const hit = lookupJiaoshiYilin('地山谦', '地风升');
    expect(hit.found).toBe(true);
    expect(hit.entry?.original.length).toBeGreaterThan(8);

    const miss = lookupJiaoshiYilin('水泽节', '火山旅');
    expect(miss.found).toBe(false);
    expect(miss.entry).toBeNull();
    expect(miss.message).toContain('待分批补录');
  });
});
