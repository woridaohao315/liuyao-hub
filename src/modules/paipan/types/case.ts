import type { LiuyaoOutput } from '../core/domains/liuyao/index.js';

export type CastMethod = 'shake' | 'manual' | 'time';
export type CoinSkinId = 'qianlong' | 'kaiyuan' | 'kangxi' | 'xuantie';
export type VerificationStatus = 'pending' | 'verified' | 'unverified';

export interface DivinationCaseRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  castDate: string; // YYYY-MM-DDTHH:mm
  question: string;
  method: CastMethod;
  yaoValues: number[]; // 初爻→上爻 (6/7/8/9)
  coinSkin: CoinSkinId;
  hexagramName: string;
  changedHexagramName: string;
  yongShenChoice: string;
  yongShenNote: string;
  snapshot: LiuyaoOutput;
  notes: string;
  verification: VerificationStatus;
  isSample?: boolean;
}

export interface CaseFilter {
  keyword: string;
  yongShen: string; // '' | '父母' | '官鬼' | ...
  verification: '' | VerificationStatus;
  hexagram: string; // '' | 本卦名
  dateFrom: string; // YYYY-MM-DD
  dateTo: string; // YYYY-MM-DD
}

export interface CaseExportPayload {
  version: number;
  exportedAt: string;
  app: string;
  cases: DivinationCaseRecord[];
}

export interface CaseStats {
  total: number;
  pendingCount: number;
  verifiedCount: number;
  unverifiedCount: number;
  staticCount: number;
  singleMovingCount: number;
  multiMovingCount: number;
  yongShenDistribution: Array<{ label: string; count: number }>;
}

export interface ImportMergeResult {
  merged: DivinationCaseRecord[];
  added: number;
  skipped: number;
}
