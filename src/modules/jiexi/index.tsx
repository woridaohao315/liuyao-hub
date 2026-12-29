import React, { useEffect, useMemo, useState } from 'react';
import { SealStamp } from '../../shared/SealStamp';
import { HEXAGRAMS } from '../paipan/core/data/hexagrams.js';
import type { LiuyaoOutput } from '../paipan/core/domains/liuyao/index.js';
import { listCases } from '../paipan/data/caseRepo.js';
import { buildSampleFirstCase, SAMPLE_CASE_ID } from '../paipan/data/seedCase.js';
import type { DivinationCaseRecord } from '../paipan/types/case.js';
import { runLiuyaoCalculation } from '../paipan/utils/liuyaoService.js';
import { JIAOSHI_YILIN_META, POWER_LEDGER_RULE_DOCS } from './data.js';
import { buildFullAnalysisReport, type FullAnalysisReport } from './logic.js';
import './jiexi.css';

const YONG_SHEN_OPTIONS = ['父母', '官鬼', '妻财', '子孙', '兄弟', '世爻', '应爻'] as const;
const POS_SHORT = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

/** 默认首卦：2026-12-28T12:00 地山谦 → 地风升（初→上 yaoValues = [8,6,7,8,8,8]） */
const DEFAULT_MANUAL_HEX = '地山谦';
const DEFAULT_MANUAL_DATE = '2026-12-28T12:00';
const DEFAULT_MANUAL_MOVING = [2]; // 二爻动：阴动变阳 → 地风升
const DEFAULT_MANUAL_YONG = '父母';
const DEFAULT_MANUAL_QUESTION = '学六爻能不能坚持';

function buildYaoValuesFromHexCode(code: string, movingPositions: number[]): number[] {
  // paipan HEXAGRAMS.code 顺序为初爻→上爻（index 0 = 初爻，'1' 为阳，'0' 为阴）
  const movingSet = new Set(movingPositions);
  return Array.from({ length: 6 }, (_, idx) => {
    const isYang = code[idx] === '1';
    const isMoving = movingSet.has(idx + 1);
    if (isMoving) return isYang ? 9 : 6;
    return isYang ? 7 : 8;
  });
}

function getAvailabilityLabel(status?: 'available' | 'conditional' | 'blocked'): string {
  if (status === 'available') return '可用（易出）';
  if (status === 'conditional') return '待时（有条件出）';
  if (status === 'blocked') return '受制（难出）';
  return '参考';
}

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export const JiexiModule: React.FC = () => {
  const [sourceMode, setSourceMode] = useState<'library' | 'manual'>('library');
  const [cases, setCases] = useState<DivinationCaseRecord[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>(SAMPLE_CASE_ID);
  const [libraryReady, setLibraryReady] = useState(false);

  // 手动模式参数
  const [manualHex, setManualHex] = useState<string>(DEFAULT_MANUAL_HEX);
  const [manualMoving, setManualMoving] = useState<number[]>(DEFAULT_MANUAL_MOVING);
  const [manualYong, setManualYong] = useState<string>(DEFAULT_MANUAL_YONG);
  const [manualDate, setManualDate] = useState<string>(DEFAULT_MANUAL_DATE);
  const [manualQuestion, setManualQuestion] = useState<string>(DEFAULT_MANUAL_QUESTION);

  // 当前排盘结果
  const [activeResult, setActiveResult] = useState<LiuyaoOutput | null>(null);
  const [activeCastDate, setActiveCastDate] = useState<string>(DEFAULT_MANUAL_DATE);
  const [activeQuestion, setActiveQuestion] = useState<string>(DEFAULT_MANUAL_QUESTION);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // 应期日历交互状态
  const [onlyKeyDays, setOnlyKeyDays] = useState<boolean>(false);
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(0);

  // 首次加载：读取 IndexedDB 卦例库；无数据时以首卦示例兜底
  useEffect(() => {
    let cancelled = false;
    async function init() {
      setLoading(true);
      setErrorMsg('');
      try {
        const [{ items }, sample] = await Promise.all([
          listCases().catch(() => ({ items: [] as DivinationCaseRecord[], backend: 'localstorage' as const })),
          buildSampleFirstCase(),
        ]);
        if (cancelled) return;
        const hasSample = items.some((c) => c.id === sample.id);
        const merged = hasSample ? items : [sample, ...items];
        setCases(merged);
        setSelectedCaseId(merged[0].id);
        setActiveResult(merged[0].snapshot);
        setActiveCastDate(merged[0].castDate);
        setActiveQuestion(merged[0].question);
        setLibraryReady(true);
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : '初始化解析模块失败');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  // 卦例库切换
  useEffect(() => {
    if (!libraryReady || sourceMode !== 'library') return;
    const found = cases.find((c) => c.id === selectedCaseId);
    if (found) {
      setErrorMsg('');
      setActiveResult(found.snapshot);
      setActiveCastDate(found.castDate);
      setActiveQuestion(found.question);
      setSelectedDayOffset(0);
    }
  }, [cases, libraryReady, selectedCaseId, sourceMode]);

  // 手动模式实时排盘（复用 paipan runLiuyaoCalculation）
  useEffect(() => {
    if (sourceMode !== 'manual') return;
    let cancelled = false;
    const hex = HEXAGRAMS.find((h) => h.name === manualHex);
    if (!hex) return;
    const yaoValues = buildYaoValuesFromHexCode(hex.code, manualMoving);

    async function calc() {
      setLoading(true);
      setErrorMsg('');
      try {
        const { result } = await runLiuyaoCalculation({
          question: manualQuestion,
          date: manualDate,
          method: 'manual',
          yaoValues,
          yongShenChoice: manualYong,
        });
        if (!cancelled) {
          setActiveResult(result);
          setActiveCastDate(manualDate);
          setActiveQuestion(manualQuestion);
          setSelectedDayOffset(0);
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : '排盘计算失败');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    calc();
    return () => {
      cancelled = true;
    };
  }, [sourceMode, manualHex, manualMoving, manualYong, manualDate, manualQuestion]);

  const handleLoadSample = async () => {
    setManualHex(DEFAULT_MANUAL_HEX);
    setManualMoving(DEFAULT_MANUAL_MOVING);
    setManualYong(DEFAULT_MANUAL_YONG);
    setManualDate(DEFAULT_MANUAL_DATE);
    setManualQuestion(DEFAULT_MANUAL_QUESTION);
    const hasSample = cases.find((c) => c.id === SAMPLE_CASE_ID);
    if (hasSample) {
      setSourceMode('library');
      setSelectedCaseId(hasSample.id);
    } else {
      const sample = await buildSampleFirstCase();
      setCases((prev) => [sample, ...prev]);
      setSourceMode('library');
      setSelectedCaseId(sample.id);
    }
  };

  const toggleMovingYao = (pos: number) => {
    setManualMoving((prev) =>
      prev.includes(pos) ? prev.filter((p) => p !== pos) : [...prev, pos].sort((a, b) => a - b),
    );
  };

  const report: FullAnalysisReport | null = useMemo(() => {
    if (!activeResult) return null;
    return buildFullAnalysisReport(activeResult, activeCastDate);
  }, [activeResult, activeCastDate]);

  const visibleDays = useMemo(() => {
    if (!report) return [];
    return onlyKeyDays ? report.yingQiDays.filter((d) => d.level !== 'normal' || d.isCastDay) : report.yingQiDays;
  }, [report, onlyKeyDays]);

  const selectedDay = useMemo(() => {
    if (!report) return null;
    return report.yingQiDays.find((d) => d.offset === selectedDayOffset) || report.yingQiDays[0] || null;
  }, [report, selectedDayOffset]);

  // 力量天平定位（映射到 -8 ~ +8 区间 -> 4% ~ 96%）
  const meterPercent = report
    ? Math.max(4, Math.min(96, 50 + (report.powerLedger.totalScore / 8) * 44))
    : 50;

  return (
    <div className="mod-jiexi">
      <div className="jx-shell">
        <header className="jx-header">
          <div>
            <div className="jx-title-row">
              <h1 className="jx-title">完整解析</h1>
              <SealStamp text="七块" variant="cinnabar" />
            </div>
            <p className="jx-sub">
              复用排盘核心：自建透明量化规则与公版古籍原文，逐项展开三处、力量账、神煞、飞伏、卦爻辞、焦氏易林与 30 日应期。
            </p>
          </div>
          <div className="jx-badges">
            <span className="jx-badge">规则透明</span>
            <span className="jx-badge">公版原文</span>
            <span className="jx-badge">自建解读</span>
          </div>
        </header>

        {/* 输入控制台 */}
        <section className="jx-controls" aria-label="解析输入选择">
          <div className="jx-mode-bar">
            <div className="jx-mode-tabs" role="tablist" aria-label="输入方式">
              <button
                type="button"
                role="tab"
                aria-selected={sourceMode === 'library'}
                className={`jx-mode-btn${sourceMode === 'library' ? ' active' : ''}`}
                onClick={() => setSourceMode('library')}
              >
                卦例库选取
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sourceMode === 'manual'}
                className={`jx-mode-btn${sourceMode === 'manual' ? ' active' : ''}`}
                onClick={() => setSourceMode('manual')}
              >
                手动选卦
              </button>
            </div>
            <button type="button" className="jx-sample-btn" onClick={handleLoadSample}>
              载入首卦示例（地山谦→地风升）
            </button>
          </div>

          {sourceMode === 'library' ? (
            <div className="jx-form-grid">
              <div className="jx-field jx-field-wide">
                <label htmlFor="jx-case-select">选择已有卦例（来源：IndexedDB liuyao-case-library-db）</label>
                <select
                  id="jx-case-select"
                  className="jx-select"
                  value={selectedCaseId}
                  onChange={(e) => setSelectedCaseId(e.target.value)}
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.castDate.slice(0, 10)} · {c.hexagramName}
                      {c.changedHexagramName ? `→${c.changedHexagramName}` : '（静卦）'} · 用神{c.yongShenChoice || '世爻'} · {c.question}
                    </option>
                  ))}
                </select>
              </div>
              <div className="jx-field jx-field-wide">
                <label>当前卦例说明</label>
                <div className="jx-input" style={{ background: 'var(--hub-paper-light, #faf5eb)' }}>
                  共读取 {cases.length} 条记录（若排盘库暂无数据，自动提供默认首卦示例）。
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="jx-form-grid">
                <div className="jx-field">
                  <label htmlFor="jx-manual-hex">本卦（64 卦）</label>
                  <select
                    id="jx-manual-hex"
                    className="jx-select"
                    value={manualHex}
                    onChange={(e) => setManualHex(e.target.value)}
                  >
                    {HEXAGRAMS.map((h) => (
                      <option key={h.code} value={h.name}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="jx-field">
                  <label htmlFor="jx-manual-yong">用神选择</label>
                  <select
                    id="jx-manual-yong"
                    className="jx-select"
                    value={manualYong}
                    onChange={(e) => setManualYong(e.target.value)}
                  >
                    {YONG_SHEN_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="jx-field">
                  <label htmlFor="jx-manual-date">起卦日期时间</label>
                  <input
                    id="jx-manual-date"
                    type="datetime-local"
                    className="jx-input"
                    value={manualDate}
                    onChange={(e) => setManualDate(e.target.value)}
                  />
                </div>
                <div className="jx-field">
                  <label htmlFor="jx-manual-q">所问之事（可选）</label>
                  <input
                    id="jx-manual-q"
                    type="text"
                    className="jx-input"
                    value={manualQuestion}
                    placeholder="例如：学六爻能不能坚持"
                    onChange={(e) => setManualQuestion(e.target.value)}
                  />
                </div>
              </div>
              <div className="jx-moving-row" role="group" aria-label="动爻选择">
                <span className="jx-moving-label">动爻（可多选，全不选为静卦）：</span>
                {[1, 2, 3, 4, 5, 6].map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    className={`jx-yao-toggle${manualMoving.includes(pos) ? ' moving' : ''}`}
                    aria-pressed={manualMoving.includes(pos)}
                    onClick={() => toggleMovingYao(pos)}
                  >
                    {POS_SHORT[pos - 1]}
                  </button>
                ))}
              </div>
            </>
          )}
        </section>

        {errorMsg && (
          <div className="jx-error" role="alert">
            {errorMsg}
          </div>
        )}

        {loading && !report && <div className="jx-loading">正在演算排盘与七块解析…</div>}

        {activeResult && report && (
          <>
            {/* 摘要条 */}
            <section className="jx-summary-strip" aria-label="当前卦象摘要">
              <div className="jx-sum-cell">
                <div className="jx-sum-k">本卦 → 变卦</div>
                <div className="jx-sum-v accent">
                  {activeResult.hexagramName}
                  {activeResult.changedHexagramName ? ` → ${activeResult.changedHexagramName}` : '（静卦）'}
                </div>
              </div>
              <div className="jx-sum-cell">
                <div className="jx-sum-k">卦宫 · 所问</div>
                <div className="jx-sum-v">
                  {activeResult.hexagramGong}宫（{activeResult.hexagramElement}）· {activeQuestion || '未填'}
                </div>
              </div>
              <div className="jx-sum-cell">
                <div className="jx-sum-k">四柱与旬空</div>
                <div className="jx-sum-v">
                  {activeResult.ganZhiTime.month.gan}{activeResult.ganZhiTime.month.zhi}月{' '}
                  {activeResult.ganZhiTime.day.gan}{activeResult.ganZhiTime.day.zhi}日 · {activeResult.kongWang.xun}空{activeResult.kongWang.kongDizhi.join('')}
                </div>
              </div>
              <div className="jx-sum-cell">
                <div className="jx-sum-k">主用神</div>
                <div className="jx-sum-v">
                  {report.primary.targetLiuQin}（{report.primary.lineName} {report.primary.naJia}{report.primary.wuXing}）
                </div>
              </div>
            </section>

            {/* 章节快跳 */}
            <nav className="jx-jump-nav" aria-label="解析模块跳转">
              {[
                ['jx-sec-1', '① 先看三处'],
                ['jx-sec-2', '② 力量账'],
                ['jx-sec-3', '③ 神煞'],
                ['jx-sec-4', '④ 飞伏'],
                ['jx-sec-5', '⑤ 卦辞爻辞'],
                ['jx-sec-6', '⑥ 焦氏易林'],
                ['jx-sec-7', '⑦ 应期日历'],
              ].map(([id, label]) => (
                <button key={id} type="button" className="jx-jump-btn" onClick={() => scrollToSection(id)}>
                  {label}
                </button>
              ))}
            </nav>

            {/* 1. 先看三处 */}
            <section id="jx-sec-1" className="jx-section">
              <div className="jx-sec-head">
                <h2 className="jx-sec-title">
                  <span className="jx-sec-num">一</span>
                  先看三处
                </h2>
                <span className="jx-sec-meta">用神旺衰 · 世应生克 · 动爻变化</span>
              </div>
              <div className="jx-three-grid">
                {report.threePoints.map((pt) => (
                  <article key={pt.id} className={`jx-point-card tone-${pt.tone}`}>
                    <div className="jx-point-label">{pt.title}</div>
                    <p className="jx-point-conclusion">{pt.conclusion}</p>
                    <p className="jx-point-basis">{pt.basis}</p>
                  </article>
                ))}
              </div>
            </section>

            {/* 2. 力量账 */}
            <section id="jx-sec-2" className="jx-section">
              <div className="jx-sec-head">
                <h2 className="jx-sec-title">
                  <span className="jx-sec-num">二</span>
                  力量账
                </h2>
                <span className="jx-sec-meta">{report.powerLedger.targetLabel}</span>
              </div>

              <div className="jx-score-hero">
                <div className="jx-score-left">
                  <div
                    className={`jx-score-num ${
                      report.powerLedger.totalScore > 0
                        ? 'pos'
                        : report.powerLedger.totalScore < 0
                          ? 'neg'
                          : 'zero'
                    }`}
                  >
                    {report.powerLedger.totalScore >= 0
                      ? `+${report.powerLedger.totalScore}`
                      : report.powerLedger.totalScore}
                  </div>
                  <div>
                    <div className="jx-grade-title">
                      <span>总评：{report.powerLedger.grade}</span>
                      <span className="jx-chip">区间 {report.powerLedger.threshold}</span>
                      <span className="jx-chip good">排盘定性：{report.powerLedger.coreStrengthLabel}</span>
                    </div>
                    <p className="jx-grade-desc">{report.powerLedger.summary}</p>
                  </div>
                </div>
                <div className="jx-meter-wrap" aria-label={`力量总分 ${report.powerLedger.totalScore}`}>
                  <div className="jx-meter-track">
                    <div className="jx-meter-center" />
                    <div className="jx-meter-pin" style={{ left: `${meterPercent}%` }} />
                  </div>
                  <div className="jx-meter-labels">
                    <span>弱（≤-5）</span>
                    <span>中和（-1~+1）</span>
                    <span>强（≥+5）</span>
                  </div>
                </div>
              </div>

              <div className="jx-table-wrap">
                <table className="jx-ledger-table">
                  <thead>
                    <tr>
                      <th>维度</th>
                      <th>项目</th>
                      <th>分值</th>
                      <th>说明与依据</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.powerLedger.items.map((item) => (
                      <tr key={item.key}>
                        <td style={{ whiteSpace: 'nowrap' }}>{item.category}</td>
                        <td>{item.label}</td>
                        <td
                          className={`jx-delta ${item.delta > 0 ? 'pos' : item.delta < 0 ? 'neg' : 'zero'}`}
                        >
                          {item.delta > 0 ? `+${item.delta}` : item.delta}
                        </td>
                        <td>
                          {item.reason}
                          <span style={{ color: 'var(--hub-ink-muted, #766c5f)' }}>（{item.basis}）</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <details className="jx-details">
                <summary>查看力量账完整评分规则口径（与计算源码同源）</summary>
                <div className="jx-table-wrap" style={{ marginTop: '0.5rem' }}>
                  <table className="jx-ledger-table">
                    <thead>
                      <tr>
                        <th>维度</th>
                        <th>细项</th>
                        <th>分值</th>
                        <th>口径说明</th>
                      </tr>
                    </thead>
                    <tbody>
                      {POWER_LEDGER_RULE_DOCS.map((doc) => (
                        <tr key={`${doc.dimension}-${doc.item}`}>
                          <td style={{ whiteSpace: 'nowrap' }}>{doc.dimension}</td>
                          <td>{doc.item}</td>
                          <td style={{ whiteSpace: 'nowrap', fontWeight: 700 }}>{doc.score}</td>
                          <td>{doc.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </section>

            {/* 3. 神煞 */}
            <section id="jx-sec-3" className="jx-section">
              <div className="jx-sec-head">
                <h2 className="jx-sec-title">
                  <span className="jx-sec-num">三</span>
                  神煞
                </h2>
                <span className="jx-sec-meta">
                  日干 {report.shenSha.dayGan} · 日支 {report.shenSha.dayZhi} · 入卦 {report.shenSha.inHexagramCount}/9 项
                </span>
              </div>

              <div className="jx-shensha-grid">
                {report.shenSha.hits.map((hit) => {
                  const natureClass =
                    hit.rule.nature === '吉神' ? 'good' : hit.rule.nature === '凶煞' ? 'bad' : '';
                  return (
                    <article
                      key={hit.rule.id}
                      className={`jx-ss-card${hit.inHexagram ? ' in-gua' : ''}${
                        hit.hitsYongShen || hit.hitsShiYao ? ' hit-key' : ''
                      }`}
                    >
                      <div className="jx-ss-top">
                        <span className="jx-ss-name">{hit.rule.name}</span>
                        <span className={`jx-ss-nature ${natureClass}`}>{hit.rule.nature}</span>
                      </div>
                      <div className="jx-ss-branch">
                        {hit.rule.basisLabel}（{hit.basisChar}）→ <strong>{hit.targetBranches.join('、')}</strong>
                      </div>
                      <div className="jx-ss-matches">
                        {hit.matches.length > 0 ? (
                          hit.matches.map((m) => (
                            <span
                              key={`${hit.rule.id}-${m.position}`}
                              className={`jx-chip${
                                m.isYongShen || m.isShiYao ? ' key' : ''
                              }`}
                            >
                              {m.lineName}{m.naJia}
                              {m.isYongShen ? '·用' : ''}
                              {m.isShiYao ? '·世' : ''}
                              {m.isYingYao ? '·应' : ''}
                              {m.isChanging ? '·动' : ''}
                              {m.isKong ? '·空' : ''}
                            </span>
                          ))
                        ) : (
                          <span className="jx-chip">
                            {hit.noteTag || '未入卦'}
                          </span>
                        )}
                      </div>
                      <p className="jx-ss-meaning">{hit.rule.meaning}</p>
                    </article>
                  );
                })}
              </div>
              <p className="jx-note">
                查表口径：天乙贵人采通行派「甲戊庚牛羊，乙己鼠猴乡，丙丁猪鸡位，壬癸兔蛇藏，六辛逢马虎」（与排盘核心一致；《渊海子平》别派作庚辛逢虎马）。羊刃采阳干顺进一位、阴干「乙辰/丁己未/辛戌/癸丑」口径。桃花、驿马、华盖、将星、劫煞、灾煞均按日支三合局标准起法。
              </p>
            </section>

            {/* 4. 飞伏 */}
            <section id="jx-sec-4" className="jx-section">
              <div className="jx-sec-head">
                <h2 className="jx-sec-title">
                  <span className="jx-sec-num">四</span>
                  飞伏
                </h2>
                <span className="jx-sec-meta">
                  {report.feiFu.yongShenIsHidden ? '用神伏藏 · 重点关注' : '复用排盘核心伏神算法'}
                </span>
              </div>
              <p className="jx-feifu-lead">{report.feiFu.summary}</p>
              {report.feiFu.allHiddenLines.length > 0 && (
                <div className="jx-feifu-list">
                  {report.feiFu.allHiddenLines.map((ff) => (
                    <article
                      key={`${ff.position}-${ff.fuLiuQin}`}
                      className={`jx-feifu-card${ff.isTargetYongShen ? ' is-target' : ''}`}
                    >
                      <div className="jx-ff-head">
                        <span>
                          {ff.lineName}：伏神{ff.fuLiuQin}{ff.fuNaJia}{ff.fuWuXing} / 飞神{ff.feiLiuQin}{ff.feiNaJia}{ff.feiWuXing}
                        </span>
                        <span className={`jx-chip${ff.isTargetYongShen ? ' key' : ''}`}>
                          {ff.relation}
                          {ff.isTargetYongShen ? ' · 主用神' : ''}
                        </span>
                      </div>
                      <div className="jx-ff-body">
                        <div>{ff.relationAdvice}</div>
                        {ff.availabilityReason && (
                          <div style={{ marginTop: '0.28rem', color: 'var(--hub-ink-muted, #766c5f)' }}>
                            <strong>排盘判据（{getAvailabilityLabel(ff.availabilityStatus)}）：</strong>
                            {ff.availabilityReason}
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* 5. 卦辞爻辞 */}
            <section id="jx-sec-5" className="jx-section">
              <div className="jx-sec-head">
                <h2 className="jx-sec-title">
                  <span className="jx-sec-num">五</span>
                  卦辞爻辞
                </h2>
                <span className="jx-sec-meta">公版《周易》原文 + 自建白话提示</span>
              </div>
              <div className={report.classics.changedName ? 'jx-gua-duo' : 'jx-gua-single'}>
                <article className="jx-classic-box">
                  <div className="jx-classic-k">本卦 · {report.classics.mainName}</div>
                  <p className="jx-classic-text">{report.classics.mainGuaCi}</p>
                  <p className="jx-classic-xiang">《大象》：{report.classics.mainXiangCi}</p>
                  <p className="jx-classic-hint">白话提示：{report.classics.mainHint}</p>
                </article>
                {report.classics.changedName && (
                  <article className="jx-classic-box">
                    <div className="jx-classic-k">变卦 · {report.classics.changedName}</div>
                    <p className="jx-classic-text">{report.classics.changedGuaCi}</p>
                    <p className="jx-classic-xiang">《大象》：{report.classics.changedXiangCi}</p>
                    <p className="jx-classic-hint">白话提示：{report.classics.changedHint}</p>
                  </article>
                )}
              </div>

              {report.classics.movingYaoEntries.length > 0 && (
                <div className="jx-yao-list">
                  {report.classics.movingYaoEntries.map((entry) => (
                    <article key={entry.position} className="jx-classic-box">
                      <div className="jx-classic-k">
                        动爻 · {entry.lineName}（{entry.liuQin}{entry.naJia}{entry.wuXing}{entry.isShiYao ? ' · 世' : ''}）
                      </div>
                      <p className="jx-classic-text">{entry.original}</p>
                      <p className="jx-classic-hint">白话提示：{entry.hint}</p>
                    </article>
                  ))}
                </div>
              )}

              {report.classics.staticRefEntry && (
                <div className="jx-yao-list">
                  <article className="jx-classic-box">
                    <div className="jx-classic-k">
                      静卦世爻参考 · {report.classics.staticRefEntry.lineName}（{report.classics.staticRefEntry.liuQin}）
                    </div>
                    <p className="jx-classic-text">{report.classics.staticRefEntry.original}</p>
                    <p className="jx-classic-hint">{report.classics.staticRefEntry.hint}</p>
                  </article>
                </div>
              )}
            </section>

            {/* 6. 焦氏易林 */}
            <section id="jx-sec-6" className="jx-section">
              <div className="jx-sec-head">
                <h2 className="jx-sec-title">
                  <span className="jx-sec-num">六</span>
                  焦氏易林
                </h2>
                <span className="jx-sec-meta">
                  索引：{report.yilin.key}（已收 {JIAOSHI_YILIN_META.collectedCount}/{JIAOSHI_YILIN_META.totalExpected} 条）
                </span>
              </div>
              {report.yilin.found && report.yilin.entry ? (
                <div className="jx-classic-box">
                  <div className="jx-classic-k">{report.yilin.entry.source} · {report.yilin.entry.key}</div>
                  <p className="jx-yilin-verse">{report.yilin.entry.original}</p>
                  {report.yilin.entry.variantNote && (
                    <p className="jx-note" style={{ marginTop: '0.2rem' }}>{report.yilin.entry.variantNote}</p>
                  )}
                </div>
              ) : (
                <div className="jx-yilin-empty">
                  <strong>待补录：</strong>
                  {report.yilin.message}
                </div>
              )}
              <p className="jx-note">{JIAOSHI_YILIN_META.sourceNote}</p>
            </section>

            {/* 7. 应期日历 */}
            <section id="jx-sec-7" className="jx-section">
              <div className="jx-sec-head">
                <h2 className="jx-sec-title">
                  <span className="jx-sec-num">七</span>
                  应期日历（未来 30 天）
                </h2>
                <span className="jx-sec-meta">起自 {activeCastDate.slice(0, 10)} · 点选日期查看理由</span>
              </div>

              <div className="jx-cal-toolbar">
                <div className="jx-cal-legend">
                  <span><i className="jx-leg-dot critical" />关键触发（值日/冲合/冲空/填实/制飞）</span>
                  <span><i className="jx-leg-dot good" />助益（逢生/逢合/旺/原神）</span>
                  <span><i className="jx-leg-dot warn" />留意（逢冲/墓/忌神）</span>
                </div>
                <button
                  type="button"
                  className={`jx-yao-toggle${onlyKeyDays ? ' moving' : ''}`}
                  aria-pressed={onlyKeyDays}
                  onClick={() => setOnlyKeyDays((v) => !v)}
                >
                  {onlyKeyDays ? '显示全部 30 天' : '仅看关键日'}
                </button>
              </div>

              <div className="jx-cal-grid" role="grid" aria-label="未来 30 天应期日历">
                {visibleDays.map((day) => (
                  <button
                    key={day.dateStr}
                    type="button"
                    className={`jx-day-cell level-${day.level}${selectedDay?.offset === day.offset ? ' selected' : ''}`}
                    onClick={() => setSelectedDayOffset(day.offset)}
                  >
                    <div className="jx-day-top">
                      <span>{day.monthDayLabel} {day.weekday}</span>
                      {day.isCastDay && <span style={{ color: 'var(--hub-cinnabar, #a9372b)', fontWeight: 700 }}>起卦</span>}
                    </div>
                    <div className="jx-day-gz">{day.dayGanZhi}</div>
                    <div className="jx-day-lunar">{day.jieQi ? `${day.jieQi} · ${day.lunarLabel}` : day.lunarLabel}</div>
                    {day.tags.length > 0 && (
                      <div className="jx-day-tags">
                        {day.tags.slice(0, 2).map((t) => (
                          <span key={`${day.dateStr}-${t.type}`} className={`jx-mini-tag ${t.tone}`}>
                            {t.label}
                          </span>
                        ))}
                        {day.tags.length > 2 && (
                          <span className="jx-mini-tag neutral">+{day.tags.length - 2}</span>
                        )}
                      </div>
                    )}
                  </button>
                ))}
              </div>

              {selectedDay && (
                <div className="jx-day-detail">
                  <div className="jx-day-detail-head">
                    <span>
                      {selectedDay.dateStr}（{selectedDay.weekday}）· {selectedDay.dayGanZhi}日 · {selectedDay.lunarLabel}
                      {selectedDay.jieQi ? ` · ${selectedDay.jieQi}` : ''}
                    </span>
                    <span style={{ color: 'var(--hub-ink-muted, #766c5f)', fontSize: '0.78rem' }}>
                      {selectedDay.isCastDay ? '起卦当日' : `第 ${selectedDay.offset + 1} 天（+${selectedDay.offset} 日）`}
                    </span>
                  </div>
                  {selectedDay.tags.length > 0 ? (
                    <ul className="jx-day-detail-list">
                      {selectedDay.tags.map((tag) => (
                        <li key={`${selectedDay.dateStr}-detail-${tag.type}`}>
                          <strong>{tag.label}：</strong>
                          {tag.reason}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="jx-note">该日对主用神无显著值/合/冲/空/墓/生克触发，平论。</p>
                  )}
                </div>
              )}

              <p className="jx-note">
                应期规则说明：依据主用神地支与五行，逐日比对日辰干支（lunar-javascript 历法）。重点标注：① 用神值日/填实出空；② 旬空逢冲（冲空则实）；③ 用神被月/日合住时的冲开日及冲月/冲日解合日；④ 逢合/逢生/长生帝旺；⑤ 入墓/冲墓；⑥ 用神伏藏时的冲克飞神日；⑦ 原神/忌神值日与交节气日。
              </p>
            </section>
          </>
        )}
      </div>
    </div>
  );
};

export default JiexiModule;
