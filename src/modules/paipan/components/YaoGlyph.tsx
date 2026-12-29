export function YaoBarSvg({
  type,
  isChanging,
  compact = false,
}: {
  type: number;
  isChanging: boolean;
  compact?: boolean;
}) {
  const width = compact ? 54 : 68;
  const height = compact ? 10 : 15;
  const barH = compact ? 4.5 : 6.2;
  const y = (height - barH) / 2;
  const color = isChanging ? 'var(--cinnabar)' : 'var(--ink)';
  const gap = compact ? 10 : 12;
  const segW = (width - gap) / 2;

  if (type === 1) {
    return (
      <svg className={`yao-svg${isChanging ? ' is-changing' : ''}`} viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
        <rect x="0" y={y} width={width} height={barH} rx="1.1" fill={color} />
      </svg>
    );
  }

  return (
    <svg className={`yao-svg${isChanging ? ' is-changing' : ''}`} viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
      <rect x="0" y={y} width={segW} height={barH} rx="1.1" fill={color} />
      <rect x={segW + gap} y={y} width={segW} height={barH} rx="1.1" fill={color} />
    </svg>
  );
}

export function HexagramGlyphSvg({
  bits,
  changingFlags,
  width = 48,
  height = 54,
}: {
  bits: number[];
  changingFlags?: boolean[];
  width?: number;
  height?: number;
}) {
  const barH = 5;
  const gapY = (height - 6 * barH) / 5;
  const gapX = width * 0.16;
  const segW = (width - gapX) / 2;

  return (
    <svg className="hex-glyph-svg" viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
      {[5, 4, 3, 2, 1, 0].map((idx, row) => {
        const bit = bits[idx] ?? 0;
        const chg = changingFlags ? Boolean(changingFlags[idx]) : false;
        const y = row * (barH + gapY);
        const fill = chg ? 'var(--cinnabar)' : 'var(--ink)';
        if (bit === 1) {
          return <rect key={idx} x="0" y={y} width={width} height={barH} rx="0.9" fill={fill} />;
        }
        return (
          <g key={idx}>
            <rect x="0" y={y} width={segW} height={barH} rx="0.9" fill={fill} />
            <rect x={segW + gapX} y={y} width={segW} height={barH} rx="0.9" fill={fill} />
          </g>
        );
      })}
    </svg>
  );
}

export function CompassBgSvg() {
  const trigrams = ['☰', '☱', '☲', '☳', '☴', '☵', '☶', '☷'];
  return (
    <svg className="tray-compass" viewBox="0 0 320 320" aria-hidden="true">
      <circle cx="160" cy="160" r="146" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.28" />
      <circle cx="160" cy="160" r="139" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 4" opacity="0.22" />
      <circle cx="160" cy="160" r="112" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.22" />
      <circle cx="160" cy="160" r="64" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 5" opacity="0.18" />
      <g stroke="currentColor" strokeWidth="0.8" opacity="0.25">
        {Array.from({ length: 24 }, (_, i) => (
          <line key={i} x1="160" y1="14" x2="160" y2={i % 3 === 0 ? 21 : 17.5} transform={`rotate(${i * 15} 160 160)`} />
        ))}
      </g>
      <g fill="currentColor" opacity="0.22">
        {trigrams.map((sym, i) => {
          const rad = ((i * 45 - 90) * Math.PI) / 180;
          return (
            <text key={sym} x={160 + Math.cos(rad) * 126} y={160 + Math.sin(rad) * 126} textAnchor="middle" dominantBaseline="middle" fontSize="11">
              {sym}
            </text>
          );
        })}
      </g>
    </svg>
  );
}

export function EmptyTaijiSvg() {
  return (
    <svg className="empty-taiji" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.28" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2.5 4" opacity="0.24" />
      <circle cx="60" cy="60" r="28" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.45" />
      <path d="M60,32 A14,14 0 0,1 60,60 A14,14 0 0,0 60,88 A28,28 0 0,1 60,32 Z" fill="currentColor" opacity="0.18" />
      <circle cx="60" cy="46" r="3.4" fill="var(--paper-light)" opacity="0.92" />
      <circle cx="60" cy="74" r="3.4" fill="currentColor" opacity="0.26" />
    </svg>
  );
}
