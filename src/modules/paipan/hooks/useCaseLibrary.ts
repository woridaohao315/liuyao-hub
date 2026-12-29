import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  CaseFilter,
  DivinationCaseRecord,
  VerificationStatus,
} from '../types/case.js';
import {
  buildExportPayload,
  computeCaseStats,
  filterCases,
  isSeedInitialized,
  listCases,
  markSeedInitialized,
  mergeImportedCases,
  parseImportJson,
  putCase,
  putCasesBulk,
  removeCase,
  sortCasesDesc,
  type StorageBackend,
} from '../data/caseRepo.js';
import { buildSampleFirstCase } from '../data/seedCase.js';

export const DEFAULT_CASE_FILTER: CaseFilter = {
  keyword: '',
  yongShen: '',
  verification: '',
  hexagram: '',
  dateFrom: '',
  dateTo: '',
};

let seedInFlightPromise: Promise<{ items: DivinationCaseRecord[]; backend: StorageBackend }> | null = null;

async function loadAndSeedOnce(): Promise<{ items: DivinationCaseRecord[]; backend: StorageBackend }> {
  const res = await listCases();
  let nextItems = res.items;
  let activeBackend = res.backend;

  if (!isSeedInitialized()) {
    if (nextItems.length === 0) {
      const sample = await buildSampleFirstCase();
      activeBackend = await putCase(sample);
      nextItems = [sample];
    }
    markSeedInitialized();
  }

  return { items: nextItems, backend: activeBackend };
}

export function useCaseLibrary() {
  const [cases, setCases] = useState<DivinationCaseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [backend, setBackend] = useState<StorageBackend>('indexeddb');
  const [filter, setFilter] = useState<CaseFilter>(DEFAULT_CASE_FILTER);
  const [notice, setNotice] = useState<string>('');

  const flashNotice = useCallback((msg: string) => {
    setNotice(msg);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (!seedInFlightPromise) {
          seedInFlightPromise = loadAndSeedOnce().finally(() => {
            seedInFlightPromise = null;
          });
        }
        const res = await seedInFlightPromise;
        if (active) {
          setCases(sortCasesDesc(res.items));
          setBackend(res.backend);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const addCase = useCallback(async (record: DivinationCaseRecord) => {
    const used = await putCase(record);
    setBackend(used);
    setCases((prev) => sortCasesDesc([record, ...prev.filter((c) => c.id !== record.id)]));
    flashNotice('已自动记录至卦例库');
  }, [flashNotice]);

  const updateCaseMeta = useCallback(
    async (id: string, patch: { notes: string; verification: VerificationStatus }) => {
      let updatedRecord: DivinationCaseRecord | null = null;
      setCases((prev) => {
        const next = prev.map((item) => {
          if (item.id !== id) return item;
          updatedRecord = {
            ...item,
            notes: patch.notes,
            verification: patch.verification,
            updatedAt: new Date().toISOString(),
          };
          return updatedRecord;
        });
        return next;
      });
      if (updatedRecord) {
        const used = await putCase(updatedRecord);
        setBackend(used);
        flashNotice('已更新备注与应验状态');
      }
      return updatedRecord as DivinationCaseRecord | null;
    },
    [flashNotice],
  );

  const deleteCase = useCallback(
    async (id: string) => {
      const used = await removeCase(id);
      setBackend(used);
      setCases((prev) => prev.filter((item) => item.id !== id));
      flashNotice('已删除卦例记录');
    },
    [flashNotice],
  );

  const exportCasesJson = useCallback(() => {
    const payload = buildExportPayload(cases);
    const jsonText = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    a.download = `liuyao-cases-${stamp}.json`;
    a.setAttribute('href', url);
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flashNotice(`已导出 ${cases.length} 条卦例 JSON`);
  }, [cases, flashNotice]);

  const importCasesJson = useCallback(
    async (rawText: string) => {
      const incoming = parseImportJson(rawText);
      const result = mergeImportedCases(cases, incoming);
      const used = await putCasesBulk(result.merged);
      setBackend(used);
      setCases(result.merged);
      flashNotice(`导入完成：新增 ${result.added} 条，去重跳过 ${result.skipped} 条`);
      return result;
    },
    [cases, flashNotice],
  );

  const filteredCases = useMemo(() => filterCases(cases, filter), [cases, filter]);
  const stats = useMemo(() => computeCaseStats(cases), [cases]);
  const hexagramOptions = useMemo(() => {
    return Array.from(new Set(cases.map((c) => c.hexagramName))).sort((a, b) =>
      a.localeCompare(b, 'zh-CN'),
    );
  }, [cases]);

  return {
    cases,
    filteredCases,
    stats,
    hexagramOptions,
    loading,
    backend,
    filter,
    setFilter,
    resetFilter: () => setFilter(DEFAULT_CASE_FILTER),
    notice,
    setNotice,
    addCase,
    updateCaseMeta,
    deleteCase,
    exportCasesJson,
    importCasesJson,
  };
}
