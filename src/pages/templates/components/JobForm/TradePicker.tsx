import React, { useId, useState } from 'react';
import { useMediaQuery } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { Field, Inside, TextBox } from '../../../assets/components/Equipment/Equipment.styles';
import { Sheet } from '../../../assets/components/Equipment/Sheet';
import { kindInfo, LONGEST_LABEL, type NewBox } from './boxes';
import { TradeIcon } from './TradeIcon';
import { TRADES, type Trade } from './trades';
import * as S from './JobForm.styles';

/** Below this the form opens over the trades */
const SIDE_BY_SIDE = '(min-width: 1024px)';

interface TradePickerProps {
  /** The company's first form gets its trade's name. Later ones can be named. */
  askName: boolean;
  busy: boolean;
  onUse: (name: string, boxes: NewBox[]) => void;
}

/** What work do you do? One tap shows a form made for that trade. */
export const TradePicker: React.FC<TradePickerProps> = ({ askName, busy, onUse }) => {
  const id = useId();
  const wide = useMediaQuery(SIDE_BY_SIDE, { noSsr: true });
  const [picked, setPicked] = useState<Trade | null>(() => (wide ? TRADES[0] : null));
  const [without, setWithout] = useState<string[]>([]);
  const [name, setName] = useState('');
  // On a small screen that got wider, or the other way round, there's always something to show beside the trades
  const shown = picked ?? (wide ? TRADES[0] : null);

  const pick = (trade: Trade | null) => {
    setPicked(trade);
    setWithout([]);
  };

  const form = shown && (
    <S.TradeForm key={shown.name}>
      <h2 id={id}>{shown.name}</h2>
      <p>Your form keeps these on every job. Untick what you don’t need.</p>
      {askName && (
        <Field>
          <span>Name of the form</span>
          <TextBox placeholder={shown.name} value={name} onChange={(event) => setName(event.target.value)} inputProps={{ maxLength: LONGEST_LABEL }} />
        </Field>
      )}
      <div>
        {shown.boxes.map((box) => {
          const on = !without.includes(box.label);
          return (
            <S.Tick key={box.label} role="checkbox" aria-checked={on} $on={on} onClick={() => setWithout(on ? [...without, box.label] : without.filter((label) => label !== box.label))}>
              <i>{on && <CheckRoundedIcon />}</i>
              <span>
                <b>{box.label}</b>
                <small>{box.choices?.join(', ') || kindInfo(box.kind).about}</small>
              </span>
            </S.Tick>
          );
        })}
      </div>
      <S.Use disabled={busy} onClick={() => onUse((askName && name.trim()) || shown.name, shown.boxes.filter((box) => !without.includes(box.label)))}>
        {busy ? 'Making it…' : 'Use this form'}
      </S.Use>
    </S.TradeForm>
  );

  return (
    <S.Picker>
      <S.Trades>
        {TRADES.map((trade) => (
          <S.TradeTile key={trade.name} $on={trade === shown} aria-pressed={trade === shown} onClick={() => pick(trade)}>
            <i style={{ backgroundColor: trade.color }}>
              <TradeIcon icon={trade.icon} size={34} />
            </i>
            <b>{trade.name}</b>
          </S.TradeTile>
        ))}
      </S.Trades>
      {wide ? (
        <S.Dark aria-labelledby={id}>{form}</S.Dark>
      ) : (
        shown && (
          <Sheet open labelledBy={id} width={560} onClose={() => !busy && pick(null)}>
            <Inside sx={{ background: S.SHOWROOM, color: '#fff' }}>{form}</Inside>
          </Sheet>
        )
      )}
    </S.Picker>
  );
};
