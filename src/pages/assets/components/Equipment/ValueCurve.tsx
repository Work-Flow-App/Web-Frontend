import React from 'react';
import dayjs from 'dayjs';
import type { AssetResponse } from '../../../../services/api';
import { worthAfter } from './holdings';
import * as S from './Equipment.styles';

const WIDTH = 400;
const FLOOR = 142;
const TOP = 16;
const STEPS = 24;

/** How a tool's value goes down, from the day it was bought to a few years from now. */
export const ValueCurve: React.FC<{ asset: AssetResponse }> = ({ asset }) => {
  const paid = asset.purchasePrice ?? 0;
  const bought = dayjs(asset.purchaseDate);
  if (!paid || !bought.isValid()) return null;
  const owned = Math.max(0, dayjs().diff(bought, 'day') / 365.25);
  const years = Math.max(5, Math.ceil(owned) + 2);
  const x = (year: number) => 8 + (year / years) * (WIDTH - 16);
  const y = (year: number) => FLOOR - (worthAfter(paid, asset.depreciationRate ?? 0, asset.salvageValue ?? 0, year) / paid) * (FLOOR - TOP);
  const points = Array.from({ length: STEPS + 1 }, (_, i) => (i / STEPS) * years)
    .map((year) => `${x(year).toFixed(1)},${y(year).toFixed(1)}`)
    .join(' ');
  // "Today" needs room next to the labels at both ends
  const room = owned / years > 0.2 && owned / years < 0.85;
  return (
    <S.Curve viewBox={`0 0 ${WIDTH} 170`} aria-hidden="true">
      <polygon className="under" points={`${x(0)},${FLOOR} ${points} ${x(years)},${FLOOR}`} />
      <polyline className="line" points={points} />
      <circle className="now" cx={x(owned)} cy={y(owned)} r="7.5" />
      <text x={x(0)} y="163">
        {room ? 'Bought' : 'Today'}
      </text>
      {room && (
        <text x={x(owned)} y="163" textAnchor="middle">
          Today
        </text>
      )}
      <text x={x(years)} y="163" textAnchor="end">
        {bought.add(years, 'year').year()}
      </text>
    </S.Curve>
  );
};
