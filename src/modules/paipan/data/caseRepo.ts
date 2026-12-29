import type {
  CaseExportPayload,
  CaseFilter,
  CaseStats,
  DivinationCaseRecord,
  ImportMergeResult,
  VerificationStatus,
} from '../types/case.js';
import type { LiuyaoOutput } from '../core/domains/liuyao/index.js';

const DB_NAME = 'liuyao-case-library-db';
const DB_VERSION = 1;
const STORE_NAME = 'cases';
const FALLBACK_KEY = 'liuyao-case-library-fallback-v1';
const SEEDED_FLAG_KEY = 'liuyao-case-library-seeded-v1';

export type StorageBackend = 'indexeddb' | 'localstorage';

export function createCaseId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `case_${Date.now().toString(36)}_${rand}`;
}

export function buildCaseFingerprint(rec: Pick<DivinationCaseRecord, 'castDate' | 'question' | 'yaoValues' | 'yongShenChoice'>): string {
  const yaoStr = Array.isArray(rec.yaoValues) ? rec.yaoValues.join(',') : '';
  return `${rec.castDate.trim()}|${rec.question.trim()}|${yaoStr}|${rec.yongShenChoice.trim()}`;
}

export function sortCasesDesc(cases: DivinationCaseRecord[]): DivinationCaseRecord[] {
  return [...cases].sort((a, b) => {
    const tA = new Date(a.createdAt || a.castDate).getTime() || 0;
    const tB = new Date(b.createdAt || b.castDate).getTime() || 0;
    return tB - tA;
  });
}

export function filterCases(cases: DivinationCaseRecord[], filter: CaseFilter): DivinationCaseRecord[] {
  const kw = filter.keyword.trim().toLowerCase();
  const from = filter.dateFrom.trim();
  const to = filter.dateTo.trim();

  return sortCasesDesc(cases).filter((item) => {
    if (filter.yongShen && item.yongShenChoice !== filter.yongShen) return false;
    if (filter.verification && item.verification !== filter.verification) return false;
    if (filter.hexagram && item.hexagramName !== filter.hexagram) return false;

    const itemDay = (item.castDate || '').slice(0, 10);
    if (from && itemDay && itemDay < from) return false;
    if (to && itemDay && itemDay > to) return false;

    if (kw) {
      const hay = [
        item.question,
        item.hexagramName,
        item.changedHexagramName,
        item.yongShenChoice,
        item.notes,
        item.castDate,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });
}

export function computeCaseStats(cases: DivinationCaseRecord[]): CaseStats {
  let pendingCount = 0;
  let verifiedCount = 0;
  let unverifiedCount = 0;
  let staticCount = 0;
  let singleMovingCount = 0;
  let multiMovingCount = 0;
  const yongMap = new Map<string, number>();

  for (const item of cases) {
    if (item.verification === 'verified') verifiedCount += 1;
    else if (item.verification === 'unverified') unverifiedCount += 1;
    else pendingCount += 1;

    const moving = Array.isArray(item.yaoValues)
      ? item.yaoValues.filter((v) => v === 6 || v === 9).length
      : 0;
    if (moving === 0) staticCount += 1;
    else if (moving === 1) singleMovingCount += 1;
    else multiMovingCount += 1;

    const yongKey = item.yongShenChoice || '默认世爻';
    yongMap.set(yongKey, (yongMap.get(yongKey) || 0) + 1);
  }

  const yongShenDistribution = Array.from(yongMap.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  return {
    total: cases.length,
    pendingCount,
    verifiedCount,
    unverifiedCount,
    staticCount,
    singleMovingCount,
    multiMovingCount,
    yongShenDistribution,
  };
}

export function validateCaseRecord(raw: unknown): DivinationCaseRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.hexagramName !== 'string' || !o.hexagramName.trim()) return null;
  if (typeof o.castDate !== 'string' || !o.castDate.trim()) return null;
  if (!Array.isArray(o.yaoValues) || o.yaoValues.length !== 6) return null;
  if (!o.yaoValues.every((v) => typeof v === 'number' && v >= 6 && v <= 9)) return null;
  if (!o.snapshot || typeof o.snapshot !== 'object') return null;

  const validSkin =
    o.coinSkin === 'qianlong' || o.coinSkin === 'kaiyuan' || o.coinSkin === 'kangxi' || o.coinSkin === 'xuantie'
      ? o.coinSkin
      : 'qianlong';
  const validMethod = o.method === 'shake' || o.method === 'manual' || o.method === 'time' ? o.method : 'manual';
  const validVerify: VerificationStatus =
    o.verification === 'verified' || o.verification === 'unverified' ? o.verification : 'pending';

  const nowIso = new Date().toISOString();
  return {
    id: typeof o.id === 'string' && o.id.trim() ? o.id.trim() : createCaseId(),
    createdAt: typeof o.createdAt === 'string' && o.createdAt ? o.createdAt : nowIso,
    updatedAt: typeof o.updatedAt === 'string' && o.updatedAt ? o.updatedAt : nowIso,
    castDate: o.castDate.trim(),
    question: typeof o.question === 'string' ? o.question : '',
    method: validMethod,
    yaoValues: o.yaoValues as number[],
    coinSkin: validSkin,
    hexagramName: o.hexagramName.trim(),
    changedHexagramName: typeof o.changedHexagramName === 'string' ? o.changedHexagramName : '',
    yongShenChoice: typeof o.yongShenChoice === 'string' ? o.yongShenChoice : '',
    yongShenNote: typeof o.yongShenNote === 'string' ? o.yongShenNote : '',
    snapshot: o.snapshot as LiuyaoOutput,
    notes: typeof o.notes === 'string' ? o.notes : '',
    verification: validVerify,
    isSample: Boolean(o.isSample),
  };
}

export function buildExportPayload(cases: DivinationCaseRecord[]): CaseExportPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    app: 'liuyao-paipan-local',
    cases: sortCasesDesc(cases),
  };
}

export function parseImportJson(rawText: string): DivinationCaseRecord[] {
  const parsed = JSON.parse(rawText) as unknown;
  const arr = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).cases)
      ? ((parsed as Record<string, unknown>).cases as unknown[])
      : null;
  if (!arr) {
    throw new Error('JSON 格式无效：应为卦例数组或包含 cases 字段的导出文件');
  }
  const valid: DivinationCaseRecord[] = [];
  for (const item of arr) {
    const rec = validateCaseRecord(item);
    if (rec) valid.push(rec);
  }
  if (valid.length === 0 && arr.length > 0) {
    throw new Error('未在导入文件中找到有效的卦例记录');
  }
  return valid;
}

export function mergeImportedCases(
  existing: DivinationCaseRecord[],
  incoming: DivinationCaseRecord[],
): ImportMergeResult {
  const seenIds = new Set(existing.map((c) => c.id));
  const seenFingerprints = new Set(existing.map(buildCaseFingerprint));
  const addedList: DivinationCaseRecord[] = [];
  let skipped = 0;

  for (const item of incoming) {
    const fp = buildCaseFingerprint(item);
    if (seenIds.has(item.id) || seenFingerprints.has(fp)) {
      skipped += 1;
      continue;
    }
    seenIds.add(item.id);
    seenFingerprints.add(fp);
    addedList.push(item);
  }

  return {
    merged: sortCasesDesc([...addedList, ...existing]),
    added: addedList.length,
    skipped,
  };
}

// ---------- IndexedDB 封装与 localStorage 降级 ----------
function readFallback(): DivinationCaseRecord[] {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? sortCasesDesc(arr) : [];
  } catch {
    return [];
  }
}

function writeFallback(cases: DivinationCaseRecord[]): void {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(sortCasesDesc(cases)));
  } catch {
    /* 存储受限时静默 */
  }
}

function hasIndexedDb(): boolean {
  try {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
  } catch {
    return false;
  }
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openCaseDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('createdAt', 'createdAt', { unique: false });
          store.createIndex('castDate', 'castDate', { unique: false });
          store.createIndex('hexagramName', 'hexagramName', { unique: false });
          store.createIndex('yongShenChoice', 'yongShenChoice', { unique: false });
          store.createIndex('verification', 'verification', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error || new Error('无法打开 IndexedDB'));
      };
    } catch (err) {
      dbPromise = null;
      reject(err);
    }
  });
  return dbPromise;
}

export async function listCases(): Promise<{ items: DivinationCaseRecord[]; backend: StorageBackend }> {
  if (!hasIndexedDb()) {
    return { items: readFallback(), backend: 'localstorage' };
  }
  try {
    const db = await openCaseDb();
    const items = await new Promise<DivinationCaseRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve(sortCasesDesc((req.result as DivinationCaseRecord[]) || []));
      req.onerror = () => reject(req.error);
    });
    return { items, backend: 'indexeddb' };
  } catch {
    return { items: readFallback(), backend: 'localstorage' };
  }
}

export async function putCase(record: DivinationCaseRecord): Promise<StorageBackend> {
  if (!hasIndexedDb()) {
    const all = readFallback().filter((c) => c.id !== record.id);
    writeFallback([record, ...all]);
    return 'localstorage';
  }
  try {
    const db = await openCaseDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return 'indexeddb';
  } catch {
    const all = readFallback().filter((c) => c.id !== record.id);
    writeFallback([record, ...all]);
    return 'localstorage';
  }
}

export async function putCasesBulk(records: DivinationCaseRecord[]): Promise<StorageBackend> {
  if (records.length === 0) return hasIndexedDb() ? 'indexeddb' : 'localstorage';
  if (!hasIndexedDb()) {
    const map = new Map(readFallback().map((c) => [c.id, c]));
    records.forEach((r) => map.set(r.id, r));
    writeFallback(Array.from(map.values()));
    return 'localstorage';
  }
  try {
    const db = await openCaseDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      records.forEach((r) => store.put(r));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return 'indexeddb';
  } catch {
    const map = new Map(readFallback().map((c) => [c.id, c]));
    records.forEach((r) => map.set(r.id, r));
    writeFallback(Array.from(map.values()));
    return 'localstorage';
  }
}

export async function removeCase(id: string): Promise<StorageBackend> {
  if (!hasIndexedDb()) {
    writeFallback(readFallback().filter((c) => c.id !== id));
    return 'localstorage';
  }
  try {
    const db = await openCaseDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return 'indexeddb';
  } catch {
    writeFallback(readFallback().filter((c) => c.id !== id));
    return 'localstorage';
  }
}

export function isSeedInitialized(): boolean {
  try {
    return localStorage.getItem(SEEDED_FLAG_KEY) === '1';
  } catch {
    return false;
  }
}

export function markSeedInitialized(): void {
  try {
    localStorage.setItem(SEEDED_FLAG_KEY, '1');
  } catch {
    /* 静默 */
  }
}
