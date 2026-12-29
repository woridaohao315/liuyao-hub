import { getCoinSkin } from '../data/coinSkins.js';
import type { CoinSkinId } from '../types/case.js';

interface MastheadProps {
  skinId: CoinSkinId;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function Masthead({ skinId, soundEnabled, onToggleSound }: MastheadProps) {
  const skin = getCoinSkin(skinId);
  return (
    <header className="masthead">
      <div className="brand">
        <span className="seal-mark" aria-hidden="true">卜</span>
        <div className="brand-text">
          <h1>六爻排盘</h1>
          <p className="brand-sub">三钱叩问 · 观象知微</p>
        </div>
      </div>
      <div className="masthead-meta">
        <span id="header-skin-indicator">{skin.name} · {skin.material}</span>
        <button
          type="button"
          className={`sound-toggle${soundEnabled ? ' is-on' : ''}`}
          aria-pressed={soundEnabled}
          onClick={onToggleSound}
        >
          <span className="sound-dot" aria-hidden="true" />
          <span>{soundEnabled ? '清音：开' : '清音：关'}</span>
        </button>
      </div>
    </header>
  );
}
