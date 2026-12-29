import React, { useEffect, useMemo, useState } from 'react';
import { HexagramChart } from '../paipan/components/HexagramChart';
import type { DivinationCaseRecord } from '../paipan/types/case';
import '../paipan/styles/scoped.css';
import {
  CASE_SOURCES,
  CASE_STATUSES,
  STUDY_CASES,
  type CaseSource,
  type CaseStudyStatus,
  type StudyCaseItem,
} from './data';
import {
  computeAllHexSummaries,
  computeStudyCaseRecord,
  filterStudyCases,
  getStudyCaseStats,
  type ComputedHexSummary,
} from './logic';
import './cases.css';

export const CasesModule: React.FC = () => {
  const [sourceFilter, setSourceFilter] = useState<'' | CaseSource>('');
  const [statusFilter, setStatusFilter] = useState<'' | CaseStudyStatus>('');
  const [keyword, setKeyword] = useState<string>('');
  const [summaries, setSummaries] = useState<Record<string, ComputedHexSummary>>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeRecord, setActiveRecord] = useState<DivinationCaseRecord | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [blindMode, setBlindMode] = useState<boolean>(false);

  const stats = useMemo(() => getStudyCaseStats(STUDY_CASES), []);
  const filtered = useMemo(
    () => filterStudyCases(STUDY_CASES, { source: sourceFilter, status: statusFilter, keyword }),
    [sourceFilter, statusFilter, keyword],
  );

  // 初始化计算列表各卦名与四柱摘要
  useEffect(() => {
    let alive = true;
    computeAllHexSummaries(STUDY_CASES).then((map) => {
      if (alive) setSummaries(map);
    });
    return () => {
      alive = false;
    };
  }, []);

  const activeItem: StudyCaseItem | null = useMemo(
    () => (activeId ? STUDY_CASES.find((c) => c.id === activeId) ?? null : null),
    [activeId],
  );

  const activeIndex = activeItem ? STUDY_CASES.findIndex((c) => c.id === activeItem.id) : -1;

  // 选中某卦例时计算完整排盘快照
  useEffect(() => {
    if (!activeItem) {
      setActiveRecord(null);
      return;
    }
    let alive = true;
    setLoadingDetail(true);
    computeStudyCaseRecord(activeItem)
      .then((rec) => {
        if (alive) setActiveRecord(rec);
      })
      .finally(() => {
        if (alive) setLoadingDetail(false);
      });
    return () => {
      alive = false;
    };
  }, [activeItem]);

  return (
    <div className="mod-cases">
      <div className="cases-shell">
        {!activeItem ? (
          <>
            <header className="cases-header">
              <div>
                <h1 className="cases-title">卦例研读</h1>
                <p className="cases-sub">独立于排盘卦例库，收录自断练习与《增删卜易》经典卦例；支持遮断语自断。</p>
              </div>
              <div className="cases-stat-pills">
                <span className="cs-pill">共 {stats.total} 例</span>
                <span className="cs-pill">自断练习 {stats.bySource['自断练习']}</span>
                <span className="cs-pill">增删卜易 {stats.bySource['增删卜易']}</span>
                <span className="cs-pill">待验 {stats.byStatus['待验']}</span>
                <span className="cs-pill">研读 {stats.byStatus['研读']}</span>
              </div>
            </header>

            <div className="cases-filters" role="region" aria-label="卦例筛选">
              <div className="filter-group" role="group" aria-label="按来源筛选">
                <span className="filter-label">来源</span>
                <button type="button" className={`f-btn${sourceFilter === '' ? ' active' : ''}`} onClick={() => setSourceFilter('')}>
                  全部
                </button>
                {CASE_SOURCES.map((src) => (
                  <button
                    key={src}
                    type="button"
                    className={`f-btn${sourceFilter === src ? ' active' : ''}`}
                    onClick={() => setSourceFilter(src)}
                  >
                    {src}
                  </button>
                ))}
              </div>

              <div className="filter-group" role="group" aria-label="按状态筛选">
                <span className="filter-label">状态</span>
                <button type="button" className={`f-btn${statusFilter === '' ? ' active' : ''}`} onClick={() => setStatusFilter('')}>
                  全部
                </button>
                {CASE_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`f-btn${statusFilter === st ? ' active' : ''}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <input
                type="search"
                className="f-search"
                placeholder="搜问题 / 用神 / 标签 / 断语"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                aria-label="关键词检索卦例"
              />
            </div>

            {filtered.length === 0 ? (
              <div className="cases-empty">当前筛选条件下暂无匹配卦例。</div>
            ) : (
              <div className="cases-grid">
                {filtered.map((item) => {
                  const sum = summaries[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="study-card"
                      onClick={() => setActiveId(item.id)}
                    >
                      <div className="sc-head">
                        <span className="sc-code">卦例 {item.code}</span>
                        <span className="sc-badges">
                          <span className="sc-seal seal-src">{item.source}</span>
                          <span className={`sc-seal seal-st-${item.status}`}>{item.status}</span>
                        </span>
                      </div>

                      <h2 className="sc-q">{item.question}</h2>

                      <div className="sc-hex-row">
                        <span className="sc-hex-name">
                          {sum
                            ? sum.changedHexagramName
                              ? `${sum.hexagramName} → ${sum.changedHexagramName}`
                              : `${sum.hexagramName}（静卦）`
                            : '排盘推演中…'}
                        </span>
                        {sum && (
                          <span className="sc-hex-meta">
                            {sum.gong}宫 · {sum.movingCount === 0 ? '静卦' : `${sum.movingCount}爻动`} · 用神 {item.yongShen}
                          </span>
                        )}
                      </div>

                      <div className="sc-meta-line">
                        {item.source === '增删卜易' && item.timeNote
                          ? item.timeNote
                          : `起卦：${item.castDate.replace('T', ' ')}`}
                        {sum?.kongSummary ? ` · ${sum.kongSummary}` : ''}
                      </div>

                      <div className="sc-tags">
                        {item.tags.map((t) => (
                          <span key={t} className="sc-tag">{t}</span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div>
            <div className="detail-topbar">
              <div className="detail-nav-group">
                <button type="button" className="d-btn" onClick={() => setActiveId(null)}>
                  ← 返回列表
                </button>
                <button
                  type="button"
                  className="d-btn"
                  disabled={activeIndex <= 0}
                  onClick={() => setActiveId(STUDY_CASES[activeIndex - 1].id)}
                >
                  上一例
                </button>
                <button
                  type="button"
                  className="d-btn"
                  disabled={activeIndex >= STUDY_CASES.length - 1}
                  onClick={() => setActiveId(STUDY_CASES[activeIndex + 1].id)}
                >
                  下一例
                </button>
              </div>

              <button
                type="button"
                className={`blind-toggle${blindMode ? ' is-hidden' : ''}`}
                aria-pressed={blindMode}
                onClick={() => setBlindMode((v) => !v)}
              >
                {blindMode ? '已遮断语 · 点击揭晓' : '遮断语自断'}
              </button>
            </div>

            <div className="cases-header" style={{ marginBottom: '0.9rem' }}>
              <div>
                <div className="sc-badges" style={{ marginBottom: '0.35rem' }}>
                  <span className="sc-code">卦例 {activeItem.code}</span>
                  <span className="sc-seal seal-src">{activeItem.source}</span>
                  <span className={`sc-seal seal-st-${activeItem.status}`}>{activeItem.status}</span>
                </div>
                <h1 className="cases-title" style={{ fontSize: '1.35rem', letterSpacing: '0.06em' }}>
                  {activeItem.question}
                </h1>
                {activeItem.timeNote && (
                  <p className="cases-sub" style={{ marginTop: '0.28rem' }}>
                    {activeItem.timeNote}
                  </p>
                )}
              </div>
            </div>

            {/* 复用排盘模块完整盘面组件（只读模式，不动 IndexedDB） */}
            <div className="detail-chart-wrap mod-paipan">
              <div className="folio">
                {loadingDetail || !activeRecord ? (
                  <p style={{ textAlign: 'center', padding: '2rem 0', color: '#766c5f' }}>正在排演完整盘面…</p>
                ) : (
                  <HexagramChart record={activeRecord} isArchiveView={false} readOnly />
                )}
              </div>
            </div>

            {/* 断语 / 原文 / 应验 / 点评 / 验证标准（支持遮断语自断） */}
            <section
              className={`verdict-panel${blindMode ? ' is-blind' : ''}`}
              aria-label="断语与研读点评"
              aria-live="polite"
            >
              {blindMode ? (
                <>
                  <p className="blind-msg">断语、出处、原文与应验已遮蔽——请先结合上方六神、六亲、世应、动变与旬空独立断卦。</p>
                  <button type="button" className="reveal-btn" onClick={() => setBlindMode(false)}>
                    揭晓断语
                  </button>
                </>
              ) : (
                <>
                  {(activeItem.chapter || activeItem.category) && (
                    <div className="vp-meta-row">
                      {activeItem.category && (
                        <span className="vp-meta-pill">占类：{activeItem.category}</span>
                      )}
                      {activeItem.chapter && (
                        <span className="vp-meta-pill">出处：{activeItem.chapter}</span>
                      )}
                    </div>
                  )}
                  {activeItem.originalText && (
                    <div className="vp-block">
                      <span className="vp-label">野鹤断语原文</span>
                      <blockquote className="vp-original">{activeItem.originalText}</blockquote>
                    </div>
                  )}
                  {activeItem.outcome && (
                    <div className="vp-block">
                      <span className="vp-label">原文应验结果</span>
                      <p className="vp-outcome">{activeItem.outcome}</p>
                    </div>
                  )}
                  <div className="vp-block">
                    <span className="vp-label">{activeItem.source === '增删卜易' ? '断语要点（今人概括）' : '核心断语'}</span>
                    <p className="vp-verdict">{activeItem.verdict}</p>
                  </div>
                  <div className="vp-block">
                    <span className="vp-label">研读点评</span>
                    <p className="vp-text">{activeItem.commentary}</p>
                  </div>
                  <div className="vp-block">
                    <span className="vp-label">{activeItem.source === '增删卜易' ? '自断对照标准' : '验证标准'}</span>
                    <p className="vp-text">{activeItem.criteria}</p>
                  </div>
                  <div className="sc-tags">
                    {activeItem.tags.map((t) => (
                      <span key={t} className="sc-tag">{t}</span>
                    ))}
                  </div>
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default CasesModule;
