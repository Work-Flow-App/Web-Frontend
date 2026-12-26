import React, { useEffect, useRef, useState } from 'react';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import StopRoundedIcon from '@mui/icons-material/StopRounded';
import { nudge, pieceAtTop, piecesOf, startDays, timeText, turnTo, wholeTime, withExpected, withLatest, withUnit, type Step } from './steps';
import * as S from './WorkflowBuilder.styles';

const MIDDLE = 200;
const RADIUS = 172;
const THICK = 42;
/** Round ends stick out, so pieces need this much room between them, in percent of the way round */
const ROUND_GAP = ((THICK + 7) / (2 * Math.PI * RADIUS)) * 100;
const FLAT_GAP = 0.7;

const PLAY_EACH = 1300;
const DRAG_FROM = 6;
const FASTEST = 1.6;
const SLOWEST = 0.03;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface Drag {
  angle: number;
  turn: number;
  speed: number;
  time: number;
  x: number;
  y: number;
  moved: boolean;
}

interface WheelProps {
  steps: Step[];
  /** Position of the step someone is working on */
  selected: number;
  onPick: (index: number) => void;
  onChange: (step: Step) => void;
}

/** The whole job as a wheel. Spin it, or tap a piece, to pick a step; the middle changes its times. */
export const Wheel: React.FC<WheelProps> = ({ steps, selected, onPick, onChange }) => {
  const pieces = piecesOf(steps);
  const [rest, setRest] = useState(() => turnTo(pieces[selected], 0));
  /** While a hand, or its push, turns the wheel */
  const [spin, setSpin] = useState<{ turn: number; index: number } | null>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const drag = useRef<Drag | null>(null);
  const frame = useRef(0);
  const spunAt = useRef(0);

  const at = Math.min(spin?.index ?? playing ?? selected, steps.length - 1);
  const target = turnTo(pieces[at], rest);
  // The wheel follows the step that's picked. It keeps where it was, to turn the short way.
  if (!spin && target !== rest) setRest(target);
  const turn = spin?.turn ?? target;

  const step = steps[at];
  const { unit, expected, latest } = step;
  const someTimed = steps.some((one) => one.unit);
  const round = Math.min(...pieces.map((piece) => piece.size)) > ROUND_GAP + 0.6 || steps.length === 1;
  const gap = steps.length === 1 && !round ? 0 : round ? ROUND_GAP : FLAT_GAP;

  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useEffect(() => {
    if (playing === null) return;
    const timer = setTimeout(() => {
      if (playing + 1 < steps.length) return setPlaying(playing + 1);
      setPlaying(null);
      onPick(playing);
    }, PLAY_EACH);
    return () => clearTimeout(timer);
  }, [playing, steps.length, onPick]);

  const stopPlaying = () => {
    if (playing === null) return;
    setPlaying(null);
    onPick(at);
  };
  const change = (next: Step) => {
    stopPlaying();
    onChange(next);
  };

  // ── Turning by hand ──
  const angleOf = (event: React.PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI;
  };
  const turnBy = (degrees: number) => {
    const index = pieceAtTop(pieces, degrees);
    setSpin((before) => {
      // Phones that can, give a tiny tick as each step passes
      if (before && before.index !== index) navigator.vibrate?.(6);
      return { turn: degrees, index };
    });
  };
  const settle = (degrees: number) => {
    spunAt.current = Date.now();
    setRest(degrees);
    setSpin(null);
    onPick(pieceAtTop(pieces, degrees));
  };

  const down = (event: React.PointerEvent<SVGSVGElement>) => {
    cancelAnimationFrame(frame.current);
    stopPlaying();
    drag.current = { angle: angleOf(event), turn, speed: 0, time: event.timeStamp, x: event.clientX, y: event.clientY, moved: false };
  };
  const move = (event: React.PointerEvent<SVGSVGElement>) => {
    const hand = drag.current;
    if (!hand) return;
    const angle = angleOf(event);
    if (!hand.moved) {
      if (Math.hypot(event.clientX - hand.x, event.clientY - hand.y) < DRAG_FROM) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      Object.assign(hand, { moved: true, angle, time: event.timeStamp });
      return;
    }
    const by = ((angle - hand.angle + 540) % 360) - 180;
    const speed = by / Math.max(1, event.timeStamp - hand.time);
    Object.assign(hand, { angle, turn: hand.turn + by, speed: hand.speed * 0.6 + speed * 0.4, time: event.timeStamp });
    turnBy(hand.turn);
  };
  const up = (event: React.PointerEvent<SVGSVGElement>) => {
    const hand = drag.current;
    drag.current = null;
    if (!hand) return;
    if (!hand.moved) {
      if (spin) settle(spin.turn);
      return;
    }
    let speed = event.timeStamp - hand.time > 90 || calm() ? 0 : Math.max(-FASTEST, Math.min(FASTEST, hand.speed));
    let degrees = hand.turn;
    let last = performance.now();
    const glide = (now: number) => {
      const passed = Math.min(40, Math.max(0, now - last));
      last = now;
      degrees += speed * passed;
      speed *= Math.pow(0.9965, passed);
      if (Math.abs(speed) < SLOWEST) return settle(degrees);
      turnBy(degrees);
      frame.current = requestAnimationFrame(glide);
    };
    spunAt.current = Date.now();
    glide(last);
  };
  const tap = (index: number) => {
    // Letting go after a spin isn't a tap
    if (Date.now() - spunAt.current > 300) onPick(index);
  };

  const arc = (from: number, length: number) => ({ strokeDasharray: `${Math.max(0.01, length)} 100`, strokeDashoffset: -from });
  const ring = { cx: MIDDLE, cy: MIDDLE, r: RADIUS, pathLength: 100, strokeWidth: THICK };
  const start = pieces[at].start + gap / 2;
  const length = pieces[at].size - gap;
  const good = !unit ? length : length * (expected && latest ? expected / latest : 0.6);
  const whole = wholeTime(steps);

  return (
    <S.Panel aria-label="The whole job">
      <S.Total>
        <div>
          <b>{whole ?? `${steps.length} ${steps.length === 1 ? 'step' : 'steps'}`}</b>
          <span>{whole ? 'for the whole job' : 'No times set yet'}</span>
        </div>
        <S.Play aria-label={playing === null ? 'Play the job' : 'Stop'} title={playing === null ? 'Play the job' : 'Stop'} onClick={() => (playing === null ? setPlaying(0) : stopPlaying())}>
          {playing === null ? <PlayArrowRoundedIcon /> : <StopRoundedIcon />}
        </S.Play>
      </S.Total>

      <S.WheelBox>
        <i className="top" aria-hidden="true" />
        <svg viewBox="0 0 400 400" role="img" aria-label="The steps as a wheel" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <S.Turning $still={spin !== null} style={{ transform: `rotate(${turn}deg)` }}>
            <circle className="grab" {...ring} strokeWidth={THICK + 18} />
            <g transform={`rotate(-90 ${MIDDLE} ${MIDDLE})`} strokeLinecap={round ? 'round' : 'butt'}>
              {pieces.map((piece, index) => (
                <circle
                  key={steps[index].key}
                  {...ring}
                  className={index === at ? (unit ? 'check' : 'good') : steps[index].unit || !someTimed ? 'piece' : 'piece any'}
                  style={arc(piece.start + gap / 2, piece.size - gap)}
                  onClick={() => tap(index)}
                />
              ))}
              {unit && latest && <circle {...ring} className="late" style={arc(start + length - (round ? 0.01 : 1.6), round ? 0.01 : 1.6)} />}
              <circle {...ring} className="good" style={arc(start, good)} />
            </g>
            {pieces.map((piece, index) => {
              if (index !== at && piece.size < 3) return null;
              const angle = ((piece.start + piece.size / 2) / 100) * 2 * Math.PI - Math.PI / 2;
              return (
                <g key={steps[index].key} transform={`translate(${MIDDLE + RADIUS * Math.cos(angle)} ${MIDDLE + RADIUS * Math.sin(angle)})`}>
                  <S.Turning as="g" $own $still={spin !== null} style={{ transform: `rotate(${-turn}deg)` }}>
                    <text className={index !== at && someTimed && !steps[index].unit ? 'any' : undefined}>{index + 1}</text>
                  </S.Turning>
                </g>
              );
            })}
          </S.Turning>
        </svg>

        <S.Middle>
          <span>{playing === null ? `Step ${at + 1}` : `Day ${startDays(steps)[at]}`}</span>
          <h2>{step.name || 'No name yet'}</h2>
          {unit ? (
            <>
              <WheelTime
                label="Should take"
                text={expected ? timeText(expected, unit) : 'Not set'}
                tone="good"
                less={expected && nudge(expected, unit, -1) < expected ? () => change(withExpected(step, nudge(expected, unit, -1))) : undefined}
                more={() => change(withExpected(step, nudge(expected ?? 0, unit, 1)))}
              />
              {latest ? (
                <>
                  <WheelTime
                    label="Late after"
                    text={timeText(latest, unit)}
                    tone="late"
                    less={nudge(latest, unit, -1) > (expected ?? 0) && nudge(latest, unit, -1) < latest ? () => change(withLatest(step, nudge(latest, unit, -1))) : undefined}
                    more={() => change(withLatest(step, nudge(latest, unit, 1)))}
                  />
                  <S.Link $onDark onClick={() => change(withLatest(step))}>
                    No late time
                  </S.Link>
                </>
              ) : (
                <>
                  <p>Never late, no alert</p>
                  <S.Link $onDark onClick={() => change(withLatest(step, nudge(expected ?? 0, unit, 1)))}>
                    Add a late time
                  </S.Link>
                </>
              )}
            </>
          ) : (
            <>
              <p>Any time</p>
              <S.SetTime onClick={() => change(withUnit(step, 'days'))}>Set a time</S.SetTime>
            </>
          )}
        </S.Middle>
      </S.WheelBox>

      <S.Legend>
        <div>
          <span>
            <S.Dot $tone="good" />
            On time
          </span>
          <span>
            <S.Dot $tone="check" />
            Check on it
          </span>
          <span>
            <S.Dot $tone="late" />
            Late
          </span>
        </div>
        <p>Spin the wheel to pick a step</p>
      </S.Legend>
    </S.Panel>
  );
};

interface WheelTimeProps {
  label: string;
  text: string;
  tone: 'good' | 'late';
  less?: () => void;
  more: () => void;
}

const WheelTime: React.FC<WheelTimeProps> = ({ label, text, tone, less, more }) => (
  <S.WheelTime $tone={tone} role="group" aria-label={`${label}: ${text}`}>
    <S.Round $onDark aria-label={`${label}: less`} disabled={!less} onClick={less}>
      <RemoveRoundedIcon />
    </S.Round>
    <span>
      <small>{label}</small>
      <b>{text}</b>
    </span>
    <S.Round $onDark aria-label={`${label}: more`} onClick={more}>
      <AddRoundedIcon />
    </S.Round>
  </S.WheelTime>
);
