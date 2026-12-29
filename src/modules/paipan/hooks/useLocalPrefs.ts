import { useCallback, useState } from 'react';
import type { CoinSkinId } from '../types/case.js';
import { COIN_SKINS } from '../data/coinSkins.js';

const SKIN_STORAGE_KEY = 'liuyao-coin-skin-v1';
const SOUND_STORAGE_KEY = 'liuyao-sound-enabled-v1';

function readSkinId(): CoinSkinId {
  try {
    const val = localStorage.getItem(SKIN_STORAGE_KEY);
    if (val && COIN_SKINS.some((s) => s.id === val)) {
      return val as CoinSkinId;
    }
  } catch {
    /* 静默 */
  }
  return 'qianlong';
}

function readSoundEnabled(): boolean {
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function useLocalPrefs() {
  const [skinId, setSkinIdState] = useState<CoinSkinId>(readSkinId);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(readSoundEnabled);

  const setSkinId = useCallback((next: CoinSkinId) => {
    setSkinIdState(next);
    try {
      localStorage.setItem(SKIN_STORAGE_KEY, next);
    } catch {
      /* 静默 */
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, next ? '1' : '0');
      } catch {
        /* 静默 */
      }
      return next;
    });
  }, []);

  return {
    skinId,
    setSkinId,
    soundEnabled,
    toggleSound,
  };
}
