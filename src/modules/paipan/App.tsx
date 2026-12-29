import { useCallback, useMemo, useRef, useState } from 'react';
import type { CastMethod, DivinationCaseRecord } from './types/case.js';
import { createCaseId } from './data/caseRepo.js';
import { useLocalPrefs } from './hooks/useLocalPrefs.js';
import { useShakeRitual } from './hooks/useShakeRitual.js';
import { useCaseLibrary } from './hooks/useCaseLibrary.js';
import { formatNowDatetimeLocal, runLiuyaoCalculation } from './utils/liuyaoService.js';
import {
  getFourPillarsInfoFromDatetimeLocal,
  resolveDateFromFourPillars,
  type FourPillarsStrings,
} from './utils/ganzhiTime.js';
import { Masthead } from './components/Masthead.js';
import { CastPanel, type TimeInputMode } from './components/CastPanel.js';
import { HexagramChart } from './components/HexagramChart.js';
import { EmptyPlate } from './components/EmptyPlate.js';
import { CaseLibrary } from './components/CaseLibrary.js';
import { Footer } from './components/Footer.js';

export function App() {
  const { skinId, setSkinId, soundEnabled, toggleSound } = useLocalPrefs();
  const ritual = useShakeRitual(soundEnabled);
  const lib = useCaseLibrary();

  const [method, setMethod] = useState<CastMethod>('shake');
  const [manualValues, setManualValues] = useState<number[]>([8, 8, 8, 8, 8, 8]);
  const [question, setQuestion] = useState('');
  const [yongShen, setYongShen] = useState('');
  const [castDate, setCastDate] = useState<string>(() => formatNowDatetimeLocal());
  const [timeMode, setTimeMode] = useState<TimeInputMode>('solar');
  const [ganzhiInput, setGanzhiInput] = useState<FourPillarsStrings>(() => {
    const info = getFourPillarsInfoFromDatetimeLocal(formatNowDatetimeLocal());
    if (info) return { year: info.year, month: info.month, day: info.day, hour: info.hour };
    return { year: '丙午', month: '庚子', day: '丁丑', hour: '甲午' };
  });
  const [casting, setCasting] = useState(false);

  const ganzhiResolve = useMemo(
    () => resolveDateFromFourPillars(ganzhiInput),
    [ganzhiInput],
  );

  const handleChangeTimeMode = useCallback(
    (nextMode: TimeInputMode) => {
      setError('');
      setTimeMode(nextMode);
      if (nextMode === 'ganzhi') {
        const info = getFourPillarsInfoFromDatetimeLocal(castDate);
        if (info) {
          setGanzhiInput({ year: info.year, month: info.month, day: info.day, hour: info.hour });
        }
      } else if (ganzhiResolve.ok) {
        setCastDate(ganzhiResolve.castDate);
      }
    },
    [castDate, ganzhiResolve],
  );

  const handleChangeGanzhiInput = useCallback((patch: Partial<FourPillarsStrings>) => {
    setError('');
    setGanzhiInput((prev) => ({ ...prev, ...patch }));
  }, []);
  const [error, setError] = useState('');
  const [activeRecord, setActiveRecord] = useState<DivinationCaseRecord | null>(null);
  const [isArchiveView, setIsArchiveView] = useState(false);

  const resultCardRef = useRef<HTMLDivElement | null>(null);

  const scrollToResult = useCallback(() => {
    try {
      resultCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch {
      /* 静默 */
    }
  }, []);

  const executeCast = useCallback(
    async (opts?: {
      method?: CastMethod;
      manualValues?: number[];
      question?: string;
      yongShen?: string;
      castDate?: string;
    }) => {
      setError('');
      setCasting(true);
      try {
        const useMethod = opts?.method ?? method;
        const useQuestion = opts?.question ?? question;
        const useYongShen = opts?.yongShen ?? yongShen;
        let useDate = opts?.castDate ?? castDate;
        if (!opts?.castDate && useMethod === 'time' && timeMode === 'ganzhi') {
          if (!ganzhiResolve.ok) {
            throw new Error(ganzhiResolve.reason);
          }
          useDate = ganzhiResolve.castDate;
        }
        const useValues =
          useMethod === 'shake'
            ? [...ritual.shaken]
            : useMethod === 'manual'
              ? [...(opts?.manualValues ?? manualValues)]
              : null;

        const { result, yongShenNote, derivedYaoValues } = await runLiuyaoCalculation({
          question: useQuestion,
          yongShenChoice: useYongShen,
          date: useDate,
          method: useMethod,
          yaoValues: useValues,
        });

        const nowIso = new Date().toISOString();
        const rec: DivinationCaseRecord = {
          id: createCaseId(),
          createdAt: nowIso,
          updatedAt: nowIso,
          castDate: useDate,
          question: useQuestion.trim(),
          method: useMethod,
          yaoValues: useMethod === 'time' ? derivedYaoValues : (useValues as number[]),
          coinSkin: skinId,
          hexagramName: result.hexagramName,
          changedHexagramName: result.changedHexagramName || '',
          yongShenChoice: useYongShen,
          yongShenNote,
          snapshot: result,
          notes: '',
          verification: 'pending',
          isSample: false,
        };

        setActiveRecord(rec);
        setIsArchiveView(false);
        await lib.addCase(rec);
        scrollToResult();
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setCasting(false);
      }
    },
    [castDate, ganzhiResolve, lib, manualValues, method, question, ritual.shaken, scrollToResult, skinId, timeMode, yongShen],
  );

  const handleLoadDemo = useCallback(() => {
    const demoVals = [8, 6, 7, 8, 8, 8];
    setMethod('manual');
    setManualValues(demoVals);
    setQuestion('学六爻能不能坚持');
    setYongShen('父母');
    setCastDate('2026-12-28T12:00');
    setTimeMode('solar');
    void executeCast({
      method: 'manual',
      manualValues: demoVals,
      question: '学六爻能不能坚持',
      yongShen: '父母',
      castDate: '2026-12-28T12:00',
    });
  }, [executeCast]);

  const handleUpdateMeta = useCallback(
    async (id: string, patch: { notes: string; verification: DivinationCaseRecord['verification'] }) => {
      const updated = await lib.updateCaseMeta(id, patch);
      if (updated && activeRecord?.id === id) {
        setActiveRecord(updated);
      }
      return updated;
    },
    [activeRecord?.id, lib],
  );

  const handleDeleteCase = useCallback(
    async (id: string) => {
      await lib.deleteCase(id);
      if (activeRecord?.id === id) {
        setActiveRecord(null);
        setIsArchiveView(false);
      }
    },
    [activeRecord?.id, lib],
  );

  const handleSaveCopy = useCallback(async () => {
    if (!activeRecord) return;
    const nowIso = new Date().toISOString();
    const copy: DivinationCaseRecord = {
      ...activeRecord,
      id: createCaseId(),
      createdAt: nowIso,
      updatedAt: nowIso,
      isSample: false,
    };
    setActiveRecord(copy);
    await lib.addCase(copy);
  }, [activeRecord, lib]);

  const handleSelectArchiveCase = useCallback(
    (rec: DivinationCaseRecord) => {
      setActiveRecord(rec);
      setIsArchiveView(true);
      scrollToResult();
    },
    [scrollToResult],
  );

  return (
    <>
      <Masthead skinId={skinId} soundEnabled={soundEnabled} onToggleSound={toggleSound} />

      <main className="desk">
        <CastPanel
          method={method}
          onChangeMethod={setMethod}
          skinId={skinId}
          onSelectSkin={setSkinId}
          shaken={ritual.shaken}
          faces={ritual.faces}
          poses={ritual.poses}
          isTossing={ritual.isTossing}
          tossSeq={ritual.tossSeq}
          verdict={ritual.verdict}
          onShakeOne={ritual.shakeOne}
          onSkipToss={ritual.skipToss}
          onShakeAll={ritual.shakeAll}
          onResetShake={ritual.reset}
          manualValues={manualValues}
          onChangeManualValue={(idx, val) =>
            setManualValues((prev) => prev.map((v, i) => (i === idx ? val : v)))
          }
          question={question}
          onChangeQuestion={setQuestion}
          yongShen={yongShen}
          onChangeYongShen={setYongShen}
          castDate={castDate}
          onChangeCastDate={setCastDate}
          timeMode={timeMode}
          onChangeTimeMode={handleChangeTimeMode}
          ganzhiInput={ganzhiInput}
          onChangeGanzhiInput={handleChangeGanzhiInput}
          ganzhiResolve={ganzhiResolve}
          onCast={() => void executeCast()}
          error={error}
          casting={casting}
        />

        <div className="reading-col">
          <div className="folio" id="result-card" ref={resultCardRef}>
            {activeRecord ? (
              <HexagramChart
                record={activeRecord}
                isArchiveView={isArchiveView}
                onUpdateMeta={handleUpdateMeta}
                onSaveCopy={handleSaveCopy}
              />
            ) : (
              <EmptyPlate onLoadDemo={handleLoadDemo} />
            )}
          </div>

          <CaseLibrary
            cases={lib.filteredCases}
            totalCount={lib.cases.length}
            stats={lib.stats}
            hexagramOptions={lib.hexagramOptions}
            loading={lib.loading}
            backend={lib.backend}
            filter={lib.filter}
            activeCaseId={activeRecord?.id ?? null}
            notice={lib.notice}
            onChangeFilter={lib.setFilter}
            onResetFilter={lib.resetFilter}
            onSelectCase={handleSelectArchiveCase}
            onUpdateMeta={handleUpdateMeta}
            onDeleteCase={handleDeleteCase}
            onExportJson={lib.exportCasesJson}
            onImportJson={lib.importCasesJson}
            onErrorNotice={lib.setNotice}
          />
        </div>
      </main>

      <Footer />
    </>
  );
}
