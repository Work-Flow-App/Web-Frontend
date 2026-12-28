import React, { useState } from 'react';
import * as S from './Home.styles';
import { WEEKDAYS, type Pair, type Point, type Share, type Week } from './homeRules';
import { plural } from '../../../../utils/words';

const STEPS = 4;
/** A round number a little above the largest value, so the lines fall on easy figures */
const roundTop = (value: number) => {
  const step = Math.max(value, 1) / STEPS;
  const size = 10 ** Math.floor(Math.log10(step));
  return ([1, 2, 2.5, 5, 10].find((n) => n * size >= step) ?? 10) * size * STEPS;
};
const Marks: React.FC<{ top: number; say: (value: number) => string }> = ({ top, say }) => (
  <S.Scale aria-hidden="true">
    {Array.from({ length: STEPS + 1 }, (_, i) => (
      <span key={i}>{say((top / STEPS) * (STEPS - i))}</span>
    ))}
  </S.Scale>
);
const latest = (pairs: Pair[]) => Math.max(0, pairs.filter((pair) => !pair.ahead).length - 1);

interface PairsProps {
  pairs: Pair[];
  names: [now: string, before: string];
  say: (value: number) => string;
  /** One letter a month when there is little room */
  short?: boolean;
}

/** Two bars side by side for each month or week. Press or point at one to read it. */
export const PairBars: React.FC<PairsProps> = ({ pairs, names, say, short }) => {
  const [picked, setPicked] = useState<number | null>(null);
  const at = picked ?? latest(pairs);
  const top = roundTop(Math.max(...pairs.flatMap((pair) => [pair.now, pair.before])));
  const one = pairs[at];
  return (
    <>
      <S.Legend>
        <span><i style={{ background: 'var(--now)' }} />{names[0]}</span>
        <span><i style={{ background: 'var(--then)' }} />{names[1]}</span>
        <p aria-live="polite"><b>{one.full} {say(one.now)}</b> {names[1].toLowerCase()} {say(one.before)}</p>
      </S.Legend>
      <S.Plot>
        <Marks top={top} say={say} />
        <S.Field $lines={STEPS}>
          <S.Pairs>
            {pairs.map((pair, i) => (
              <S.PairBox key={pair.label} type="button" $on={i === at} onClick={() => setPicked(i)} onPointerEnter={() => setPicked(i)} aria-label={`${pair.full}: ${say(pair.now)}, ${names[1].toLowerCase()} ${say(pair.before)}`}>
                <S.PairBar $n={i} style={{ height: `${(pair.before / top) * 100}%`, background: 'var(--then)' }} />
                <S.PairBar $n={i} style={{ height: `${(pair.now / top) * 100}%`, background: 'var(--now)' }} />
              </S.PairBox>
            ))}
          </S.Pairs>
        </S.Field>
        <S.Under aria-hidden="true">
          {pairs.map((pair, i) => (
            <span key={pair.label} className={i === at ? 'on' : undefined}>{short ? pair.label[0] : pair.label}</span>
          ))}
        </S.Under>
      </S.Plot>
    </>
  );
};

/** Two lines that add up through the year */
export const PairLines: React.FC<PairsProps> = ({ pairs, names, say, short }) => {
  const [picked, setPicked] = useState<number | null>(null);
  const end = latest(pairs);
  const at = Math.min(picked ?? end, end);
  const top = roundTop(Math.max(...pairs.flatMap((pair) => [pair.now, pair.before])));
  const x = (i: number) => ((i + 0.5) / pairs.length) * 100;
  const y = (value: number) => 100 - (value / top) * 100;
  const path = (values: number[]) => values.map((value, i) => `${i ? 'L' : 'M'}${x(i)} ${y(value)}`).join('');
  const now = pairs.slice(0, end + 1).map((pair) => pair.now);
  const before = pairs.map((pair) => pair.before);
  return (
    <>
      <S.Legend>
        <span><i style={{ background: 'var(--now)' }} />{names[0]}</span>
        <span><i style={{ background: 'var(--then)' }} />{names[1]}</span>
        <p aria-live="polite"><b>By {pairs[at].full} {say(pairs[at].now)}</b> {names[1].toLowerCase()} {say(pairs[at].before)}</p>
      </S.Legend>
      <S.Plot>
        <Marks top={top} say={say} />
        <S.Field $lines={STEPS}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <S.Reveal>
              <path d={`${path(now)}L${x(end)} 100L${x(0)} 100Z`} fill="var(--now)" opacity=".14" />
              <path d={path(before)} fill="none" stroke="var(--then)" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              <path d={path(now)} fill="none" stroke="var(--now)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </S.Reveal>
          </svg>
          <S.Pairs>
            {pairs.map((pair, i) => (
              <S.PairBox key={pair.label} type="button" $on={i === at} disabled={i > end} onClick={() => setPicked(i)} onPointerEnter={() => setPicked(i)} aria-label={`By ${pair.full}: ${say(pair.now)}, ${names[1].toLowerCase()} ${say(pair.before)}`} sx={{ opacity: 0.55 }} />
            ))}
          </S.Pairs>
          <S.DotAt style={{ left: `${x(at)}%`, top: `${y(pairs[at].before)}%`, background: 'var(--then)' }} />
          <S.DotAt style={{ left: `${x(at)}%`, top: `${y(pairs[at].now)}%`, background: 'var(--now)' }} />
        </S.Field>
        <S.Under aria-hidden="true">
          {pairs.map((pair, i) => (
            <span key={pair.label} className={i === at ? 'on' : undefined}>{short ? pair.label[0] : pair.label}</span>
          ))}
        </S.Under>
      </S.Plot>
    </>
  );
};

/** One bar for each month, week or day. The one that is now stands out: the last, unless `at` says otherwise. */
export const Bars: React.FC<{ points: (Point & { note?: string })[]; say: (value: number) => string; at?: number }> = ({ points, say, at = points.length - 1 }) => {
  const most = Math.max(...points.map((point) => point.value), 1);
  return (
    <S.Plot style={{ marginTop: 16 }}>
      <span />
      <S.Field $lines={1} style={{ backgroundImage: 'none', borderBottom: '1px solid var(--line)' }}>
        <S.Pairs>
          {points.map((point, i) => (
            <span key={i} style={{ flex: 1, minWidth: 0, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 6 }}>
              <b style={{ color: 'var(--ink)', fontWeight: 650 }}>{point.value ? say(point.value) : ''}</b>
              <S.PairBar $n={i} style={{ width: 'min(56px, 62%)', height: `${(point.value / most) * 84}%`, background: i === at ? 'var(--now)' : 'var(--then)' }} />
            </span>
          ))}
        </S.Pairs>
      </S.Field>
      <S.Under>
        {points.map((point, i) => (
          <span key={i}>{point.label}{point.note !== undefined && <><br />{point.note}</>}</span>
        ))}
      </S.Under>
    </S.Plot>
  );
};

/** Who or what brings the most, the first one standing out */
export const ShareBars: React.FC<{ shares: Share[]; by: 'value' | 'jobs'; say: (value: number) => string }> = ({ shares, by, say }) => (
  <S.Shares>
    {shares.map((share, i) => (
      <li key={share.name}>
        <p>
          <b>{share.name}</b>
          <span>{by === 'value' ? plural(share.jobs, 'job') : ''}</span>
          <S.Amount>{by === 'value' ? say(share.value) : plural(share.jobs, 'job')}</S.Amount>
        </p>
        <S.Meter><i style={{ width: `${(share[by] / shares[0][by]) * 100}%`, background: 'var(--now)', opacity: i ? 0.6 : 1 }} /></S.Meter>
      </li>
    ))}
  </S.Shares>
);

/** A small calendar of the last weeks. A darker day had more jobs added. */
export const DayGrid: React.FC<{ weeks: Week[] }> = ({ weeks }) => {
  // One job a day is not a busy day, so the darkest colour needs at least three
  const most = Math.max(...weeks.flatMap((week) => week.days.map((n) => n ?? 0)), 3);
  const last = weeks[weeks.length - 1].days;
  const today = last.includes(null) ? last.indexOf(null) - 1 : last.length - 1;
  return (
    <S.Days>
      <span />
      {WEEKDAYS.map((day) => <span key={day}>{day.slice(0, 3)}</span>)}
      {weeks.map((week, w) => (
        <React.Fragment key={week.label}>
          <span className="week">{week.label}</span>
          {week.days.map((n, d) =>
            n === null ? <span key={d} /> : (
              <S.DayBox key={d} $level={n ? Math.max(1, Math.ceil((n / most) * 3)) : 0} $today={w === weeks.length - 1 && d === today} title={`${WEEKDAYS[d]}, week of ${week.label}: ${plural(n, 'job')}`} style={{ animationDelay: `${(w + d) * 0.03}s` }}>
                {n || ''}
              </S.DayBox>
            )
          )}
        </React.Fragment>
      ))}
    </S.Days>
  );
};

const RIVER = ['#7F8A92', '#A3E635', '#E8ECE9'];
const GAP = 7;
/** Where the money in the quotes is now: one stream for each part, wider for more money */
export const MoneyRiver: React.FC<{ parts: Point[]; say: (value: number) => string }> = ({ parts, say }) => {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  const share = (100 - GAP * (parts.length - 1)) / total;
  let from = GAP;
  let to = 0;
  const streams = parts.map((part) => {
    const size = part.value * share;
    const stream = { from, to, size };
    from += size;
    to += size + GAP;
    return stream;
  });
  // Names of thin streams would sit on each other, so each keeps its distance from the one above
  let above = -100;
  const middles = streams.map(({ to: top, size }, i) => (above = Math.min(Math.max(top + size / 2, above + 21, 8), 92 - (parts.length - 1 - i) * 21)));
  return (
    <S.River role="img" aria-label={parts.map((part) => `${part.label} ${say(part.value)}`).join(', ')}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <rect x="0" y={GAP} width="2.4" height={100 - GAP * 2} fill="#fff" />
        {streams.map(({ from: a, to: b, size }, i) => {
          const Stream = i === 1 ? S.Lit : 'path';
          return (
            size > 0 && (
              <S.Reveal key={parts[i].label} style={{ animationDelay: `${0.1 + i * 0.15}s` }}>
                <Stream d={`M3 ${a}C50 ${a} 50 ${b} 96.5 ${b}V${b + size}C50 ${b + size} 50 ${a + size} 3 ${a + size}Z`} fill={RIVER[i]} opacity={i === 1 ? 0.92 : 0.3} />
                <rect x="97.5" y={b} width="2.5" height={Math.max(size, 0.8)} fill={RIVER[i]} />
              </S.Reveal>
            )
          );
        })}
      </svg>
      {parts.map((part, i) => (
        <S.RiverPart key={part.label} $n={i} style={{ top: `${middles[i]}%` }}>
          <span><b>{say(part.value)}</b>{part.label}</span>
        </S.RiverPart>
      ))}
    </S.River>
  );
};
