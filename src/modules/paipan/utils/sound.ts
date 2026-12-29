// 纯 WebAudio 合成铜钱落盘轻响（零外部音频文件，默认关闭）

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const w = window as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const Ctor = w.AudioContext || w.webkitAudioContext;
    if (!Ctor) return null;
    if (!sharedCtx) sharedCtx = new Ctor();
    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function triggerCoinClink(ctx: AudioContext, startAt: number, baseFreq: number, volume: number) {
  const partials = [
    { ratio: 1.0, gain: volume, decay: 0.22 },
    { ratio: 2.38, gain: volume * 0.45, decay: 0.14 },
    { ratio: 3.74, gain: volume * 0.22, decay: 0.08 },
  ];

  for (const p of partials) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq * p.ratio, startAt);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * p.ratio * 0.985, startAt + p.decay);

    g.gain.setValueAtTime(0.0001, startAt);
    g.gain.linearRampToValueAtTime(p.gain, startAt + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + p.decay);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + p.decay + 0.02);
  }
}

export function playCoinTossSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    triggerCoinClink(ctx, now + 0.04, 2450, 0.035);
    triggerCoinClink(ctx, now + 0.11, 2920, 0.028);
    triggerCoinClink(ctx, now + 0.78, 2120, 0.055);
    triggerCoinClink(ctx, now + 0.89, 2580, 0.05);
    triggerCoinClink(ctx, now + 0.98, 2310, 0.048);
    triggerCoinClink(ctx, now + 1.12, 2660, 0.022);
    triggerCoinClink(ctx, now + 1.21, 2420, 0.018);
  } catch {
    /* 静音或受限环境静默忽略 */
  }
}
