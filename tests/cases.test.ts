import { describe, expect, it } from 'vitest';
import { STUDY_CASES } from '../src/modules/cases/data';
import {
  computeAllHexSummaries,
  filterStudyCases,
  getStudyCaseStats,
} from '../src/modules/cases/logic';
import { getFourPillarsInfoFromDatetimeLocal } from '../src/modules/paipan/utils/ganzhiTime';

const CLASSIC_EXPECTED: Record<
  string,
  { hexagramName: string; changedHexagramName: string; monthZhi: string; dayGZ: string; category: string }
> = {
  'case-005': { hexagramName: '火天大有', changedHexagramName: '', monthZhi: '寅', dayGZ: '庚戌', category: '求财' },
  'case-006': { hexagramName: '风天小畜', changedHexagramName: '', monthZhi: '未', dayGZ: '庚子', category: '求财' },
  'case-007': { hexagramName: '雷泽归妹', changedHexagramName: '兑为泽', monthZhi: '子', dayGZ: '己丑', category: '求财' },
  'case-008': { hexagramName: '天山遯', changedHexagramName: '天风姤', monthZhi: '申', dayGZ: '戊午', category: '疾病' },
  'case-009': { hexagramName: '泽天夬', changedHexagramName: '雷天大壮', monthZhi: '申', dayGZ: '辛卯', category: '疾病' },
  'case-010': { hexagramName: '泽地萃', changedHexagramName: '天地否', monthZhi: '卯', dayGZ: '癸酉', category: '疾病' },
  'case-011': { hexagramName: '雷风恒', changedHexagramName: '泽风大过', monthZhi: '申', dayGZ: '癸卯', category: '功名/考试' },
  'case-012': { hexagramName: '雷火丰', changedHexagramName: '泽火革', monthZhi: '亥', dayGZ: '丙戌', category: '功名/考试' },
  'case-013': { hexagramName: '离为火', changedHexagramName: '火山旅', monthZhi: '未', dayGZ: '丁巳', category: '婚姻' },
  'case-014': { hexagramName: '雷风恒', changedHexagramName: '火风鼎', monthZhi: '子', dayGZ: '癸酉', category: '婚姻' },
  'case-015': { hexagramName: '乾为天', changedHexagramName: '泽天夬', monthZhi: '辰', dayGZ: '戊子', category: '出行/行人' },
  'case-016': { hexagramName: '地雷复', changedHexagramName: '震为雷', monthZhi: '卯', dayGZ: '己卯', category: '失物或其他' },
};

describe('卦例研读模块（cases）数据与筛选', () => {
  it('共 16 例字段完整且 ID / code 唯一', () => {
    expect(STUDY_CASES).toHaveLength(16);
    expect(new Set(STUDY_CASES.map((c) => c.id)).size).toBe(16);
    expect(new Set(STUDY_CASES.map((c) => c.code)).size).toBe(16);
    for (const c of STUDY_CASES) {
      expect(c.yaoValues).toHaveLength(6);
      expect(c.verdict.trim().length).toBeGreaterThan(0);
      expect(c.commentary.trim().length).toBeGreaterThan(0);
      expect(c.criteria.trim().length).toBeGreaterThan(0);
      expect(c.tags.length).toBeGreaterThan(0);
    }
    expect(STUDY_CASES[0].verdict).toContain('2027-03-28');
  });

  it('通过排盘核心实时算出的原 4 例与新增 12 例卦名全部正确', async () => {
    const map = await computeAllHexSummaries(STUDY_CASES);
    expect(map['case-001'].hexagramName).toBe('地山谦');
    expect(map['case-001'].changedHexagramName).toBe('地风升');
    expect(map['case-002'].hexagramName).toBe('天风姤');
    expect(map['case-002'].changedHexagramName).toBe('雷水解');
    expect(map['case-003'].hexagramName).toBe('山天大畜');
    expect(map['case-003'].changedHexagramName).toBe('');
    expect(map['case-004'].hexagramName).toBe('山风蛊');
    expect(map['case-004'].changedHexagramName).toBe('风天小畜');

    for (const [id, expected] of Object.entries(CLASSIC_EXPECTED)) {
      expect(map[id].hexagramName).toBe(expected.hexagramName);
      expect(map[id].changedHexagramName).toBe(expected.changedHexagramName);
    }
  });

  it('增删卜易 12 例覆盖五类用神、配比准确且拟合干支与原文一致', () => {
    const classics = STUDY_CASES.filter((c) => c.source === '增删卜易');
    expect(classics).toHaveLength(12);

    const yongShenSet = new Set(classics.map((c) => c.yongShen));
    for (const target of ['父母', '官鬼', '妻财', '子孙', '兄弟']) {
      expect(yongShenSet.has(target)).toBe(true);
    }

    const catCounts: Record<string, number> = {};
    for (const c of classics) {
      expect(c.status).toBe('研读');
      expect(c.chapter?.trim().length).toBeGreaterThan(0);
      expect(c.category?.trim().length).toBeGreaterThan(0);
      expect(c.originalText?.trim().length).toBeGreaterThan(0);
      expect(c.outcome?.trim().length).toBeGreaterThan(0);
      expect(c.timeNote).toBeTruthy();

      catCounts[c.category!] = (catCounts[c.category!] ?? 0) + 1;

      const m = c.timeNote!.match(/原文：([寅卯辰巳午未申酉戌亥子丑])月([甲乙丙丁戊己庚辛壬癸][寅卯辰巳午未申酉戌亥子丑])日/);
      expect(m).not.toBeNull();
      const [, monthZhi, dayGZ] = m!;
      const expected = CLASSIC_EXPECTED[c.id];
      expect(monthZhi).toBe(expected.monthZhi);
      expect(dayGZ).toBe(expected.dayGZ);
      expect(c.category).toBe(expected.category);

      const fp = getFourPillarsInfoFromDatetimeLocal(c.castDate);
      expect(fp).not.toBeNull();
      expect(fp!.month[1]).toBe(monthZhi);
      expect(fp!.day).toBe(dayGZ);
    }

    expect(catCounts).toEqual({
      求财: 3,
      疾病: 3,
      '功名/考试': 2,
      婚姻: 2,
      '出行/行人': 1,
      失物或其他: 1,
    });
  });

  it('来源、状态与关键词筛选及统计准确', () => {
    const stats = getStudyCaseStats(STUDY_CASES);
    expect(stats.total).toBe(16);
    expect(stats.bySource['自断练习']).toBe(4);
    expect(stats.bySource['增删卜易']).toBe(12);
    expect(stats.byStatus['待验']).toBe(4);
    expect(stats.byStatus['研读']).toBe(12);

    expect(filterStudyCases(STUDY_CASES, { source: '增删卜易', status: '', keyword: '' })).toHaveLength(12);
    expect(filterStudyCases(STUDY_CASES, { source: '自断练习', status: '待验', keyword: '' })).toHaveLength(4);
    const hit = filterStudyCases(STUDY_CASES, { source: '', status: '', keyword: 'A型血' });
    expect(hit).toHaveLength(1);
    expect(hit[0].code).toBe('004');
    expect(filterStudyCases(STUDY_CASES, { source: '增删卜易', status: '', keyword: '道考' })).toHaveLength(1);
    expect(filterStudyCases(STUDY_CASES, { source: '增删卜易', status: '', keyword: '六合章' })).toHaveLength(1);
  });
});
