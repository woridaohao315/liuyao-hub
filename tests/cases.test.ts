import { describe, expect, it } from 'vitest';
import { STUDY_CASES } from '../src/modules/cases/data';
import {
  computeAllHexSummaries,
  filterStudyCases,
  getStudyCaseStats,
} from '../src/modules/cases/logic';

describe('卦例研读模块（cases）数据与筛选', () => {
  it('首批 4 例字段完整且 ID 唯一', () => {
    expect(STUDY_CASES).toHaveLength(4);
    expect(new Set(STUDY_CASES.map((c) => c.id)).size).toBe(4);
    for (const c of STUDY_CASES) {
      expect(c.yaoValues).toHaveLength(6);
      expect(c.verdict.trim().length).toBeGreaterThan(0);
      expect(c.commentary.trim().length).toBeGreaterThan(0);
      expect(c.criteria.trim().length).toBeGreaterThan(0);
      expect(c.tags.length).toBeGreaterThan(0);
    }
    expect(STUDY_CASES[0].verdict).toContain('2027-03-28');
  });

  it('通过排盘核心实时算出的四例卦名全部正确', async () => {
    const map = await computeAllHexSummaries(STUDY_CASES);
    expect(map['case-001'].hexagramName).toBe('地山谦');
    expect(map['case-001'].changedHexagramName).toBe('地风升');
    expect(map['case-002'].hexagramName).toBe('天风姤');
    expect(map['case-002'].changedHexagramName).toBe('雷水解');
    expect(map['case-003'].hexagramName).toBe('山天大畜');
    expect(map['case-003'].changedHexagramName).toBe('');
    expect(map['case-004'].hexagramName).toBe('山风蛊');
    expect(map['case-004'].changedHexagramName).toBe('风天小畜');
  });

  it('来源、状态与关键词筛选及统计准确', () => {
    const stats = getStudyCaseStats(STUDY_CASES);
    expect(stats.total).toBe(4);
    expect(stats.bySource['自断练习']).toBe(4);
    expect(stats.bySource['增删卜易']).toBe(0);
    expect(stats.byStatus['待验']).toBe(4);

    expect(filterStudyCases(STUDY_CASES, { source: '增删卜易', status: '', keyword: '' })).toHaveLength(0);
    expect(filterStudyCases(STUDY_CASES, { source: '自断练习', status: '待验', keyword: '' })).toHaveLength(4);
    const hit = filterStudyCases(STUDY_CASES, { source: '', status: '', keyword: 'A型血' });
    expect(hit).toHaveLength(1);
    expect(hit[0].code).toBe('004');
  });
});
