import React, { useMemo, useRef, useState } from 'react';
import { CATEGORIES, QUESTIONS, REFERENCE_DATA, type QuizQuestion } from './data';
import {
  applyRecordToState,
  buildRound,
  checkAnswer,
  createEmptyState,
  getQuestionBuckets,
  loadQuizState,
  normalizeState,
  pickSmartRandomRound,
  saveQuizState,
  summarizeSession,
  type QuizAppState,
  type QuizSession,
} from './logic';
import './quiz.css';

type QuizView = 'home' | 'quiz' | 'report' | 'wrongbook';
type BookTab = 'wrong' | 'unseen' | 'done';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const QuizModule: React.FC = () => {
  const initial = useMemo(() => loadQuizState(), []);
  const [appState, setAppState] = useState<QuizAppState>(initial.state);
  const [storageWarning, setStorageWarning] = useState<boolean>(!initial.storageAvailable);
  const [view, setView] = useState<QuizView>('home');
  const [session, setSession] = useState<QuizSession | null>(null);
  const [bookTab, setBookTab] = useState<BookTab>('wrong');
  const [refOpen, setRefOpen] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const categoryMap = useMemo(() => {
    const map: Record<string, (typeof CATEGORIES)[number]> = {};
    for (const c of CATEGORIES) map[c.id] = c;
    return map;
  }, []);

  const questionMap = useMemo(() => {
    const map: Record<number, QuizQuestion> = {};
    for (const q of QUESTIONS) map[q.id] = q;
    return map;
  }, []);

  const buckets = useMemo(() => getQuestionBuckets(appState, QUESTIONS), [appState]);

  const persist = (next: QuizAppState) => {
    setAppState(next);
    const ok = saveQuizState(next);
    if (!ok) setStorageWarning(true);
  };

  const startSession = (opts: {
    mode: QuizSession['mode'];
    categoryId?: string | null;
    modeLabel: string;
    sourceQuestions: QuizQuestion[];
    limit?: number;
    smartRandom?: boolean;
  }) => {
    if (opts.sourceQuestions.length === 0) return;
    const limit = opts.limit ?? opts.sourceQuestions.length;
    const questions = opts.smartRandom
      ? pickSmartRandomRound(opts.sourceQuestions, appState, limit)
      : buildRound(opts.sourceQuestions, limit);
    const nextSession: QuizSession = {
      mode: opts.mode,
      categoryId: opts.categoryId ?? null,
      modeLabel: opts.modeLabel,
      sourceIds: opts.sourceQuestions.map((q) => q.id),
      limit,
      questions,
      index: 0,
      records: new Array(questions.length).fill(null),
      answeredCurrent: false,
    };
    setSession(nextSession);
    persist({ ...appState, savedSession: nextSession });
    setView('quiz');
  };

  const handleSelectOption = (displayIdx: number) => {
    if (!session) return;
    if (session.records[session.index]) return;
    const pq = session.questions[session.index];
    const rec = checkAnswer(pq, displayIdx);
    const nextRecords = session.records.slice();
    nextRecords[session.index] = rec;
    const nextSession: QuizSession = {
      ...session,
      records: nextRecords,
      answeredCurrent: true,
    };
    const nextState = applyRecordToState({ ...appState, savedSession: nextSession }, rec);
    setSession(nextSession);
    persist(nextState);
  };

  const handleNext = () => {
    if (!session) return;
    if (session.index < session.questions.length - 1) {
      const nextSession: QuizSession = {
        ...session,
        index: session.index + 1,
        answeredCurrent: !!session.records[session.index + 1],
      };
      setSession(nextSession);
      persist({ ...appState, savedSession: nextSession });
    } else {
      persist({ ...appState, savedSession: null });
      setView('report');
    }
  };

  const handleResume = () => {
    if (!appState.savedSession) return;
    setSession(appState.savedSession);
    setView('quiz');
  };

  const handleDiscardResume = () => {
    persist({ ...appState, savedSession: null });
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(appState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'liuyao-quiz-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const txt = await file.text();
      const parsed = normalizeState(JSON.parse(txt));
      persist(parsed);
    } catch {
      // 忽略无效文件
    }
    e.target.value = '';
  };

  const handleResetAll = () => {
    if (window.confirm('确认清空全部做题进度与错题记录吗？')) {
      setSession(null);
      persist(createEmptyState());
      setView('home');
    }
  };

  const saved = appState.savedSession;
  const hasResume = !!(saved && saved.questions.length > 0 && saved.records.filter(Boolean).length < saved.questions.length);

  const currentPQ = session?.questions[session.index] ?? null;
  const currentRec = session?.records[session.index] ?? null;
  const reportSummary = session && view === 'report' ? summarizeSession(session) : null;

  const bookIds = bookTab === 'wrong' ? buckets.wrongIds : bookTab === 'unseen' ? buckets.unseenIds : buckets.doneIds;

  return (
    <div className="mod-quiz">
      <div className="app">
        {/* 顶部栏 */}
        <header className="topbar">
          <div
            className="brand"
            role="button"
            tabIndex={0}
            onClick={() => setView('home')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setView('home')}
          >
            <div className="brand-mark" aria-hidden="true">䷎</div>
            <div>
              <h2 className="brand-title">六爻题库</h2>
              <div className="brand-sub">60 题 · 六类各 10 题温故巩固</div>
            </div>
          </div>

          <div className="top-stats">
            <span className="pill">已做 <strong>{buckets.doneIds.length}/{buckets.total}</strong></span>
            <span className="pill">未做 <strong>{buckets.unseenIds.length}</strong></span>
            <span className="pill is-wrong">错题 <strong>{buckets.wrongIds.length}</strong></span>
            <button type="button" className="btn-ghost" onClick={() => setView('wrongbook')}>
              错题与未做
            </button>
          </div>
        </header>

        {storageWarning && (
          <div className="storage-warning">
            当前环境 localStorage 不可用，做题进度仅保留在当前页面会话内，可使用下方导出 JSON 备份。
          </div>
        )}

        {/* 首页 */}
        {view === 'home' && (
          <main>
            {hasResume && saved && (
              <div className="card resume-card">
                <div>
                  <div className="resume-title">上次答题未完成：{saved.modeLabel}</div>
                  <div className="resume-desc">
                    已答 {saved.records.filter(Boolean).length} / {saved.questions.length} 题，已自动保存断点。
                  </div>
                </div>
                <div className="resume-actions">
                  <button type="button" className="btn btn-primary" onClick={handleResume}>继续答题</button>
                  <button type="button" className="btn" onClick={handleDiscardResume}>放弃</button>
                </div>
              </div>
            )}

            <section className="card hero">
              <div className="wuxing-bar" aria-hidden="true">
                <span style={{ background: 'var(--wood)' }} />
                <span style={{ background: 'var(--fire)' }} />
                <span style={{ background: 'var(--earth)' }} />
                <span style={{ background: 'var(--metal)' }} />
                <span style={{ background: 'var(--water)' }} />
              </div>
              <h1 className="hero-title">今日六爻巩固练习</h1>
              <p className="hero-sub">共 60 题，六类各 10 题。自动记录已做题、未做题、错题与中途断点，刷新不丢失。</p>

              <div className="progress-strip">
                <div className="stat-box">
                  <div className="stat-val">{buckets.doneIds.length}/{buckets.total}</div>
                  <div className="stat-lbl">已做题</div>
                </div>
                <div className="stat-box">
                  <div className="stat-val">{buckets.unseenIds.length}</div>
                  <div className="stat-lbl">未做题</div>
                </div>
                <div className="stat-box">
                  <div className="stat-val" style={{ color: 'var(--err)' }}>{buckets.wrongIds.length}</div>
                  <div className="stat-lbl">待重练错题</div>
                </div>
                <div className="stat-box">
                  <div className="stat-val">
                    {appState.totalAnswered > 0 ? `${Math.round((appState.totalCorrect / appState.totalAnswered) * 100)}%` : '—'}
                  </div>
                  <div className="stat-lbl">累计正确率</div>
                </div>
              </div>

              <div className="mode-grid">
                <button
                  type="button"
                  className="mode-btn primary"
                  disabled={buckets.unseenIds.length === 0}
                  onClick={() =>
                    startSession({
                      mode: 'unseen',
                      modeLabel: '刷未做题',
                      sourceQuestions: QUESTIONS.filter((q) => buckets.unseenIds.includes(q.id)),
                      limit: 20,
                    })
                  }
                >
                  <strong>{buckets.unseenIds.length > 0 ? `刷未做题（${buckets.unseenIds.length}题）` : '未做题已刷完'}</strong>
                  <span>{buckets.unseenIds.length > 0 ? '只出还没做过的题，每次最多 20 题' : '60 题均已作答过'}</span>
                </button>

                <button
                  type="button"
                  className="mode-btn"
                  onClick={() =>
                    startSession({
                      mode: 'random',
                      modeLabel: '随机 20 题',
                      sourceQuestions: QUESTIONS,
                      limit: 20,
                      smartRandom: true,
                    })
                  }
                >
                  <strong>随机 20 题</strong>
                  <span>优先从未做题抽取，不够自动补全</span>
                </button>

                <button
                  type="button"
                  className="mode-btn"
                  disabled={buckets.wrongIds.length === 0}
                  onClick={() =>
                    startSession({
                      mode: 'wrong',
                      modeLabel: '错题重练',
                      sourceQuestions: QUESTIONS.filter((q) => buckets.wrongIds.includes(q.id)),
                      limit: buckets.wrongIds.length,
                    })
                  }
                >
                  <strong>{buckets.wrongIds.length > 0 ? `错题重练（${buckets.wrongIds.length}题）` : '错题重练'}</strong>
                  <span>{buckets.wrongIds.length > 0 ? '答对移出错题本' : '当前没有待重练错题'}</span>
                </button>

                <button type="button" className="mode-btn" onClick={() => setView('wrongbook')}>
                  <strong>错题与未做记录</strong>
                  <span>查看错题本、未做清单与已做历史</span>
                </button>
              </div>
            </section>

            <div className="section-head">
              <h3>按类刷题</h3>
              <span>点击任意分类开始该类 10 题</span>
            </div>

            <div className="cat-grid">
              {CATEGORIES.map((cat) => {
                const catQs = QUESTIONS.filter((q) => q.category === cat.id);
                const cb = getQuestionBuckets(appState, catQs);
                const stat = appState.categoryStats[cat.id] ?? { answered: 0, correct: 0 };
                const acc = stat.answered > 0 ? Math.round((stat.correct / stat.answered) * 100) : 0;
                const pctDone = cb.total > 0 ? Math.round((cb.doneIds.length / cb.total) * 100) : 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className="cat-card"
                    style={{ '--cat-color': cat.color, '--cat-soft': cat.soft } as React.CSSProperties}
                    onClick={() =>
                      startSession({
                        mode: 'category',
                        categoryId: cat.id,
                        modeLabel: `按类刷题 · ${cat.name}`,
                        sourceQuestions: catQs,
                        limit: catQs.length,
                      })
                    }
                  >
                    <div className="cat-top">
                      <span className="cat-name">{cat.name}</span>
                      <span className="cat-badge">{cat.wuxing} · {cb.total}题</span>
                    </div>
                    <div className="cat-desc">{cat.desc}</div>
                    <div className="mini-bar"><i style={{ width: `${pctDone}%` }} /></div>
                    <div className="cat-meta">
                      <span>已做 {cb.doneIds.length}/{cb.total}{stat.answered > 0 ? `（${acc}%）` : ''}</span>
                      <span>未做 {cb.unseenIds.length}{cb.wrongIds.length > 0 ? ` · 错 ${cb.wrongIds.length}` : ''}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <section className="card ref-card">
              <button
                type="button"
                className="ref-toggle"
                onClick={() => setRefOpen((v) => !v)}
              >
                <span>速查参考（八卦五行 / 纳甲 / 地山谦 / 六亲 / 三合局）</span>
                <span>{refOpen ? '收起 ▲' : '展开 ▼'}</span>
              </button>
              {refOpen && (
                <div className="ref-body">
                  <div className="ref-row"><div className="ref-key">八卦五行</div><div>{REFERENCE_DATA.baguaWuxing}</div></div>
                  <div className="ref-row">
                    <div className="ref-key">纳甲（内/外）</div>
                    <div>{Object.entries(REFERENCE_DATA.najia).map(([k, v]) => `${k} ${v}`).join('；')}（自下而上）</div>
                  </div>
                  <div className="ref-row">
                    <div className="ref-key">地山谦</div>
                    <div>{REFERENCE_DATA.dishanqian.palace}，{REFERENCE_DATA.dishanqian.shiYing}，地支 {REFERENCE_DATA.dishanqian.branches}，六亲 {REFERENCE_DATA.dishanqian.liuqin}</div>
                  </div>
                  <div className="ref-row"><div className="ref-key">六亲定义</div><div>{REFERENCE_DATA.liuqin}</div></div>
                  <div className="ref-row"><div className="ref-key">三合局</div><div>{REFERENCE_DATA.sanhe}</div></div>
                </div>
              )}
            </section>

            <div className="home-footer-tools">
              <button type="button" className="btn" onClick={handleExport}>导出进度 JSON</button>
              <button type="button" className="btn" onClick={() => fileInputRef.current?.click()}>导入进度 JSON</button>
              <input ref={fileInputRef} type="file" accept="application/json" style={{ display: 'none' }} onChange={handleImport} />
              <button type="button" className="btn btn-danger" onClick={handleResetAll}>重置全部进度</button>
            </div>
          </main>
        )}

        {/* 答题视图 */}
        {view === 'quiz' && session && currentPQ && (
          <main>
            <div className="quiz-nav">
              <button type="button" className="btn" onClick={() => setView('home')}>← 返回首页</button>
              <span className="pill">{session.modeLabel} · 第 {session.index + 1} / {session.questions.length} 题</span>
            </div>

            <div className="progress-track">
              <i style={{ width: `${((session.index + 1) / session.questions.length) * 100}%` }} />
            </div>

            <article className="card quiz-card">
              <div className="quiz-meta">
                <span className="cat-badge" style={{ color: categoryMap[currentPQ.category]?.color }}>
                  {categoryMap[currentPQ.category]?.name ?? currentPQ.category}
                </span>
                <span className="q-num">题号 #{currentPQ.id}</span>
              </div>

              <h2 className="quiz-q">{currentPQ.question}</h2>

              <div className="options">
                {currentPQ.displayOptions.map((opt, idx) => {
                  const answered = !!currentRec;
                  const isCorrectOpt = idx === currentPQ.displayAnswer;
                  const isSelected = currentRec?.selectedDisplayIndex === idx;
                  const cls = [
                    'option',
                    answered && isCorrectOpt ? 'is-correct' : '',
                    answered && isSelected && !isCorrectOpt ? 'is-wrong' : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <button
                      key={`${currentPQ.id}-${idx}`}
                      type="button"
                      className={cls}
                      disabled={answered}
                      onClick={() => handleSelectOption(idx)}
                    >
                      <span className="opt-key">{OPTION_LETTERS[idx]}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {currentRec && (
                <div className={`feedback ${currentRec.isCorrect ? 'is-ok' : 'is-err'}`}>
                  <div className="fb-title">
                    {currentRec.isCorrect ? '回答正确' : `回答有误，正确答案：${OPTION_LETTERS[currentPQ.displayAnswer]}`}
                  </div>
                  <div className="fb-exp">{currentPQ.explanation}</div>
                </div>
              )}

              <div className="quiz-actions">
                <button type="button" className="btn btn-primary" disabled={!currentRec} onClick={handleNext}>
                  {session.index < session.questions.length - 1 ? '下一题 →' : '查看本轮成绩'}
                </button>
              </div>
            </article>
          </main>
        )}

        {/* 成绩报告 */}
        {view === 'report' && session && reportSummary && (
          <main className="card report-card">
            <h2 className="hero-title">本轮练习结算</h2>
            <div className="report-score">{reportSummary.correct} / {reportSummary.total}</div>
            <p className="hero-sub">正确率 {reportSummary.scorePct}% · {session.modeLabel}</p>

            <div className="report-cat-grid">
              {Object.entries(reportSummary.byCat).map(([catId, s]) => (
                <div key={catId} className="stat-box">
                  <div className="stat-val">{s.correct}/{s.answered}</div>
                  <div className="stat-lbl">{categoryMap[catId]?.name ?? catId}</div>
                </div>
              ))}
            </div>

            {reportSummary.wrongRecords.length > 0 && (
              <div className="wrong-summary">
                <h4>本轮错题（{reportSummary.wrongRecords.length}）</h4>
                {reportSummary.wrongRecords.map((r) => {
                  const q = questionMap[r.questionId];
                  if (!q) return null;
                  return (
                    <div key={r.questionId} className="wb-item">
                      <div className="wb-q">#{q.id} {q.question}</div>
                      <div className="wb-a">正解：{q.options[q.answer]}</div>
                      <div className="wb-exp">{q.explanation}</div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="report-actions">
              {reportSummary.wrongRecords.length > 0 && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    startSession({
                      mode: 'wrong',
                      modeLabel: '本轮错题重练',
                      sourceQuestions: reportSummary.wrongRecords
                        .map((r) => questionMap[r.questionId])
                        .filter((q): q is QuizQuestion => !!q),
                    })
                  }
                >
                  重练本轮错题
                </button>
              )}
              <button type="button" className="btn" onClick={() => setView('home')}>返回首页</button>
            </div>
          </main>
        )}

        {/* 错题与未做本 */}
        {view === 'wrongbook' && (
          <main className="card">
            <div className="quiz-nav">
              <button type="button" className="btn" onClick={() => setView('home')}>← 返回首页</button>
              <div className="wb-tabs">
                <button type="button" className={`btn ${bookTab === 'wrong' ? 'btn-primary' : ''}`} onClick={() => setBookTab('wrong')}>
                  错题 ({buckets.wrongIds.length})
                </button>
                <button type="button" className={`btn ${bookTab === 'unseen' ? 'btn-primary' : ''}`} onClick={() => setBookTab('unseen')}>
                  未做 ({buckets.unseenIds.length})
                </button>
                <button type="button" className={`btn ${bookTab === 'done' ? 'btn-primary' : ''}`} onClick={() => setBookTab('done')}>
                  已做 ({buckets.doneIds.length})
                </button>
              </div>
            </div>

            {bookIds.length === 0 ? (
              <div className="empty-state">当前清单暂无题目。</div>
            ) : (
              <>
                <div className="wb-toolbar">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() =>
                      startSession({
                        mode: 'book',
                        modeLabel: bookTab === 'wrong' ? '错题本重练' : bookTab === 'unseen' ? '未做题练习' : '已做题复习',
                        sourceQuestions: bookIds.map((id) => questionMap[id]).filter((q): q is QuizQuestion => !!q),
                        limit: 20,
                      })
                    }
                  >
                    练习此列表（最多 20 题）
                  </button>
                  {bookTab === 'wrong' && (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => persist({ ...appState, wrongIds: [] })}
                    >
                      清空错题本
                    </button>
                  )}
                </div>
                <div className="wb-list">
                  {bookIds.map((id) => {
                    const q = questionMap[id];
                    if (!q) return null;
                    return (
                      <div key={id} className="wb-item">
                        <div className="wb-q">
                          <span className="q-num">#{q.id}</span> [{categoryMap[q.category]?.name}] {q.question}
                        </div>
                        {bookTab !== 'unseen' && (
                          <>
                            <div className="wb-a">正解：{q.options[q.answer]}</div>
                            <div className="wb-exp">{q.explanation}</div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </main>
        )}
      </div>
    </div>
  );
};

export default QuizModule;
