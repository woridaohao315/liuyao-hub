import { useEffect, useState } from 'react';
import { toLiuyaoCanonicalText } from '../core/domains/liuyao/index.js';
import { getPalaceInfo } from '../core/domains/liuyao/calculate.js';
import type { DivinationCaseRecord, VerificationStatus } from '../types/case.js';
import { METHOD_LABEL, ORDER_LABEL, POS_LABEL, VERIFICATION_LABEL } from '../data/najia.js';
import { AnalysisPanel } from './AnalysisPanel.js';
import { LineRow } from './LineRow.js';
import { HexagramGlyphSvg } from './YaoGlyph.js';

interface HexagramChartProps {
  record: DivinationCaseRecord;
  isArchiveView: boolean;
  onUpdateMeta?: (id: string, patch: { notes: string; verification: VerificationStatus }) => Promise<unknown>;
  onSaveCopy?: () => void;
  readOnly?: boolean;
}

export function HexagramChart({ record, isArchiveView, onUpdateMeta, onSaveCopy, readOnly = false }: HexagramChartProps) {
  const r = record.snapshot;
  const gz = r.ganZhiTime;
  const shi = r.fullYaos.find((y) => y.isShiYao);
  const ying = r.fullYaos.find((y) => y.isYingYao);
  const palace = getPalaceInfo(r.fullYaos.map((y) => y.type).join(''));
  const orderLabel = palace ? ORDER_LABEL[palace.order] || '' : '';
  const changingCount = r.fullYaos.filter((y) => y.isChanging).length;
  const mainYongPositions = new Set(
    r.yongShen.map((g) => g.selected.position).filter((p): p is number => typeof p === 'number'),
  );

  const baseBits = r.fullYaos.map((y) => y.type);
  const chgFlags = r.fullYaos.map((y) => y.isChanging);
  const changedBits = r.fullYaos.map((y) => (y.isChanging ? 1 - y.type : y.type));

  const [copyMsg, setCopyMsg] = useState('');
  const [noteDraft, setNoteDraft] = useState(record.notes);
  const [verifyDraft, setVerifyDraft] = useState<VerificationStatus>(record.verification);
  const [noteSavedMsg, setNoteSavedMsg] = useState('');

  useEffect(() => {
    setNoteDraft(record.notes);
    setVerifyDraft(record.verification);
    setCopyMsg('');
    setNoteSavedMsg('');
  }, [record.id, record.notes, record.verification]);

  const handleCopy = async () => {
    const text = toLiuyaoCanonicalText(r);
    try {
      await navigator.clipboard.writeText(text);
      setCopyMsg('已复制排盘文本');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      setCopyMsg('已复制排盘文本');
    }
  };

  const handleSaveNote = async () => {
    if (!onUpdateMeta) return;
    await onUpdateMeta(record.id, { notes: noteDraft, verification: verifyDraft });
    setNoteSavedMsg('断语与应验状态已保存');
  };

  return (
    <div key={record.id} id="result" className="result-reveal">
      {isArchiveView && (
        <div className="viewing-banner">
          <span>
            正在回看卦例存档 · {record.castDate.replace('T', ' ')} · {METHOD_LABEL[record.method] || record.method}
            {record.isSample ? '（预置示例）' : ''}
          </span>
          <span className={`mini-mark verify-${record.verification}`}>
            {VERIFICATION_LABEL[record.verification]}
          </span>
        </div>
      )}

      <div className="hex-hero">
        <div className="hex-pair">
          <div className="hex-node">
            <HexagramGlyphSvg bits={baseBits} changingFlags={chgFlags} />
            <div>
              <div className="hex-node-label">本卦</div>
              <h2 className="hex-node-name">{r.hexagramName}</h2>
              <div className="hex-node-sub">
                {r.hexagramGong}宫·{r.hexagramElement}
                {orderLabel ? `·${orderLabel}` : ''}
              </div>
            </div>
          </div>

          {r.changedHexagramName ? (
            <>
              <div className="hex-arrow" aria-hidden="true">
                <span className="hex-arrow-text">{changingCount}爻动</span>
                <span className="hex-arrow-line" />
              </div>
              <div className="hex-node">
                <HexagramGlyphSvg bits={changedBits} />
                <div>
                  <div className="hex-node-label">变卦</div>
                  <h2 className="hex-node-name">{r.changedHexagramName}</h2>
                  <div className="hex-node-sub">
                    {r.changedHexagramGong || ''}宫·{r.changedHexagramElement || ''}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <span className="hex-static-badge">静卦无变</span>
          )}
        </div>
      </div>

      {r.question && (
        <div className="question-quote">
          <span>所问</span>
          {r.question}
        </div>
      )}

      <div className="meta-strip">
        <div className="meta-item">
          <strong>宫位世应</strong>
          <span>
            {r.hexagramGong}宫·{r.hexagramElement}
            {orderLabel ? `·${orderLabel}` : ''}；世在{shi ? POS_LABEL[shi.position - 1] : '?'}，应在
            {ying ? POS_LABEL[ying.position - 1] : '?'}
            {record.yongShenNote ? `；${record.yongShenNote}` : ''}
          </span>
        </div>
        <div className="meta-item">
          <strong>四柱干支与旬空</strong>
          <span>
            {gz.year.gan}{gz.year.zhi}年 {gz.month.gan}{gz.month.zhi}月 {gz.day.gan}{gz.day.zhi}日 {gz.hour.gan}{gz.hour.zhi}时（{gz.xun}，旬空 {r.kongWang.kongDizhi.join('')}）
          </span>
        </div>
      </div>

      {r.guaCi && (
        <div className="guaci-block">
          <p><span className="guaci-key">卦辞</span>{r.guaCi}</p>
          {r.xiangCi && <p><span className="guaci-key">象辞</span>{r.xiangCi}</p>}
        </div>
      )}

      <div className="table-wrap">
        <table className="pan-table">
          <thead>
            <tr>
              <th>爻位</th>
              <th>六神</th>
              <th>六亲纳甲</th>
              <th>爻象</th>
              <th>印记</th>
              <th>状态</th>
              <th>旺衰</th>
              <th>变爻</th>
              <th>伏神</th>
            </tr>
          </thead>
          <tbody>
            {[...r.fullYaos].reverse().map((y) => (
              <LineRow key={y.position} result={r} yao={y} isYongMain={mainYongPositions.has(y.position)} />
            ))}
          </tbody>
        </table>
      </div>

      <AnalysisPanel result={r} />

      {!readOnly && (
        <div className="active-case-note-bar">
          <div className="active-case-note-bar-head">
            <span>断语备注与应验</span>
            <div className="verify-pills">
              {(['pending', 'verified', 'unverified'] as VerificationStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`verify-pill${verifyDraft === st ? ' active' : ''}`}
                  onClick={() => setVerifyDraft(st)}
                >
                  {VERIFICATION_LABEL[st]}
                </button>
              ))}
            </div>
          </div>
          <textarea
            placeholder="记录断语、灵感或后续应验反馈……"
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
          />
          <div className="actions" style={{ margin: '8px 0 0' }}>
            <button type="button" className="btn btn-sm" onClick={handleSaveNote}>
              保存断语与状态
            </button>
            {noteSavedMsg && <span className="action-msg">{noteSavedMsg}</span>}
          </div>
        </div>
      )}

      <div className="actions">
        <button id="copy-btn" className="btn" type="button" onClick={handleCopy}>
          复制排盘文本
        </button>
        {!readOnly && onSaveCopy && (
          <button id="save-btn" className="btn" type="button" onClick={onSaveCopy}>
            另存为新卦例
          </button>
        )}
        {copyMsg && <span className="action-msg">{copyMsg}</span>}
      </div>

      <details className="canonical-wrap">
        <summary>排盘文本（canonical）</summary>
        <pre id="canonical-text">{toLiuyaoCanonicalText(r)}</pre>
      </details>
    </div>
  );
}
