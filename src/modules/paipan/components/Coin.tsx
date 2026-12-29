import type { CoinSkin } from '../data/coinSkins.js';

const OUTER_RING_PATH =
  'M60,3 A57,57 0 1,0 60,117 A57,57 0 1,0 60,3 Z M60,13.5 A46.5,46.5 0 1,1 60,106.5 A46.5,46.5 0 1,1 60,13.5 Z';
const FIELD_PATH =
  'M60,13 A47,47 0 1,0 60,107 A47,47 0 1,0 60,13 Z M43,43 H77 V77 H43 Z';
const INNER_RIM_PATH =
  'M39,39 H81 V81 H39 Z M43,43 V77 H77 V43 Z';

function charFontFamily(style: CoinSkin['letterStyle']): string {
  if (style === 'kai') return '"Kaiti SC","STKaiti","KaiTi","BiauKai","Songti SC",serif';
  return '"Songti SC","STSong","Noto Serif CJK SC","SimSun",serif';
}

function ObverseMotif({ skin }: { skin: CoinSkin }) {
  if (!skin.chars) {
    return (
      <g fill="none">
        <circle cx="60" cy="60" r="39" stroke={skin.textColor} strokeWidth="1.05" opacity="0.52" />
        <circle cx="60" cy="60" r="31.5" stroke={skin.strokeLight} strokeWidth="0.7" opacity="0.34" />
        <path d="M40,40 L34,34 M80,40 L86,34 M40,80 L34,86 M80,80 L86,86" stroke={skin.textColor} strokeWidth="1.15" opacity="0.48" />
        <circle cx="60" cy="27" r="1.5" fill={skin.textColor} opacity="0.55" />
        <circle cx="60" cy="93" r="1.5" fill={skin.textColor} opacity="0.55" />
        <circle cx="27" cy="60" r="1.5" fill={skin.textColor} opacity="0.55" />
        <circle cx="93" cy="60" r="1.5" fill={skin.textColor} opacity="0.55" />
      </g>
    );
  }

  const [top, bottom, right, left] = skin.chars;
  const family = charFontFamily(skin.letterStyle);
  const positions: Array<[number, number, string]> = [
    [60, 29.2, top],
    [60, 92.8, bottom],
    [91.8, 61.2, right],
    [28.2, 61.2, left],
  ];

  return (
    <g>
      {positions.map(([x, y, ch], idx) => (
        <g key={idx}>
          <text
            x={x + 0.85}
            y={y + 1.05}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily={family}
            fontSize="19.5"
            fontWeight={skin.fontWeight}
            fill={skin.textShadow}
            opacity="0.9"
          >
            {ch}
          </text>
          <text
            x={x - 0.35}
            y={y - 0.4}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily={family}
            fontSize="19.5"
            fontWeight={skin.fontWeight}
            fill={skin.textHighlight}
            opacity="0.42"
          >
            {ch}
          </text>
          <text
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily={family}
            fontSize="19.5"
            fontWeight={skin.fontWeight}
            fill={skin.textColor}
          >
            {ch}
          </text>
        </g>
      ))}
    </g>
  );
}

function ReverseMotif({ skin }: { skin: CoinSkin }) {
  if (skin.backMotif === 'crescent') {
    return (
      <g>
        <path d="M46,28 Q60,39 74,28 Q60,34.5 46,28 Z" fill={skin.textShadow} transform="translate(0.7,0.9)" />
        <path d="M46,28 Q60,39 74,28 Q60,34.5 46,28 Z" fill={skin.textColor} opacity="0.92" />
        <path d="M48,29.3 Q60,36.2 72,29.3" fill="none" stroke={skin.textHighlight} strokeWidth="0.9" opacity="0.7" />
        <circle cx="60" cy="92" r="2.6" fill={skin.textShadow} opacity="0.75" />
        <circle cx="59.6" cy="91.5" r="2.2" fill={skin.textColor} opacity="0.75" />
        <circle cx="29" cy="60" r="1.9" fill={skin.textColor} opacity="0.58" />
        <circle cx="91" cy="60" r="1.9" fill={skin.textColor} opacity="0.58" />
      </g>
    );
  }

  if (skin.backMotif === 'manchu') {
    return (
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke={skin.textShadow} strokeWidth="3.1" opacity="0.72" transform="translate(0.7,0.8)">
          <path d="M27,46 C23,51 22,58 25,65 C27,69 27,73 24,76" />
          <path d="M21,55 H31" />
          <path d="M24,49 Q31,47 30,54 Q29,60 22,60" />
          <path d="M93,45 C90,51 90,62 93,75" />
          <path d="M87,51 H97 M88,58 H96 M86,66 Q92,69 98,64" />
        </g>
        <g stroke={skin.textColor} strokeWidth="2.4" opacity="0.88">
          <path d="M27,46 C23,51 22,58 25,65 C27,69 27,73 24,76" />
          <path d="M21,55 H31" />
          <path d="M24,49 Q31,47 30,54 Q29,60 22,60" />
          <path d="M93,45 C90,51 90,62 93,75" />
          <path d="M87,51 H97 M88,58 H96 M86,66 Q92,69 98,64" />
        </g>
        <circle cx="60" cy="28" r="1.5" fill={skin.textColor} opacity="0.45" />
        <circle cx="60" cy="92" r="1.5" fill={skin.textColor} opacity="0.45" />
      </g>
    );
  }

  if (skin.backMotif === 'huiwen') {
    return (
      <g fill="none" strokeLinecap="square">
        <g stroke={skin.textShadow} strokeWidth="2.4" opacity="0.72" transform="translate(0.7,0.8)">
          <path d="M22,50 H33 V70 H22 V56 H28 V64 H25" />
          <path d="M87,50 H98 V70 H87 V56 H93 V64 H90" />
          <path d="M51,27 H69 M51,93 H69" />
        </g>
        <g stroke={skin.textColor} strokeWidth="1.9" opacity="0.86">
          <path d="M22,50 H33 V70 H22 V56 H28 V64 H25" />
          <path d="M87,50 H98 V70 H87 V56 H93 V64 H90" />
          <path d="M51,27 H69 M51,93 H69" />
        </g>
      </g>
    );
  }

  const dots: Array<[number, number]> = [
    [60, 24], [60, 96], [24, 60], [96, 60],
    [35, 35], [85, 35], [35, 85], [85, 85],
  ];
  return (
    <g>
      <circle cx="60" cy="60" r="35" fill="none" stroke={skin.textColor} strokeWidth="0.9" strokeDasharray="3 4" opacity="0.42" />
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.7" fill={skin.textColor} opacity="0.58" />
      ))}
      <path d="M53,28 H67 M53,92 H67 M28,53 V67 M92,53 V67" stroke={skin.strokeLight} strokeWidth="1.1" opacity="0.32" />
    </g>
  );
}

interface CoinFaceProps {
  skin: CoinSkin;
  face: 'obverse' | 'reverse';
  uid: string;
  compact?: boolean;
}

export function CoinFaceSvg({ skin, face, uid, compact = false }: CoinFaceProps) {
  const rimId = `cr-${uid}`;
  const fieldId = `cf-${uid}`;
  const innerId = `ci-${uid}`;
  const sheenId = `cs-${uid}`;
  const clipId = `cp-${uid}`;
  const patinas = compact ? skin.patinaColors.slice(0, 3) : skin.patinaColors;

  return (
    <svg className="coin-svg" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id={rimId} x1="12%" y1="8%" x2="88%" y2="92%">
          <stop offset="0%" stopColor={skin.rimStops[0]} />
          <stop offset="32%" stopColor={skin.rimStops[1]} />
          <stop offset="72%" stopColor={skin.rimStops[2]} />
          <stop offset="100%" stopColor={skin.rimStops[3]} />
        </linearGradient>
        <radialGradient id={fieldId} cx="36%" cy="30%" r="72%">
          <stop offset="0%" stopColor={skin.fieldStops[0]} />
          <stop offset="56%" stopColor={skin.fieldStops[1]} />
          <stop offset="100%" stopColor={skin.fieldStops[2]} />
        </radialGradient>
        <linearGradient id={innerId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={skin.innerRimStops[0]} />
          <stop offset="55%" stopColor={skin.innerRimStops[1]} />
          <stop offset="100%" stopColor={skin.innerRimStops[2]} />
        </linearGradient>
        <linearGradient id={sheenId} x1="14%" y1="6%" x2="72%" y2="68%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={skin.id === 'xuantie' ? '0.2' : '0.28'} />
          <stop offset="38%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="68%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
        </linearGradient>
        <clipPath id={clipId}>
          <path d={FIELD_PATH} fillRule="evenodd" />
        </clipPath>
      </defs>

      <path d={FIELD_PATH} fill={`url(#${fieldId})`} fillRule="evenodd" />
      <g clipPath={`url(#${clipId})`}>
        {patinas.map((p, i) => (
          <ellipse
            key={i}
            cx={p.cx}
            cy={p.cy}
            rx={p.rx}
            ry={p.ry}
            fill={p.color}
            opacity={p.opacity}
            transform={p.rot ? `rotate(${p.rot} ${p.cx} ${p.cy})` : undefined}
          />
        ))}
      </g>

      <path d={OUTER_RING_PATH} fill={`url(#${rimId})`} fillRule="evenodd" />
      <circle cx="60" cy="60" r="56.5" fill="none" stroke={skin.strokeLight} strokeWidth="1" />
      <circle cx="60" cy="60" r="55.3" fill="none" stroke={skin.strokeDark} strokeWidth="0.6" opacity="0.5" />
      <circle cx="60" cy="60" r="46.5" fill="none" stroke={skin.strokeDark} strokeWidth="1.3" opacity="0.72" />
      <circle cx="60" cy="60" r="45.6" fill="none" stroke={skin.strokeLight} strokeWidth="0.6" opacity="0.45" />

      <path d={INNER_RIM_PATH} fill={`url(#${innerId})`} fillRule="evenodd" />
      <rect x="39" y="39" width="42" height="42" rx="1.2" fill="none" stroke={skin.strokeDark} strokeWidth="1.1" opacity="0.7" />
      <rect x="43" y="43" width="34" height="34" rx="1" fill="none" stroke={skin.strokeLight} strokeWidth="0.85" opacity="0.52" />

      {face === 'obverse' ? <ObverseMotif skin={skin} /> : <ReverseMotif skin={skin} />}

      <path d={OUTER_RING_PATH} fill={`url(#${sheenId})`} fillRule="evenodd" />
      <path d={FIELD_PATH} fill={`url(#${sheenId})`} fillRule="evenodd" opacity="0.55" />
    </svg>
  );
}

interface CoinProps {
  skin: CoinSkin;
  showBack: boolean;
  index: number;
  isTossing: boolean;
  tossSeq: number;
  pose: { x: number; y: number; r: number; spinZ: number };
  delayMs: number;
}

export function Coin({ skin, showBack, index, isTossing, tossSeq, pose, delayMs }: CoinProps) {
  const uidBase = `${skin.id}-${index}`;
  const spinClass = isTossing ? (showBack ? 'toss-back' : 'toss-front') : showBack ? 'is-back' : 'is-front';
  const styleVars = {
    '--land-x': `${pose.x}px`,
    '--land-y': `${pose.y}px`,
    '--land-r': `${pose.r}deg`,
    '--spin-z': `${pose.spinZ}deg`,
    '--toss-delay': `${delayMs}ms`,
  } as React.CSSProperties;

  return (
    <div
      key={isTossing ? `toss-${tossSeq}-${index}` : `idle-${skin.id}-${index}`}
      className={`coin-slot${isTossing ? ' is-tossing' : ''}`}
      data-coin-index={index}
      style={styleVars}
    >
      <div className="coin-shadow" />
      <div className={`coin-body ${spinClass}`}>
        <div className="coin-face coin-front">
          <CoinFaceSvg skin={skin} face="obverse" uid={`${uidBase}-f`} />
        </div>
        <div className="coin-face coin-back">
          <CoinFaceSvg skin={skin} face="reverse" uid={`${uidBase}-b`} />
        </div>
      </div>
      <span className="coin-caption">{showBack ? '背 · 阳' : '字 · 阴'}</span>
    </div>
  );
}
