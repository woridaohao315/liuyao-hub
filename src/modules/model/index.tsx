import React, { useEffect, useMemo, useState } from 'react';
import {
  BRANCHES,
  BRANCH_WX,
  BRANCH_YINYANG,
  PALACE_ORDER,
  STEP_NAMES,
  TRIGRAM_ORDER,
  TRIGRAMS,
  WX_COLORS,
  WX_KE,
  WX_ORDER,
  WX_SHENG,
  YAO_POS_NAMES,
  type TrigramName,
  type WuXing,
} from './data';
import { ALL_GUA, buildModelMiniQuiz, getLiuqin, type GuaInfo } from './logic';
import './model.css';

type ModelTab = 'palace' | 'pipeline' | 'najia' | 'liuqin' | 'quiz';

const STEP_EXPLAIN = [
  '本宫六爻皆同，世在六爻（上爻），应在三爻。',
  '初爻阴阳互变，得一世卦，世在初爻，应在四爻。',
  '续变二爻，得二世卦，世在二爻，应在五爻。',
  '续变三爻，得三世卦，世在三爻，应在上爻。',
  '续变四爻，得四世卦，世在四爻，应在初爻。',
  '续变五爻，得五世卦，世在五爻，应在二爻。',
  '游魂卦：从五世退变四爻，世回四爻，应在初爻。',
  '归魂卦：内卦三爻变回本宫，世回三爻，应在上爻。',
];

export const ModelModule: React.FC = () => {
  const [tab, setTab] = useState<ModelTab>('palace');
  const [palace, setPalace] = useState<TrigramName>('兑');
  const [step, setStep] = useState<number>(5); // 默认地山谦（兑宫五世）
  const [playing, setPlaying] = useState<boolean>(false);

  // 装卦流水线所选卦
  const [pipeGuaName, setPipeGuaName] = useState<string>('地山谦');
  const [pipeStage, setPipeStage] = useState<number>(4);

  // 纳甲地支环所选卦
  const [najiaTri, setNajiaTri] = useState<TrigramName>('乾');

  // 五行六亲图所选我宫五行
  const [meWx, setMeWx] = useState<WuXing>('金');

  // 小测验
  const miniQuiz = useMemo(() => buildModelMiniQuiz(), []);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});

  const palaceGroup = ALL_GUA.byPalace[palace];
  const currentGua: GuaInfo = palaceGroup[step];
  const pipeGua: GuaInfo = ALL_GUA.byName[pipeGuaName] ?? ALL_GUA.byName['地山谦'];
  const activeTri = TRIGRAMS[najiaTri];

  // 自动播放八宫演化
  useEffect(() => {
    if (!playing || tab !== 'palace') return;
    const timer = window.setInterval(() => {
      setStep((s) => (s + 1) % 8);
    }, 1250);
    return () => window.clearInterval(timer);
  }, [playing, tab]);

  // 键盘 ← / → 切步，空格播放暂停
  useEffect(() => {
    if (tab !== 'palace') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'ArrowLeft') {
        setStep((s) => (s - 1 + 8) % 8);
      } else if (e.key === 'ArrowRight') {
        setStep((s) => (s + 1) % 8);
      } else if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab]);

  return (
    <div className="mod-model">
      <div className="app">
        <header className="hero">
          <div>
            <h1 className="hero-title">六爻装卦可视化模型</h1>
            <p className="hero-sub">聚焦纳甲、世应、八宫演化与六亲推导机制 · 源码工程化组件</p>
          </div>
          <div className="wx-legend" aria-label="五行色图例">
            <span>五行色：</span>
            {WX_ORDER.map((wx) => (
              <span
                key={wx}
                className="wx-chip"
                style={{ color: WX_COLORS[wx].fg, background: WX_COLORS[wx].bg, borderColor: WX_COLORS[wx].bd }}
              >
                {wx}
              </span>
            ))}
          </div>
        </header>

        <nav className="tabs" role="tablist" aria-label="装卦模型五页签">
          {[
            ['palace', '1', '八宫演化'],
            ['pipeline', '2', '装卦流水线'],
            ['najia', '3', '纳甲地支环'],
            ['liuqin', '4', '五行六亲图'],
            ['quiz', '5', '小测验'],
          ].map(([key, num, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={`tab-btn ${tab === key ? 'active' : ''}`}
              onClick={() => setTab(key as ModelTab)}
            >
              <span className="tab-num">{num}</span>
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* 页签 1：八宫演化 */}
        {tab === 'palace' && (
          <section className="panel">
            <div className="panel-head">
              <h2>八宫演化：一宫如何变出八卦与世应</h2>
              <span className="muted">键盘 ← / → 切步，空格 播放/暂停</span>
            </div>

            <div className="palace-grid">
              {PALACE_ORDER.map((p) => {
                const t = TRIGRAMS[p];
                return (
                  <button
                    key={p}
                    type="button"
                    className={`palace-btn ${palace === p ? 'active' : ''}`}
                    onClick={() => setPalace(p)}
                  >
                    <span className="sym">{t.symbol}</span>
                    <strong>{p}宫</strong>
                    <span className="wx-mini" style={{ color: WX_COLORS[t.wx].fg }}>{t.wx}</span>
                  </button>
                );
              })}
            </div>

            <div className="step-controls">
              <div className="btn-row">
                <button type="button" className="btn" onClick={() => setStep((s) => (s - 1 + 8) % 8)}>← 上一步</button>
                <button type="button" className={`btn ${playing ? 'btn-dark' : ''}`} onClick={() => setPlaying((p) => !p)}>
                  {playing ? '⏸ 暂停' : '▶ 播放'}
                </button>
                <button type="button" className="btn" onClick={() => setStep((s) => (s + 1) % 8)}>下一步 →</button>
              </div>
              <input
                type="range"
                min={0}
                max={7}
                value={step}
                onChange={(e) => setStep(Number(e.target.value))}
                aria-label="演化步骤滑块"
              />
              <div className="step-labels">
                {STEP_NAMES.map((sn, i) => (
                  <button
                    key={sn}
                    type="button"
                    className={`step-pill ${step === i ? 'active' : ''}`}
                    onClick={() => setStep(i)}
                  >
                    {sn}
                  </button>
                ))}
              </div>
            </div>

            <div className="evo-stage">
              <div className="yao-board">
                {currentGua.yaos
                  .slice()
                  .reverse()
                  .map((yao) => (
                    <div
                      key={yao.pos}
                      className={`yao-row ${yao.isChangedThisStep ? 'is-chg' : ''}`}
                    >
                      <span className="yao-pos">{yao.posName}</span>
                      <div className="yao-bar-wrap">
                        {yao.value === 1 ? (
                          <span className="bar-yang" />
                        ) : (
                          <span className="bar-yin">
                            <i />
                            <i />
                          </span>
                        )}
                      </div>
                      <span className="yao-tags">
                        {yao.isChangedThisStep && <span className="badge badge-chg">变</span>}
                        {yao.isDiffFromBase && !yao.isChangedThisStep && <span className="badge">异</span>}
                        {yao.isShi && <span className="badge badge-shi">世</span>}
                        {yao.isYing && <span className="badge badge-ying">应</span>}
                      </span>
                      <span
                        className="yao-br"
                        style={{ color: WX_COLORS[yao.wx].fg, background: WX_COLORS[yao.wx].bg, borderColor: WX_COLORS[yao.wx].bd }}
                      >
                        {yao.branch}{yao.wx} · {yao.liuqin}
                      </span>
                    </div>
                  ))}
              </div>

              <div className="info-side">
                <div className="gua-head-badge">{palace}宫 · {currentGua.stepName}（第 {step + 1}/8 步）</div>
                <h3 className="gua-big-name">{currentGua.name}</h3>
                <p className="muted">
                  上卦：{currentGua.outerName}{currentGua.outerSymbol}（{currentGua.outerImage}） ·
                  下卦：{currentGua.innerName}{currentGua.innerSymbol}（{currentGua.innerImage}）
                </p>
                <div className="explain-box">{STEP_EXPLAIN[step]}</div>
                <div className="meta-pair-grid">
                  <div className="mini-card">
                    <div className="muted">世爻 / 应爻</div>
                    <strong>世 {YAO_POS_NAMES[currentGua.shiPos - 1]} / 应 {YAO_POS_NAMES[currentGua.yingPos - 1]}</strong>
                  </div>
                  <div className="mini-card">
                    <div className="muted">本宫五行（我）</div>
                    <strong style={{ color: WX_COLORS[currentGua.palaceWx].fg }}>{palace}宫属{currentGua.palaceWx}</strong>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 页签 2：装卦流水线 */}
        {tab === 'pipeline' && (
          <section className="panel">
            <div className="panel-head">
              <h2>装卦流水线：四步拆解任意六十四卦</h2>
              <select
                className="gua-select"
                value={pipeGuaName}
                onChange={(e) => setPipeGuaName(e.target.value)}
                aria-label="选择六十四卦"
              >
                {ALL_GUA.list.map((g) => (
                  <option key={g.name} value={g.name}>
                    {g.name}（{g.palace}宫 · {g.stepName}）
                  </option>
                ))}
              </select>
            </div>

            <div className="pipe-buttons">
              {[
                [1, '① 分上下经卦'],
                [2, '② 定八宫与世应'],
                [3, '③ 纳甲装地支'],
                [4, '④ 配五行六亲'],
              ].map(([st, lbl]) => (
                <button
                  key={st}
                  type="button"
                  className={`step-pill ${pipeStage >= Number(st) ? 'active' : ''}`}
                  onClick={() => setPipeStage(Number(st))}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <div className="pipe-table">
              {pipeGua.yaos
                .slice()
                .reverse()
                .map((y) => (
                  <div key={y.pos} className="pipe-row">
                    <strong>{y.posName}</strong>
                    <span className="muted">{y.isInner ? `内·${pipeGua.innerName}` : `外·${pipeGua.outerName}`}</span>
                    <span>{y.value === 1 ? '⚊ 阳' : '⚋ 阴'}</span>
                    <span>{pipeStage >= 2 ? (y.isShi ? '世' : y.isYing ? '应' : '—') : '·'}</span>
                    <span>{pipeStage >= 3 ? `${y.branch}` : '·'}</span>
                    <span style={{ color: pipeStage >= 4 ? WX_COLORS[y.wx].fg : undefined }}>
                      {pipeStage >= 4 ? `${y.wx} · ${y.liuqin}（${y.liuqinRel}）` : '·'}
                    </span>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* 页签 3：纳甲地支环 */}
        {tab === 'najia' && (
          <section className="panel">
            <div className="panel-head">
              <h2>纳甲地支环：阳顺阴逆隔位纳支</h2>
              <span className="muted">选中经卦：{activeTri.name}（{activeTri.nature}卦 · {activeTri.direction}行）</span>
            </div>

            <div className="palace-grid">
              {TRIGRAM_ORDER.map((name) => {
                const t = TRIGRAMS[name];
                return (
                  <button
                    key={name}
                    type="button"
                    className={`palace-btn ${najiaTri === name ? 'active' : ''}`}
                    onClick={() => setNajiaTri(name)}
                  >
                    <span className="sym">{t.symbol}</span>
                    <strong>{name}</strong>
                    <span className="wx-mini">{t.nature}·{t.direction}</span>
                  </button>
                );
              })}
            </div>

            <div className="najia-layout">
              <svg viewBox="0 0 320 320" className="najia-svg" role="img" aria-label={`${najiaTri}卦纳甲地支环`}>
                <circle cx="160" cy="160" r="120" fill="none" stroke="#c9bfad" strokeWidth="1.2" strokeDasharray="4 4" />
                {BRANCHES.map((b, i) => {
                  const rad = ((i * 30 - 90) * Math.PI) / 180;
                  const x = 160 + Math.cos(rad) * 120;
                  const y = 160 + Math.sin(rad) * 120;
                  const isInner = activeTri.inner.includes(b);
                  const isOuter = activeTri.outer.includes(b);
                  const wx = BRANCH_WX[b];
                  return (
                    <g key={b}>
                      <circle
                        cx={x}
                        cy={y}
                        r={isInner || isOuter ? 21 : 16}
                        fill={isInner ? '#225f9c' : isOuter ? '#8f4e22' : '#fff'}
                        stroke={isInner || isOuter ? '#1e2421' : WX_COLORS[wx].bd}
                        strokeWidth={isInner || isOuter ? 2 : 1.2}
                      />
                      <text
                        x={x}
                        y={y + 5}
                        textAnchor="middle"
                        fontSize={isInner || isOuter ? 15 : 13}
                        fontWeight={isInner || isOuter ? 'bold' : 'normal'}
                        fill={isInner || isOuter ? '#fff' : '#1e2421'}
                      >
                        {b}
                      </text>
                    </g>
                  );
                })}
                <text x="160" y="152" textAnchor="middle" fontSize="24" fontWeight="bold" fill="#1e2421">
                  {activeTri.symbol} {activeTri.name}
                </text>
                <text x="160" y="178" textAnchor="middle" fontSize="12" fill="#4f5853">
                  内 {activeTri.inner.join('')} / 外 {activeTri.outer.join('')}
                </text>
              </svg>

              <div className="explain-box">
                <h3>{activeTri.name}卦纳甲口诀</h3>
                <p><strong>内卦（初二三爻）：</strong>{activeTri.inner.join(' → ')}</p>
                <p><strong>外卦（四五上爻）：</strong>{activeTri.outer.join(' → ')}</p>
                <p><strong>属性规律：</strong>{activeTri.nature}卦纳{activeTri.nature}支（{BRANCH_YINYANG[activeTri.inner[0]]}），按地支顺序{activeTri.direction}行隔一位排布。</p>
              </div>
            </div>
          </section>
        )}

        {/* 页签 4：五行六亲图 */}
        {tab === 'liuqin' && (
          <section className="panel">
            <div className="panel-head">
              <h2>五行六亲图：以卦宫五行为「我」</h2>
              <span className="muted">选择本宫五行查看五种亲属映射</span>
            </div>

            <div className="pipe-buttons">
              {WX_ORDER.map((wx) => (
                <button
                  key={wx}
                  type="button"
                  className={`step-pill ${meWx === wx ? 'active' : ''}`}
                  style={{ borderColor: WX_COLORS[wx].bd, color: meWx === wx ? '#fff' : WX_COLORS[wx].fg, background: meWx === wx ? WX_COLORS[wx].fg : WX_COLORS[wx].bg }}
                  onClick={() => setMeWx(wx)}
                >
                  我宫属{wx}
                </button>
              ))}
            </div>

            <div className="liuqin-grid">
              {WX_ORDER.map((wx) => {
                const lq = getLiuqin(meWx, wx);
                return (
                  <div
                    key={wx}
                    className="lq-card"
                    style={{ borderTopColor: WX_COLORS[wx].fg, background: WX_COLORS[wx].bg }}
                  >
                    <div className="lq-rel" style={{ color: WX_COLORS[wx].fg }}>{lq.rel}</div>
                    <div className="lq-name">{lq.name}</div>
                    <div className="lq-formula">{lq.formula}（爻属{wx}）</div>
                  </div>
                );
              })}
            </div>
            <div className="explain-box" style={{ marginTop: 14 }}>
              <strong>生克闭环：</strong>相生 {WX_ORDER.map((w) => `${w}→${WX_SHENG[w]}`).join('，')}；相克 {WX_ORDER.map((w) => `${w}→${WX_KE[w]}`).join('，')}。
            </div>
          </section>
        )}

        {/* 页签 5：小测验 */}
        {tab === 'quiz' && (
          <section className="panel">
            <div className="panel-head">
              <h2>装卦小测验（{Object.keys(quizAnswers).length}/{miniQuiz.length}）</h2>
              <button type="button" className="btn" onClick={() => setQuizAnswers({})}>重新作答</button>
            </div>
            <div className="mq-list">
              {miniQuiz.map((item, idx) => {
                const picked = quizAnswers[idx];
                return (
                  <div key={idx} className="mq-item">
                    <div className="mq-q">{idx + 1}. {item.question}</div>
                    <div className="mq-opts">
                      {item.options.map((opt) => {
                        const isPicked = picked === opt;
                        const isAns = opt === item.answer;
                        const cls = [
                          'btn',
                          picked && isAns ? 'btn-ok' : '',
                          picked && isPicked && !isAns ? 'btn-bad' : '',
                        ]
                          .filter(Boolean)
                          .join(' ');
                        return (
                          <button
                            key={opt}
                            type="button"
                            className={cls}
                            disabled={!!picked}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [idx]: opt }))}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {picked && <div className="mq-hint">{picked === item.answer ? '✓ 正确。' : '× 再想想。'}{item.hint}</div>}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ModelModule;
