import React from 'react';

interface SealStampProps {
  text: string;
  variant?: 'cinnabar' | 'verdigris' | 'bronze' | 'ink';
  size?: 'sm' | 'md';
  hollow?: boolean;
  className?: string;
}

/**
 * 纯 CSS / SVG 新中式方印组件（取代 emoji / 默认徽章）
 */
export const SealStamp: React.FC<SealStampProps> = ({
  text,
  variant = 'cinnabar',
  size = 'sm',
  hollow = false,
  className = '',
}) => {
  return (
    <span
      className={`seal-stamp seal-${variant} seal-${size} ${hollow ? 'seal-hollow' : ''} ${className}`}
      aria-label={text}
    >
      {text}
    </span>
  );
};

interface CornerOrnamentsProps {
  className?: string;
}

/**
 * 极简回纹角饰（用于主舞台线框四角，纯 SVG）
 */
export const CornerOrnaments: React.FC<CornerOrnamentsProps> = ({ className = '' }) => (
  <>
    <svg className={`corner-mark corner-tl ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M1 14V1h13" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5 10V5h5" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
    </svg>
    <svg className={`corner-mark corner-tr ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10 1h13v13" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M14 5h5v5" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
    </svg>
    <svg className={`corner-mark corner-bl ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M1 10v13h13" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5 14v5h5" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
    </svg>
    <svg className={`corner-mark corner-br ${className}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M23 10v13H10" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M19 14v5h-5" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
    </svg>
  </>
);
