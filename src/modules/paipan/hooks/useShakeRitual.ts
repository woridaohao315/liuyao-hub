import { useCallback, useEffect, useRef, useState } from 'react';
import { POS_LABEL, YAO_LABEL } from '../data/najia.js';
import { playCoinTossSound } from '../utils/sound.js';

export interface CoinPose {
  x: number;
  y: number;
  r: number;
  spinZ: number;
}

const DEFAULT_POSES: [CoinPose, CoinPose, CoinPose] = [
  { x: -2, y: 2, r: -4, spinZ: -26 },
  { x: 0, y: -2, r: 2, spinZ: 22 },
  { x: 2, y: 3, r: 5, spinZ: -18 },
];

function randomPoses(): [CoinPose, CoinPose, CoinPose] {
  const rand = (min: number, max: number) => Math.round((min + Math.random() * (max - min)) * 10) / 10;
  return [
    { x: rand(-6, 3), y: rand(-5, 6), r: rand(-14, 10), spinZ: rand(-34, -14) },
    { x: rand(-4, 4), y: rand(-6, 5), r: rand(-10, 10), spinZ: rand(14, 34) },
    { x: rand(-3, 6), y: rand(-4, 6), r: rand(-10, 14), spinZ: rand(-30, -12) },
  ];
}

function buildVerdict(faces: [boolean, boolean, boolean], posIndex: number, prefixAll = false) {
  const backs = faces.filter(Boolean).length;
  const value = 6 + backs;
  const isChanging = value === 6 || value === 9;
  const mark = value === 9 ? '○ 动' : value === 6 ? '× 动' : '';
  return {
    value,
    isChanging,
    mark,
    text: prefixAll
      ? `已摇满六爻 · 末爻${backs}背${3 - backs}字 · ${value} ${YAO_LABEL[value]}`
      : `${POS_LABEL[posIndex]}：${backs}背${3 - backs}字 · ${value} ${YAO_LABEL[value]}`,
  };
}

export function useShakeRitual(soundEnabled: boolean) {
  const [shaken, setShaken] = useState<number[]>([]);
  const [faces, setFaces] = useState<[boolean, boolean, boolean]>([true, false, true]);
  const [poses, setPoses] = useState<[CoinPose, CoinPose, CoinPose]>(DEFAULT_POSES);
  const [isTossing, setIsTossing] = useState(false);
  const [tossSeq, setTossSeq] = useState(0);
  const [verdict, setVerdict] = useState<{ text: string; mark: string } | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingFacesRef = useRef<[boolean, boolean, boolean] | null>(null);
  const shakenRef = useRef<number[]>(shaken);
  shakenRef.current = shaken;

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const finishCurrentToss = useCallback(() => {
    if (!pendingFacesRef.current) return;
    clearTimer();
    const target = pendingFacesRef.current;
    pendingFacesRef.current = null;
    const nextIdx = shakenRef.current.length;
    const v = buildVerdict(target, nextIdx);
    setFaces(target);
    setIsTossing(false);
    setShaken((prev) => (prev.length < 6 ? [...prev, v.value] : prev));
    setVerdict({ text: v.text, mark: v.mark });
  }, [clearTimer]);

  const shakeOne = useCallback(() => {
    if (isTossing || shakenRef.current.length >= 6) return;
    const target: [boolean, boolean, boolean] = [
      Math.random() < 0.5,
      Math.random() < 0.5,
      Math.random() < 0.5,
    ];
    pendingFacesRef.current = target;
    setFaces(target);
    setPoses(randomPoses());
    setTossSeq((s) => s + 1);
    setIsTossing(true);
    setVerdict(null);
    playCoinTossSound(soundEnabled);

    timerRef.current = setTimeout(() => {
      finishCurrentToss();
    }, 1450);
  }, [finishCurrentToss, isTossing, soundEnabled]);

  const shakeAll = useCallback(() => {
    clearTimer();
    let current = [...shakenRef.current];
    if (pendingFacesRef.current && current.length < 6) {
      const backs = pendingFacesRef.current.filter(Boolean).length;
      current.push(6 + backs);
      pendingFacesRef.current = null;
    }
    if (current.length >= 6) {
      setIsTossing(false);
      return;
    }
    let lastFaces: [boolean, boolean, boolean] = [true, false, true];
    while (current.length < 6) {
      lastFaces = [Math.random() < 0.5, Math.random() < 0.5, Math.random() < 0.5];
      const backs = lastFaces.filter(Boolean).length;
      current.push(6 + backs);
    }
    const v = buildVerdict(lastFaces, 5, true);
    setFaces(lastFaces);
    setPoses(randomPoses());
    setIsTossing(false);
    setShaken(current);
    setVerdict({ text: v.text, mark: v.mark });
    playCoinTossSound(soundEnabled);
  }, [clearTimer, soundEnabled]);

  const reset = useCallback(() => {
    clearTimer();
    pendingFacesRef.current = null;
    setIsTossing(false);
    setShaken([]);
    setFaces([true, false, true]);
    setPoses(DEFAULT_POSES);
    setVerdict(null);
  }, [clearTimer]);

  return {
    shaken,
    faces,
    poses,
    isTossing,
    tossSeq,
    verdict,
    shakeOne,
    skipToss: finishCurrentToss,
    shakeAll,
    reset,
  };
}
