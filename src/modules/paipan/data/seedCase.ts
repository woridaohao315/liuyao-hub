import type { DivinationCaseRecord } from '../types/case.js';
import { runLiuyaoCalculation } from '../utils/liuyaoService.js';

export const SAMPLE_CASE_ID = 'sample_first_qian_to_sheng';

export async function buildSampleFirstCase(): Promise<DivinationCaseRecord> {
  const castDate = '2026-12-28T12:00';
  const question = '学六爻能不能坚持';
  const yaoValues = [8, 6, 7, 8, 8, 8];
  const yongShenChoice = '父母';

  const { result, yongShenNote } = await runLiuyaoCalculation({
    question,
    date: castDate,
    method: 'manual',
    yaoValues,
    yongShenChoice,
  });

  return {
    id: SAMPLE_CASE_ID,
    createdAt: '2026-12-28T12:00:00.000Z',
    updatedAt: '2026-12-28T12:00:00.000Z',
    castDate,
    question,
    method: 'manual',
    yaoValues,
    coinSkin: 'qianlong',
    hexagramName: result.hexagramName,
    changedHexagramName: result.changedHexagramName || '',
    yongShenChoice,
    yongShenNote,
    snapshot: result,
    notes: '示例首卦：兑宫五世，世在五爻应在二爻，父母两现取四爻癸丑土为主用。可编辑断语或直接删除。',
    verification: 'pending',
    isSample: true,
  };
}
