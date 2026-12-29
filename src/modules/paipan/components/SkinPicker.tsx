import { COIN_SKINS, getCoinSkin } from '../data/coinSkins.js';
import type { CoinSkinId } from '../types/case.js';
import { CoinFaceSvg } from './Coin.js';

interface SkinPickerProps {
  skinId: CoinSkinId;
  onSelect: (id: CoinSkinId) => void;
}

export function SkinPicker({ skinId, onSelect }: SkinPickerProps) {
  const active = getCoinSkin(skinId);
  return (
    <div className="skin-section">
      <div className="skin-head">
        <span className="skin-label">铜钱皮肤</span>
        <span className="skin-desc">{active.era} · {active.desc}</span>
      </div>
      <div className="skin-picker" role="radiogroup" aria-label="选择铜钱皮肤">
        {COIN_SKINS.map((skin) => {
          const isSelected = skin.id === skinId;
          return (
            <button
              key={skin.id}
              type="button"
              className={`skin-btn${isSelected ? ' active' : ''}`}
              data-skin={skin.id}
              role="radio"
              aria-checked={isSelected}
              title={`${skin.name} · ${skin.material}`}
              onClick={() => onSelect(skin.id)}
            >
              <span className="skin-preview">
                <CoinFaceSvg skin={skin} face="obverse" uid={`pv-${skin.id}`} compact />
              </span>
              <span className="skin-name">{skin.shortName}</span>
              <span className="skin-mat">{skin.material}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
