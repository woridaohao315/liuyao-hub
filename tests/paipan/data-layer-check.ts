import {
  buildExportPayload,
  computeCaseStats,
  filterCases,
  mergeImportedCases,
  parseImportJson,
} from '../../src/modules/paipan/data/caseRepo.js';
import { buildSampleFirstCase } from '../../src/modules/paipan/data/seedCase.js';
import { COIN_SKINS } from '../../src/modules/paipan/data/coinSkins.js';
import { runLiuyaoCalculation } from '../../src/modules/paipan/utils/liuyaoService.js';

function eq(actual: unknown, expected: unknown, label: string) {
  if (actual !== expected) {
    throw new Error(`FAIL ${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
  console.log(`ok ${label} = ${JSON.stringify(actual)}`);
}

// 1) 四款铜钱皮肤校验
eq(COIN_SKINS.length, 4, '铜钱皮肤数量');
eq(COIN_SKINS.map((s) => s.id).join(','), 'qianlong,kaiyuan,kangxi,xuantie', '四款铜钱皮肤ID');
eq(COIN_SKINS[3].chars, null, '玄铁皮肤素面无字');

// 2) 预置首卦示例构建校验
const sample = await buildSampleFirstCase();
eq(sample.hexagramName, '地山谦', '示例首卦本卦');
eq(sample.changedHexagramName, '地风升', '示例首卦变卦');
eq(sample.yongShenChoice, '父母', '示例首卦用神');
eq(sample.isSample, true, '示例标记');
eq(sample.snapshot.fullYaos.length, 6, '示例快照含六爻');

// 3) 构造第二条卦例用于筛选、统计、导出导入合并去重
const calc2 = await runLiuyaoCalculation({
  question: '本周项目交付顺利吗',
  yongShenChoice: '妻财',
  date: '2026-12-29T10:00',
  method: 'manual',
  yaoValues: [7, 7, 7, 7, 7, 7],
});
const case2 = {
  ...sample,
  id: 'case_test_2',
  createdAt: '2026-12-29T10:00:00.000Z',
  updatedAt: '2026-12-29T10:00:00.000Z',
  castDate: '2026-12-29T10:00',
  question: '本周项目交付顺利吗',
  yaoValues: [7, 7, 7, 7, 7, 7],
  hexagramName: calc2.result.hexagramName,
  changedHexagramName: calc2.result.changedHexagramName || '',
  yongShenChoice: '妻财',
  yongShenNote: calc2.yongShenNote,
  snapshot: calc2.result,
  notes: '全静乾卦，稳步推进',
  verification: 'verified' as const,
  isSample: false,
};

const all = [sample, case2];

// 4) 筛选与搜索
const byKw = filterCases(all, { keyword: '乾', yongShen: '', verification: '', hexagram: '', dateFrom: '', dateTo: '' });
eq(byKw.length, 1, '关键词筛选');
eq(byKw[0].id, 'case_test_2', '关键词命中记录');

const byYong = filterCases(all, { keyword: '', yongShen: '父母', verification: '', hexagram: '', dateFrom: '', dateTo: '' });
eq(byYong.length, 1, '用神筛选');
eq(byYong[0].hexagramName, '地山谦', '用神命中地山谦');

const byVerify = filterCases(all, { keyword: '', yongShen: '', verification: 'verified', hexagram: '', dateFrom: '', dateTo: '' });
eq(byVerify.length, 1, '应验状态筛选');

const byDate = filterCases(all, { keyword: '', yongShen: '', verification: '', hexagram: '', dateFrom: '2026-12-29', dateTo: '2026-12-30' });
eq(byDate.length, 1, '日期范围筛选');

// 5) 统计
const stats = computeCaseStats(all);
eq(stats.total, 2, '统计总数');
eq(stats.verifiedCount, 1, '统计已应验数');
eq(stats.pendingCount, 1, '统计待验数');
eq(stats.singleMovingCount, 1, '统计单动数');
eq(stats.staticCount, 1, '统计静卦数');

// 6) JSON 导出与导入合并去重
const payload = buildExportPayload(all);
const jsonText = JSON.stringify(payload);
const parsed = parseImportJson(jsonText);
eq(parsed.length, 2, 'JSON 导入解析数');

const mergedDup = mergeImportedCases([sample], parsed);
eq(mergedDup.added, 1, '导入去重后新增');
eq(mergedDup.skipped, 1, '导入去重跳过重复');
eq(mergedDup.merged.length, 2, '导入合并后总数');

// 指纹去重（ID 不同但内容完全相同）
const sameFp = { ...sample, id: 'case_another_id' };
const mergedFp = mergeImportedCases([sample], [sameFp]);
eq(mergedFp.added, 0, '指纹去重新增0');
eq(mergedFp.skipped, 1, '指纹去重跳过1');

console.log('ALL DATA LAYER TESTS PASSED');
