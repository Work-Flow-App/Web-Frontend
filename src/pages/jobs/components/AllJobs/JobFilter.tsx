import React, { useId, useMemo, useState } from 'react';
import { Autocomplete, Dialog, InputBase, createFilterOptions } from '@mui/material';
import { useCurrency } from '../../../../contexts/CurrencyContext';
import type { JobFilters } from '../../../../services/api';
import { STATUS_NAMES } from './jobRows';
import { addedFrom, addedSays, countIn, isWorth, lastMonths, litMonths, litPrices, monthBars, pressBar, priceBars, priceTyped, sameAdded, sameWorth, wasAdded, worthFrom, worthSays, type Added, type Bar, type Worth } from './priceAndDate';
import type { AllJobsState } from './useAllJobs';
import * as S from './JobFilter.styles';

const BAR_HEIGHT = 84;
const NO_PRICE: Worth = { min: 0, max: 0 };
const OPEN_STATUSES = ['NEW', 'PENDING', 'IN_PROGRESS'].map((key) => STATUS_NAMES[key]);

interface BarChartProps<Range> {
  bars: Bar<Range>[];
  counts: number[];
  /** The first and the last bar that is chosen. null: everything */
  lit: [number, number] | null;
  onPress: (at: number) => void;
}
/** A small chart that is the filter: press a bar, or two for everything between them. */
const BarChart = <Range,>({ bars, counts, lit, onPress }: BarChartProps<Range>) => {
  const most = Math.max(1, ...counts);
  return (
    <S.Bars $count={bars.length}>
      {bars.map(({ label, name }, at) => {
        const on = !lit || (at >= lit[0] && at <= lit[1]);
        return (
          <S.BarButton key={name} $lit={on} $empty={!counts[at]} aria-pressed={Boolean(lit) && on} aria-label={`${name}, ${counts[at] === 1 ? '1 job' : `${counts[at]} jobs`}`} onClick={() => onPress(at)}>
            <b>{counts[at]}</b>
            <i style={{ height: Math.max(5, Math.round((counts[at] / most) * BAR_HEIGHT)) }} />
            <small>
              {label.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </small>
          </S.BarButton>
        );
      })}
    </S.Bars>
  );
};

const startsWithFew = createFilterOptions<string>({ limit: 100 });
interface NameListProps {
  label: string;
  any: string;
  names: string[];
  value?: string;
  onChange: (name?: string) => void;
}
const NameList: React.FC<NameListProps> = ({ label, any, names, value, onChange }) => {
  const id = useId();
  return (
    <S.ListBox>
      <label htmlFor={id}>{label}</label>
      <Autocomplete
        id={id}
        options={names}
        value={value ?? null}
        filterOptions={startsWithFew}
        // A name in the address bar may be gone from the list
        isOptionEqualToValue={(one, now) => one === now}
        onChange={(_, name) => onChange(name ?? undefined)}
        renderInput={({ InputProps, inputProps }) => <InputBase {...InputProps} fullWidth placeholder={any} inputProps={inputProps} />}
      />
    </S.ListBox>
  );
};

const namesOf = (all: { name?: string }[]) => [...new Set(all.flatMap(({ name }) => (name ? [name] : [])))];

interface JobFilterProps {
  list: AllJobsState;
  open: boolean;
  /** Under the tabs on a computer, from the bottom on anything smaller */
  sheet: boolean;
  money: (value?: number) => string;
  onClose: () => void;
}

/** Everything the list can be narrowed by. It changes the list straight away, so there is nothing to apply. */
export const JobFilter: React.FC<JobFilterProps> = ({ list, open, sheet, money, onClose }) => {
  const id = useId();
  const { currencySymbol, currencyCode } = useCurrency();
  const { view, found } = list;
  const { added, worth, filters, tab } = view;
  const [now] = useState(Date.now);

  const months = useMemo(() => monthBars(found, now), [found, now]);
  const prices = useMemo(() => {
    const short = (value: number) => (value < 10_000 ? money(value) : new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode, notation: 'compact', maximumFractionDigits: 0 }).format(value));
    return priceBars(found, money, short);
  }, [found, money, currencyCode]);
  // Each chart counts what the other one leaves
  const monthCounts = useMemo(() => countIn(worth ? found.filter((job) => isWorth(job, worth)) : found, months, wasAdded), [found, worth, months]);
  const priceCounts = useMemo(() => countIn(added ? found.filter((job) => wasAdded(job, added)) : found, prices, isWorth), [found, added, prices]);
  const litDays = added ? litMonths(months, added) : null;
  const litWorth = worth ? litPrices(prices, worth) : null;

  const [typeDates, setTypeDates] = useState(false);
  const [typePrices, setTypePrices] = useState(false);
  // What is typed stays as typed: "1,2" on the way to "1,250" isn't a price to show again
  const [low, setLow] = useState('');
  const [high, setHigh] = useState('');

  const pickAdded = (next?: Added) => {
    setTypeDates(false);
    list.setAdded(next);
  };
  const pickWorth = (next?: Worth) => {
    setTypePrices(false);
    list.setWorth(next);
  };
  const typeDay = (side: 'from' | 'to', day: string) => {
    const next = { ...added, [side]: day || undefined };
    list.setAdded(next.from || next.to ? next : undefined);
  };
  const typePrice = (from: string, to: string) => {
    setLow(from);
    setHigh(to);
    const [min, max] = [priceTyped(from), priceTyped(to)];
    list.setWorth(min === undefined && max === undefined ? undefined : { ...(min !== undefined && { min }), ...(max !== undefined && { max }) });
  };
  const openPrices = () => {
    setLow(worth?.min ? String(Math.floor(worth.min) || '') : '');
    setHigh(worth?.max ? String(worth.max) : '');
    setTypePrices(!typePrices);
  };
  const clear = () => {
    setTypeDates(false);
    setTypePrices(false);
    list.clearFilter();
  };

  const thisMonth = lastMonths(1, now);
  const threeMonths = lastMonths(3, now);
  const over = prices[prices.length - 2].range;
  const topHalf: Worth = { min: over.min };
  const wrongWay = Boolean(added?.from && added.to && added.from > added.to);
  const pricesWrongWay = worth?.min !== undefined && worth.max !== undefined && worth.min > worth.max;
  const set = (key: keyof JobFilters) => (name?: string) => list.setFilters({ ...filters, [key]: name });
  const count = list.matching.length;

  const charts = (
    <S.Charts>
      <S.Part aria-labelledby={`${id}-added`}>
        <header>
          <h2 id={`${id}-added`}>When was it added?</h2>
          <span aria-live="polite">{wrongWay ? 'Ends before it starts' : added ? addedSays(added, now) : view.today ? 'Today' : 'Any time'}</span>
        </header>
        <S.Stage>
          {typeDates ? (
            <S.Typed>
              <S.TypedBox>
                <span>From</span>
                <input type="date" value={added?.from ?? ''} onChange={(event) => typeDay('from', event.target.value)} />
              </S.TypedBox>
              <S.TypedBox>
                <span>To</span>
                <input type="date" value={added?.to ?? ''} onChange={(event) => typeDay('to', event.target.value)} />
              </S.TypedBox>
            </S.Typed>
          ) : (
            <BarChart
              bars={months}
              counts={monthCounts}
              lit={litDays}
              onPress={(at) => {
                const next = pressBar(litDays, at);
                pickAdded(next ? addedFrom(months, next) : undefined);
              }}
            />
          )}
        </S.Stage>
        <S.Quick>
          <S.QuickButton $on={!added && !view.today && !typeDates} onClick={() => pickAdded()}>
            Any time
          </S.QuickButton>
          {!sheet && (
            <S.QuickButton $on={sameAdded(added, thisMonth) && !typeDates} onClick={() => pickAdded(thisMonth)}>
              This month
            </S.QuickButton>
          )}
          <S.QuickButton $on={sameAdded(added, threeMonths) && !typeDates} onClick={() => pickAdded(threeMonths)}>
            Last 3 months
          </S.QuickButton>
          <S.QuickButton $on={typeDates} aria-expanded={typeDates} onClick={() => setTypeDates(!typeDates)}>
            Exact dates
          </S.QuickButton>
        </S.Quick>
      </S.Part>

      <S.Part aria-labelledby={`${id}-worth`}>
        <header>
          <h2 id={`${id}-worth`}>What is it worth?</h2>
          <span aria-live="polite">{pricesWrongWay ? 'Ends before it starts' : worth ? worthSays(worth, money) : 'Any price'}</span>
        </header>
        <S.Stage>
          {typePrices ? (
            <S.Typed>
              <S.TypedBox>
                <span>From {currencySymbol}</span>
                <input inputMode="decimal" autoComplete="off" maxLength={12} placeholder="0" value={low} onChange={(event) => typePrice(event.target.value, high)} />
              </S.TypedBox>
              <S.TypedBox>
                <span>To {currencySymbol}</span>
                <input inputMode="decimal" autoComplete="off" maxLength={12} placeholder="Any" value={high} onChange={(event) => typePrice(low, event.target.value)} />
              </S.TypedBox>
            </S.Typed>
          ) : (
            <BarChart
              bars={prices}
              counts={priceCounts}
              lit={litWorth}
              onPress={(at) => {
                const next = pressBar(litWorth, at);
                pickWorth(next ? worthFrom(prices, next) : undefined);
              }}
            />
          )}
        </S.Stage>
        <S.Quick>
          <S.QuickButton $on={!worth && !typePrices} onClick={() => pickWorth()}>
            Any price
          </S.QuickButton>
          <S.QuickButton $on={sameWorth(worth, NO_PRICE) && !typePrices} onClick={() => pickWorth(NO_PRICE)}>
            No price yet
          </S.QuickButton>
          {!sheet && (
            <S.QuickButton $on={sameWorth(worth, topHalf) && !typePrices} onClick={() => pickWorth(topHalf)}>
              {worthSays(topHalf, money)}
            </S.QuickButton>
          )}
          <S.QuickButton $on={typePrices} aria-expanded={typePrices} onClick={openPrices}>
            Exact price
          </S.QuickButton>
        </S.Quick>
      </S.Part>
    </S.Charts>
  );
  // The API can't narrow archived jobs, and only active ones have more than one status
  const lists = tab !== 'archived' && (
    <S.Lists>
      {tab === 'active' && <NameList label="Status" any="Any" names={OPEN_STATUSES} value={filters.status && STATUS_NAMES[filters.status]} onChange={(name) => set('status')(Object.keys(STATUS_NAMES).find((key) => STATUS_NAMES[key] === name))} />}
      <NameList label="Template" any="Any" names={namesOf(list.templates)} value={filters.templateName} onChange={set('templateName')} />
      <NameList label="Customer" any="Any" names={namesOf(list.customers)} value={filters.customerName} onChange={set('customerName')} />
      <NameList label="Client" any="Any" names={namesOf(list.clients)} value={filters.clientName} onChange={set('clientName')} />
      <NameList label="Workflow" any="Any" names={namesOf(list.workflows)} value={filters.workflowName} onChange={set('workflowName')} />
    </S.Lists>
  );
  const buttons = (
    <>
      <S.Done onClick={clear}>Clear all</S.Done>
      <S.Done $main onClick={onClose}>
        {!sheet ? 'Done' : list.loading ? 'Show jobs' : count === 0 ? 'No job fits' : `Show ${count === 1 ? '1 job' : `${count} jobs`}`}
      </S.Done>
    </>
  );

  if (!sheet)
    return open ? (
      <S.Panel role="region" aria-label="Filter">
        {charts}
        <S.Bottom>
          {lists}
          <S.End>{buttons}</S.End>
        </S.Bottom>
      </S.Panel>
    ) : null;
  return (
    <Dialog open={open} onClose={onClose} aria-label="Filter" slotProps={{ paper: { sx: S.paper }, container: { sx: S.container }, backdrop: { sx: S.backdrop } }}>
      <S.Inside>
        {charts}
        {lists && <S.Bottom>{lists}</S.Bottom>}
      </S.Inside>
      <S.Foot>{buttons}</S.Foot>
    </Dialog>
  );
};
