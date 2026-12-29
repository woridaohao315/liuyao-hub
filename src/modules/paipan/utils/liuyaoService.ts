import { calculateLiuyao } from '../core/domains/liuyao/index.js';
import type { LiuyaoOutput } from '../core/domains/liuyao/index.js';
import type { CastMethod } from '../types/case.js';

export interface CastParams {
  question: string;
  yongShenChoice: string;
  date: string;
  method: CastMethod;
  yaoValues: number[] | null;
}

export interface CastExecutionResult {
  result: LiuyaoOutput;
  yongShenNote: string;
  derivedYaoValues: number[];
}

export async function runLiuyaoCalculation(params: CastParams): Promise<CastExecutionResult> {
  if (!params.date) {
    throw new Error('请选择起卦时间');
  }
  if (params.method === 'shake' && (!params.yaoValues || params.yaoValues.length < 6)) {
    throw new Error('还没摇满六爻');
  }

  const base = {
    question: params.question.trim() || '（未填写所问之事）',
    date: params.date,
    timezone: 'Asia/Shanghai',
    ...(params.method === 'time'
      ? { method: 'time' as const }
      : { method: 'coins' as const, yaoValues: params.yaoValues as number[] }),
  };

  let targets: string[];
  let yongShenNote = '';

  if (['父母', '官鬼', '妻财', '子孙', '兄弟'].includes(params.yongShenChoice)) {
    targets = [params.yongShenChoice];
  } else {
    const probe = await calculateLiuyao({ ...base, yongShenTargets: ['父母'] as never });
    const pos =
      params.yongShenChoice === '应爻'
        ? probe.fullYaos.find((y) => y.isYingYao)
        : probe.fullYaos.find((y) => y.isShiYao);
    targets = [pos ? pos.liuQin : '父母'];
    yongShenNote =
      params.yongShenChoice === '应爻'
        ? `以应爻（${targets[0]}）为用神`
        : params.yongShenChoice === '世爻'
          ? `以世爻（${targets[0]}）为用神`
          : `未选用神，默认以世爻（${targets[0]}）为用神`;
  }

  const result = await calculateLiuyao({ ...base, yongShenTargets: targets as never });
  const derivedYaoValues = result.fullYaos.map((y) =>
    y.isChanging ? (y.type === 1 ? 9 : 6) : y.type === 1 ? 7 : 8,
  );

  return {
    result,
    yongShenNote,
    derivedYaoValues,
  };
}

export function formatNowDatetimeLocal(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}
