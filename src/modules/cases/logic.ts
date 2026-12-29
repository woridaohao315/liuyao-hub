import type { DivinationCaseRecord } from '../paipan/types/case.js';
import { runLiuyaoCalculation } from '../paipan/utils/liuyaoService.js';
import { getFourPillarsInfoFromDatetimeLocal } from '../paipan/utils/ganzhiTime.js';
import { STUDY_CASES, type CaseSource, type CaseStudyStatus, type StudyCaseItem } from './data';

export interface StudyCaseFilter {
  source: '' | CaseSource;
  status: '' | CaseStudyStatus;
  keyword: string;
}

export interface ComputedHexSummary {
  hexagramName: string;
  changedHexagramName: string;
  gong: string;
  movingCount: number;
  pillarsSummary: string;
  kongSummary: string;
}

export function filterStudyCases(
  cases: readonly StudyCaseItem[],
  filter: StudyCaseFilter,
): StudyCaseItem[] {
  const kw = filter.keyword.trim().toLowerCase();
  return cases.filter((item) => {
    if (filter.source && item.source !== filter.source) return false;
    if (filter.status && item.status !== filter.status) return false;
    if (kw) {
      const hay = [
        item.code,
        item.question,
        item.source,
        item.status,
        item.yongShen,
        item.chapter ?? '',
        item.category ?? '',
        item.timeNote ?? '',
        item.originalText ?? '',
        item.outcome ?? '',
        item.verdict,
        item.commentary,
        ...item.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });
}

export function getStudyCaseStats(cases: readonly StudyCaseItem[]) {
  const bySource: Record<CaseSource, number> = { 自断练习: 0, 增删卜易: 0 };
  const byStatus: Record<CaseStudyStatus, number> = { 待验: 0, 已验: 0, 研读: 0 };
  for (const c of cases) {
    bySource[c.source] += 1;
    byStatus[c.status] += 1;
  }
  return { total: cases.length, bySource, byStatus };
}

/**
 * 调用排盘模块核心算法计算完整盘面记录（只读，不接触 IndexedDB）
 */
export async function computeStudyCaseRecord(item: StudyCaseItem): Promise<DivinationCaseRecord> {
  const { result, yongShenNote } = await runLiuyaoCalculation({
    question: item.question,
    date: item.castDate,
    method: 'manual',
    yaoValues: [...item.yaoValues],
    yongShenChoice: item.yongShen,
  });

  return {
    id: item.id,
    createdAt: `${item.castDate}:00.000Z`,
    updatedAt: `${item.castDate}:00.000Z`,
    castDate: item.castDate,
    question: item.question,
    method: 'manual',
    yaoValues: [...item.yaoValues],
    coinSkin: 'qianlong',
    hexagramName: result.hexagramName,
    changedHexagramName: result.changedHexagramName || '',
    yongShenChoice: item.yongShen,
    yongShenNote,
    snapshot: result,
    notes: item.commentary,
    verification: item.status === '已验' ? 'verified' : 'pending',
    isSample: true,
  };
}

export async function computeAllHexSummaries(
  cases: readonly StudyCaseItem[] = STUDY_CASES,
): Promise<Record<string, ComputedHexSummary>> {
  const entries = await Promise.all(
    cases.map(async (item) => {
      const rec = await computeStudyCaseRecord(item);
      const pz = getFourPillarsInfoFromDatetimeLocal(item.castDate);
      const summary: ComputedHexSummary = {
        hexagramName: rec.hexagramName,
        changedHexagramName: rec.changedHexagramName,
        gong: rec.snapshot.hexagramGong,
        movingCount: item.yaoValues.filter((v) => v === 6 || v === 9).length,
        pillarsSummary: pz ? `${pz.year} ${pz.month} ${pz.day} ${pz.hour}` : '',
        kongSummary: pz ? pz.kongSummary : '',
      };
      return [item.id, summary] as const;
    }),
  );
  return Object.fromEntries(entries);
}
