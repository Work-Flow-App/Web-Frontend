import React from 'react';

export const TradeIcon: React.FC<{ icon: string; size: number }> = ({ icon, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={icon} />
  </svg>
);
