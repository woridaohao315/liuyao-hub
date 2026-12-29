import React from 'react';

interface SealStampProps {
  text: string;
  variant?: 'cinnabar' | 'verdigris' | 'bronze';
  className?: string;
}

export const SealStamp: React.FC<SealStampProps> = ({ text, variant = 'cinnabar', className = '' }) => (
  <span className={`hub-seal hub-seal-${variant} ${className}`}>{text}</span>
);
