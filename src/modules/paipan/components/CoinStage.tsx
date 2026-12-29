import { getCoinSkin } from '../data/coinSkins.js';
import { POS_LABEL, YAO_LABEL } from '../data/najia.js';
import type { CoinSkinId } from '../types/case.js';
import type { CoinPose } from '../hooks/useShakeRitual.js';
import { Coin } from './Coin.js';
import { SkinPicker } from './SkinPicker.js';
import { CompassBgSvg, YaoBarSvg } from './YaoGlyph.js';

interface CoinStageProps {
  skinId: CoinSkinId;
  onSelectSkin: (id: CoinSkinId) => void;
  shaken: number[];
  faces: [boolean, boolean, boolean];
  poses: [CoinPose, CoinPose, CoinPose];
  isTossing: boolean;
  tossSeq: number;
  verdict: { text: string; mark: string } | null;
  onShakeOne: () => void;
  onSkipToss: () => void;
  onShakeAll: () => void;
  onReset: () => void;
}

const DELAYS = [0, 90, 180];

export function CoinStage({
  skinId,
  onSelectSkin,
  shaken,
  faces,
  poses,
  isTossing,
  tossSeq,
  verdict,
  onShakeOne,
  onSkipToss,
  onShakeAll,
  onReset,
}: CoinStageProps) {
  const skin = getCoinSkin(skinId);

  let guideText = '静心 · 默念所问之事';
  let guideClass = 'ritual-guide';
  let stepBadge = '待投初爻';

  if (isTossing) {
    guideText = `${POS_LABEL[shaken.length]} · 诚心投掷三钱……`;
    guideClass = 'ritual-guide is-casting';
    stepBadge = `投掷${POS_LABEL[shaken.length]}`;
  } else if (shaken.length > 0 && shaken.length < 6) {
    guideText = `已得${shaken.length}爻 · 续摇${POS_LABEL[shaken.length]}`;
    stepBadge = `待投${POS_LABEL[shaken.length]}`;
  } else if (shaken.length >= 6) {
    guideText = '六爻已备 · 可点击「排盘」';
    guideClass = 'ritual-guide is-ready';
    stepBadge = '六爻俱全';
  }

  return (
    <div>
      <p className={guideClass}>{guideText}</p>

      <div className="coin-tray">
        <div className="coin-tray-inner">
          <span className="tray-corner tl" aria-hidden="true" />
          <span className="tray-corner tr" aria-hidden="true" />
          <span className="tray-corner bl" aria-hidden="true" />
          <span className="tray-corner br" aria-hidden="true" />
          <div className="tray-bg-clip"><CompassBgSvg /></div>
          <span className="tray-step-badge">{stepBadge}</span>
          <span className="tray-skin-badge">{skin.name}</span>

          <div className="coins-stage-row" aria-live="polite">
            {[0, 1, 2].map((idx) => (
              <Coin
                key={`${idx}-${isTossing ? tossSeq : 's'}`}
                skin={skin}
                showBack={faces[idx]}
                index={idx}
                isTossing={isTossing}
                tossSeq={tossSeq}
                pose={poses[idx]}
                delayMs={DELAYS[idx]}
              />
            ))}
          </div>

          <div className="coin-verdict">
            {isTossing ? (
              '铜钱翻落中……'
            ) : verdict ? (
              <>
                {verdict.text}
                {verdict.mark && <span className="verdict-chg">{verdict.mark}</span>}
              </>
            ) : (
              ''
            )}
          </div>
        </div>
      </div>

      <div className="shake-actions">
        <button
          type="button"
          id="shake-btn"
          className="btn btn-shake"
          disabled={isTossing || shaken.length >= 6}
          onClick={onShakeOne}
        >
          {isTossing
            ? `投掷${POS_LABEL[shaken.length]}…`
            : shaken.length >= 6
              ? '六爻已齐'
              : `摇${POS_LABEL[shaken.length]}`}
        </button>
        {isTossing && (
          <button type="button" id="shake-skip-btn" className="btn btn-skip" onClick={onSkipToss}>
            跳过动画
          </button>
        )}
        <button type="button" id="shake-all-btn" className="btn" onClick={onShakeAll}>
          一键摇满
        </button>
        <button type="button" id="shake-reset-btn" className="btn" onClick={onReset}>
          重摇
        </button>
      </div>

      <SkinPicker skinId={skinId} onSelect={onSelectSkin} />

      <div className="shaken-box">
        <div className="shaken-box-head">
          <span>六爻成象</span>
          <span>{shaken.length} / 6</span>
        </div>
        <div className="shaken-stack">
          {[5, 4, 3, 2, 1, 0].map((idx) => {
            const val = shaken[idx];
            const isFilled = val !== undefined;
            const isCurrent = !isFilled && idx === shaken.length;
            if (isFilled) {
              const yaoType = val === 7 || val === 9 ? 1 : 0;
              const isChg = val === 6 || val === 9;
              return (
                <div key={idx} className="shaken-row is-filled">
                  <span>{POS_LABEL[idx]}</span>
                  <span><YaoBarSvg type={yaoType} isChanging={isChg} compact /></span>
                  <span className="shaken-row-meta">
                    <span>{val} {YAO_LABEL[val]}</span>
                    {isChg && <span className="shaken-chg">{val === 9 ? '○ 动' : '× 动'}</span>}
                  </span>
                </div>
              );
            }
            return (
              <div key={idx} className={`shaken-row${isCurrent ? ' is-current' : ''}`}>
                <span>{POS_LABEL[idx]}</span>
                <span><span className="shaken-placeholder" /></span>
                <span className="shaken-row-meta"><span>{isCurrent ? '待摇' : '—'}</span></span>
              </div>
            );
          })}
        </div>
      </div>

      <p className="rule-footnote">背为阳、字为阴：三背老阳 ○、二背少阴、一背少阳、三字老阴 ×。</p>
    </div>
  );
}
