import React, { useEffect, useId, useRef, useState } from 'react';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import type { LineItemResponse } from '../../../../services/api';
import { useCurrency } from '../../../../contexts/CurrencyContext';
import { useMoney } from '../../../jobs/components/JobOverview/useMoney';
import { toNumber, totalOfForm } from '../../../jobs/components/JobEstimate/estimate';
import { LONGEST, codeFor, priceProblem, type PriceForm } from './prices';
import * as S from './PriceList.styles';

interface PriceTagProps {
  /** The item being changed, or nothing when adding */
  item?: LineItemResponse;
  form: PriceForm;
  rates: string[];
  codes: (string | undefined)[];
  saving: boolean;
  headingId?: string;
  onChange: (change: Partial<PriceForm>) => void;
  onSave: () => void;
  onCopy: () => void;
  onRemove: () => void;
  /** Not there when the tag is always on screen and nothing is picked */
  onClose?: () => void;
}

const LONG = 10;

/** One item with its price as big as it matters. The price changes while it's typed. */
export const PriceTag: React.FC<PriceTagProps> = ({ item, form, rates, codes, saving, headingId, onChange, onSave, onCopy, onRemove, onClose }) => {
  const money = useMoney();
  const { currencySymbol } = useCurrency();
  const ownId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [tried, setTried] = useState(false);
  const [more, setMore] = useState(Boolean(item && (form.note || form.quantity !== '1')));
  const [otherRate, setOtherRate] = useState(!rates.includes(form.vat));

  // A phone's keyboard would cover the price, so there it waits until someone taps
  useEffect(() => {
    if (window.matchMedia('(pointer: fine)').matches) nameRef.current?.focus({ preventScroll: true });
  }, []);

  const problem = priceProblem(form);
  const hasPrice = toNumber(form.price) !== null;
  const each = totalOfForm({ ...form, quantity: '1' });
  const many = toNumber(form.quantity) ?? 0;
  const all = totalOfForm(form);
  const big = money(each.gross);

  return (
    <S.Tag
      noValidate
      aria-labelledby={headingId ?? ownId}
      onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (!problem) onSave();
      }}
    >
      <S.TagHead>
        <h2 id={headingId ?? ownId}>{item ? 'Change this price' : 'Add to your price list'}</h2>
        {onClose && (
          <S.Glass type="button" className="round" aria-label="Close" disabled={saving} onClick={onClose}>
            <CloseRoundedIcon />
          </S.Glass>
        )}
      </S.TagHead>

      <S.Big>
        <output className={!hasPrice ? 'none' : big.length > LONG ? 'long' : undefined}>{big}</output>
        <p>
          {!hasPrice
            ? 'What your customer pays will show here.'
            : each.vat > 0
              ? `What your customer pays. ${money(each.vat)} of it is VAT.`
              : 'What your customer pays. No VAT.'}
          {hasPrice && many > 0 && many !== 1 && ` For ${many}: ${money(all.gross)}.`}
        </p>
      </S.Big>

      <S.Ask>
        <span>What is it?</span>
        <S.Field inputRef={nameRef} value={form.name} placeholder="Like Boiler service" inputProps={{ maxLength: LONGEST.name }} onChange={(e) => onChange({ name: e.target.value })} />
      </S.Ask>
      <S.Ask>
        <span>Price for one, before VAT</span>
        <S.Field className="price" value={form.price} placeholder="0" startAdornment={<span aria-hidden="true">{currencySymbol}</span>} inputProps={{ inputMode: 'decimal' }} onChange={(e) => onChange({ price: e.target.value })} />
      </S.Ask>
      <S.Ask as="div" role="group" aria-label="VAT">
        <span>VAT</span>
        <S.Rates>
          {rates.map((rate) => (
            <S.Rate
              key={rate}
              type="button"
              $on={!otherRate && form.vat === rate}
              aria-pressed={!otherRate && form.vat === rate}
              onClick={() => {
                setOtherRate(false);
                onChange({ vat: rate });
              }}
            >
              {rate === '0' ? 'No VAT' : `${rate}%`}
            </S.Rate>
          ))}
          {otherRate ? (
            <S.Field sx={{ width: 104, minHeight: 48 }} value={form.vat} endAdornment={<span aria-hidden="true">%</span>} inputProps={{ inputMode: 'decimal', 'aria-label': 'VAT in percent' }} onChange={(e) => onChange({ vat: e.target.value })} />
          ) : (
            <S.Rate type="button" $on={false} onClick={() => setOtherRate(true)}>
              Other
            </S.Rate>
          )}
        </S.Rates>
      </S.Ask>

      {more ? (
        <>
          <S.Two>
            <S.Ask>
              <span>How many</span>
              <S.Field value={form.quantity} inputProps={{ inputMode: 'decimal' }} onChange={(e) => onChange({ quantity: e.target.value })} />
            </S.Ask>
            <S.Ask>
              <span>Code on the PDF</span>
              <S.Field value={form.code} placeholder={codeFor(form.name, codes)} inputProps={{ maxLength: LONGEST.code }} onChange={(e) => onChange({ code: e.target.value })} />
            </S.Ask>
          </S.Two>
          <S.Ask>
            <span>Note for your customer, shown on the PDF</span>
            <S.Field multiline minRows={2} maxRows={6} value={form.note} placeholder="What is included" inputProps={{ maxLength: LONGEST.note }} onChange={(e) => onChange({ note: e.target.value })} />
          </S.Ask>
        </>
      ) : (
        <S.Glass type="button" className="link" onClick={() => setMore(true)}>
          Add a note, code or how many
        </S.Glass>
      )}

      {tried && problem && <S.Problem role="alert">{problem}</S.Problem>}
      <S.Save type="submit" aria-disabled={saving}>
        {saving ? 'Saving' : item ? 'Save' : 'Add it'}
      </S.Save>
      {item && (
        <S.Extra>
          <S.Glass type="button" disabled={saving} onClick={onCopy}>
            Make a copy
          </S.Glass>
          <S.Glass type="button" disabled={saving} onClick={onRemove}>
            Remove
          </S.Glass>
        </S.Extra>
      )}
    </S.Tag>
  );
};
