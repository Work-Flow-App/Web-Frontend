import React from 'react';
import { floowColors } from '../../theme/colors';
import * as S from './LogoutEverywhere.styles';

const { lime: LIME, ink: INK } = floowColors.brand;

interface DeviceProps {
  turn: string;
  off: boolean;
  /** What is around the screen */
  frame: React.ReactNode;
  screen: [x: number, y: number, width: number, height: number, corner: number];
  /** The bits of the app on the screen */
  bits: [x: number, y: number, width: number, height: number, white?: boolean][];
  tick: [x: number, y: number, size: number];
}

const Device: React.FC<DeviceProps> = ({ turn, off, frame, screen: [x, y, width, height, corner], bits, tick: [cx, cy, r] }) => (
  <g className={off ? `${turn} off` : turn}>
    {frame}
    <rect className="screen" x={x} y={y} width={width} height={height} rx={corner} />
    <g className="lit">
      {bits.map(([bx, by, w, h, white]) => (
        <rect key={`${bx}-${by}`} x={bx} y={by} width={w} height={h} rx={Math.min(h / 2, 5)} fill={white ? floowColors.white : INK} />
      ))}
    </g>
    {off && (
      <g className="tick">
        <circle cx={cx} cy={cy} r={r} fill={LIME} />
        <path d={`M${cx - r * 0.42} ${cy}l${r * 0.3} ${r * 0.32}l${r * 0.56} ${-r * 0.62}`} fill="none" stroke={INK} strokeWidth={r * 0.2} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    )}
  </g>
);

/** A computer, a tablet and a phone. Their screens go dark one by one. */
export const Devices: React.FC<{ off: boolean }> = ({ off }) => (
  <S.Picture viewBox="0 0 420 210" aria-hidden="true">
    <Device
      turn="first"
      off={off}
      frame={
        <>
          <rect x="84" y="18" width="236" height="156" rx="16" fill="#4A545C" />
          <path d="M58 176h288c0 10-8 16-18 16H76c-10 0-18-6-18-16Z" fill="#66717A" />
        </>
      }
      screen={[93, 27, 218, 138, 9]}
      bits={[[106, 42, 58, 10], [106, 64, 92, 86], [208, 64, 90, 38], [208, 112, 90, 38, true], [262, 42, 36, 10]]}
      tick={[202, 96, 30]}
    />
    <Device
      turn="second"
      off={off}
      frame={<rect x="12" y="74" width="98" height="130" rx="15" fill="#5A656D" stroke="#1A1F25" strokeWidth="6" />}
      screen={[22, 84, 78, 110, 7]}
      bits={[[31, 95, 34, 8], [31, 111, 60, 30], [31, 149, 60, 12, true], [31, 169, 60, 12, true]]}
      tick={[61, 139, 22]}
    />
    <Device
      turn="third"
      off={off}
      frame={<rect x="326" y="58" width="82" height="146" rx="18" fill="#5A656D" stroke="#1A1F25" strokeWidth="6" />}
      screen={[335, 68, 64, 126, 10]}
      bits={[[343, 80, 28, 8], [343, 96, 48, 34], [343, 138, 48, 12, true], [343, 158, 48, 12, true]]}
      tick={[367, 131, 20]}
    />
  </S.Picture>
);
