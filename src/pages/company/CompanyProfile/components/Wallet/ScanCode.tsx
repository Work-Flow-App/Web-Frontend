import React, { useMemo } from 'react';
import qrcode from 'qrcode-generator';

// Names with accents would come out wrong otherwise
qrcode.stringToBytes = (text) => [...new TextEncoder().encode(text)];

/** A square code a phone camera can read. */
export const ScanCode: React.FC<{ text: string; label: string }> = ({ text, label }) => {
  const { size, path } = useMemo(() => {
    // 0 picks the smallest size that fits; L keeps the squares as big as possible
    const code = qrcode(0, 'L');
    code.addData(text);
    code.make();
    const size = code.getModuleCount();
    let path = '';
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (code.isDark(y, x)) path += `M${x} ${y}h1v1h-1z`;
    return { size, path };
  }, [text]);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" role="img" aria-label={label}>
      <path d={path} fill="currentColor" />
    </svg>
  );
};
