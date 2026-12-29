import type { LiuyaoOutput } from '../core/domains/liuyao/index.js';
import { POS_LABEL, SOURCE_LABEL } from '../data/najia.js';

interface AnalysisPanelProps {
  result: LiuyaoOutput;
}

export function AnalysisPanel({ result }: AnalysisPanelProps) {
  const extras = [
    result.nuclearHexagram ? `互卦 ${result.nuclearHexagram.name}` : '',
    result.oppositeHexagram ? `错卦 ${result.oppositeHexagram.name}` : '',
    result.reversedHexagram ? `综卦 ${result.reversedHexagram.name}` : '',
    result.guaShen ? `卦身 ${result.guaShen.branch || ''}` : '',
    result.liuChongGuaInfo?.isLiuChongGua ? '六冲卦' : '',
    result.liuHeGuaInfo?.isLiuHeGua ? '六合卦' : '',
    result.sanHeAnalysis?.fullSanHe ? `三合 ${result.sanHeAnalysis.fullSanHe.name}` : '',
    result.guaFanFuYin?.description || '',
  ]
    .filter(Boolean)
    .join(' · ');

  const recs = result.timeRecommendations || [];
  const fuList = result.fuShen || [];
  const warnings = result.warnings || [];

  return (
    <>
      {extras && <div className="extras-line">{extras}</div>}

      {result.yongShen.map((group) => {
        const sel = group.selected;
        const sys = result.shenSystemByYongShen.find((s) => s.targetLiuQin === group.targetLiuQin);
        const sysText = sys
          ? [
              sys.yuanShen ? `原神 ${sys.yuanShen.liuQin}（${sys.yuanShen.wuXing}）` : '',
              sys.jiShen ? `忌神 ${sys.jiShen.liuQin}（${sys.jiShen.wuXing}）` : '',
              sys.chouShen ? `仇神 ${sys.chouShen.liuQin}（${sys.chouShen.wuXing}）` : '',
            ]
              .filter(Boolean)
              .join('，')
          : '';

        return (
          <div key={group.targetLiuQin} className="section-block">
            <h3 className="section-head">用神 · {group.targetLiuQin}</h3>
            <div className="section-body">
              <div className="yong-primary">
                主用：{sel.position ? POS_LABEL[sel.position - 1] : ''} {sel.liuQin}
                {sel.naJia || ''}
                {sel.element}（{SOURCE_LABEL[sel.source] || sel.source}，{sel.strengthLabel}，{sel.movementLabel}
                {sel.isShiYao ? '，持世' : ''}
                {sel.isYingYao ? '，临应' : ''}）
              </div>
              <p>{group.selectionNote}</p>
              {sel.evidence.length > 0 && (
                <p className="muted">判据：{sel.evidence.join('、')}</p>
              )}
              {group.candidates.length > 0 && (
                <ul>
                  {group.candidates.map((c, idx) => (
                    <li key={idx}>
                      同类：{c.position ? POS_LABEL[c.position - 1] : ''} {c.liuQin}
                      {c.naJia || ''}
                      {c.element}（{SOURCE_LABEL[c.source] || c.source}，{c.strengthLabel}，{c.movementLabel}）
                      {c.evidence.length > 0 ? `：${c.evidence.join('、')}` : ''}
                    </li>
                  ))}
                </ul>
              )}
              {sysText && <p className="shen-sys-line">神系：{sysText}</p>}
            </div>
          </div>
        );
      })}

      {recs.length > 0 && (
        <div className="section-block">
          <h3 className="section-head">应期线索</h3>
          <div className="section-body">
            <ul>
              {recs.map((t, idx) => (
                <li key={idx}>
                  <strong>{t.trigger}</strong>（{t.basis.join('、')}）：{t.description}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {fuList.length > 0 && (
        <div className="section-block">
          <h3 className="section-head">伏神</h3>
          <div className="section-body">
            <ul>
              {fuList.map((f, idx) => (
                <li key={idx}>
                  {f.liuQin} {f.naJia}
                  {f.wuXing} 伏于{POS_LABEL[f.feiShenPosition - 1]}（{f.availabilityReason}）
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="warnings-box">{warnings.join('；')}</div>
      )}
    </>
  );
}
