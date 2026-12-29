import React, { useMemo, useRef, useState } from 'react';
import { Dialog, Popover } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { useCurrency } from '../../../../contexts/CurrencyContext';
import { STATUS_NAMES, isChosen, namesIn, type FilterKey } from './jobRows';
import { ADDED_CHOICES, addedSays, isWorth, priceTyped, sameAdded, sameWorth, wasAdded, worthChoices, worthSays, type Added, type Worth } from './priceAndDate';
import type { AllJobsState } from './useAllJobs';
import * as S from './JobFilter.styles';

const PARTS: { key: FilterKey; name: string; any: string }[] = [
  { key: 'added', name: 'Added', any: 'Any time' },
  { key: 'worth', name: 'Price', any: 'Any price' },
  { key: 'status', name: 'Status', any: 'Any' },
  { key: 'templateName', name: 'Template', any: 'Any' },
  { key: 'customerName', name: 'Customer', any: 'Any' },
  { key: 'clientName', name: 'Client', any: 'Any' },
  { key: 'workflowName', name: 'Workflow', any: 'Any' },
];
/** With more names than this there is a box to find one, and only the first ones are drawn */
const FEW_NAMES = 8;
const MOST_NAMES = 60;

interface Choice {
  name: string;
  count: number;
  on: boolean;
  pick: () => void;
}
interface JobFilterProps {
  list: AllJobsState;
  /** The button it opens under. null: closed */
  anchor: HTMLElement | null;
  phone: boolean;
  money: (value?: number) => string;
  onClose: () => void;
}

/** What the jobs are narrowed by: a short list, and behind each line its choices. The list changes straight away. */
const FilterMenu: React.FC<Omit<JobFilterProps, 'anchor'>> = ({ list, phone, money, onClose }) => {
  const { currencySymbol } = useCurrency();
  const { view, found } = list;
  const { added, worth, filters, tab } = view;
  const [now] = useState(Date.now);
  const [open, setOpen] = useState<FilterKey | null>(null);
  const [exact, setExact] = useState(false);
  const [find, setFind] = useState('');
  // What is typed stays as typed: "1,2" on the way to "1,250" isn't a price to show again
  const [low, setLow] = useState('');
  const [high, setHigh] = useState('');
  const cameFrom = useRef<FilterKey | null>(null);

  const steps = useMemo(() => worthChoices(found), [found]);
  /** The jobs that fit everything else, so each choice can say how many it gives */
  const others = useMemo(() => (open ? found.filter((job) => isChosen(job, view, open)) : []), [found, view, open]);

  const isReady = (key: FilterKey) =>
    key === 'added' ? !added || ADDED_CHOICES.some(({ range }) => sameAdded(added, range(now))) : key === 'worth' ? !worth || steps.some((step) => sameWorth(worth, step)) : true;
  const enter = (key: FilterKey) => {
    cameFrom.current = key;
    setFind('');
    setExact(!isReady(key));
    // 250.01 is how "more than 250" is kept
    setLow(worth?.min ? String(Math.floor(worth.min) || '') : '');
    setHigh(worth?.max ? String(worth.max) : '');
    setOpen(key);
  };
  const back = () => setOpen(null);
  const chosen = (key: FilterKey, any: string) =>
    key === 'added' ? (added ? addedSays(added, now) : view.today ? 'Today' : any) : key === 'worth' ? (worth ? worthSays(worth, money) : any) : key === 'status' ? (filters.status ? STATUS_NAMES[filters.status] : any) : (filters[key] ?? any);
  const isOn = (key: FilterKey) => (key === 'added' ? Boolean(added) || view.today : key === 'worth' ? Boolean(worth) : Boolean(filters[key]));

  const pickAdded = (next?: Added) => {
    list.setAdded(next);
    back();
  };
  const pickWorth = (next?: Worth) => {
    list.setWorth(next);
    back();
  };
  const pickName = (key: Exclude<FilterKey, 'added' | 'worth'>, name?: string) => {
    list.setFilters({ ...filters, [key]: name });
    back();
  };
  const choicesOf = (key: FilterKey): Choice[] => {
    if (key === 'added')
      return ADDED_CHOICES.map(({ name, range }) => ({ name, count: others.filter((job) => wasAdded(job, range(now))).length, on: !exact && sameAdded(added, range(now)), pick: () => pickAdded(range(now)) }));
    if (key === 'worth')
      return steps.map((step) => ({ name: worthSays(step, money), count: others.filter((job) => isWorth(job, step)).length, on: !exact && sameWorth(worth, step), pick: () => pickWorth(step) }));
    const names = namesIn(others, key);
    const current = filters[key];
    // What is chosen stays in the list, also when nothing else fits it
    if (current && !names.some(({ name }) => name === current)) names.unshift({ name: current, count: 0 });
    return names.map(({ name, count }) => ({ name: key === 'status' ? (STATUS_NAMES[name] ?? name) : name, count, on: name === current, pick: () => pickName(key, name) }));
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

  const part = PARTS.find(({ key }) => key === open);
  const ranged = open === 'added' || open === 'worth';
  const every = open ? choicesOf(open) : [];
  const wanted = find.trim().toLowerCase();
  const fitting = wanted ? every.filter(({ name }) => name.toLowerCase().includes(wanted)) : every;
  const backwards = Boolean((open === 'added' && added?.from && added.to && added.from > added.to) || (open === 'worth' && worth?.min !== undefined && worth.max !== undefined && worth.min > worth.max));
  const count = list.matching.length;

  return (
    <>
      <S.Scroll>
        {!part || !open ? (
          <>
            {phone && <S.Name>Filter</S.Name>}
            {PARTS.filter(({ key }) => key !== 'status' || tab === 'active').map(({ key, name, any }) => (
              <S.Row key={key} $on={isOn(key)} autoFocus={cameFrom.current === key} onClick={() => enter(key)}>
                {name}
                <b>{chosen(key, any)}</b>
                <ChevronRightRoundedIcon />
              </S.Row>
            ))}
            {PARTS.some(({ key }) => isOn(key)) && (
              <>
                <S.Line />
                <S.Clear onClick={list.clearFilter}>Clear all</S.Clear>
              </>
            )}
          </>
        ) : (
          <S.Inside role="group" aria-label={part.name}>
            <S.Back autoFocus aria-label={`${part.name}, go back`} onClick={back}>
              <ChevronLeftRoundedIcon />
              {part.name}
            </S.Back>
            <S.Line />
            {!ranged && every.length > FEW_NAMES && (
              <S.Typed>
                <S.Input type="search" aria-label={`Find a ${part.name.toLowerCase()}`} placeholder={`Find a ${part.name.toLowerCase()}`} maxLength={100} value={find} onChange={(event) => setFind(event.target.value)} />
              </S.Typed>
            )}
            {!wanted && (
              <S.Choice $on={!isOn(open) && !exact} aria-pressed={!isOn(open) && !exact} onClick={() => (open === 'added' ? pickAdded() : open === 'worth' ? pickWorth() : pickName(open))}>
                <span>{part.any}</span>
                <i>{!isOn(open) && !exact && <CheckRoundedIcon />}</i>
              </S.Choice>
            )}
            {fitting.slice(0, MOST_NAMES).map(({ name, count: jobs, on, pick }) => (
              <S.Choice key={name} $on={on} aria-pressed={on} aria-label={`${name}, ${jobs === 1 ? '1 job' : `${jobs} jobs`}`} onClick={pick}>
                <span>{name}</span>
                <small>{jobs}</small>
                <i>{on && <CheckRoundedIcon />}</i>
              </S.Choice>
            ))}
            {ranged && (
              <S.Choice $on={exact} aria-expanded={exact} onClick={() => setExact(!exact)}>
                <span>{open === 'added' ? 'Exact dates' : 'Exact price'}</span>
                <i>{exact && <CheckRoundedIcon />}</i>
              </S.Choice>
            )}
            {open === 'added' && exact && (
              <S.Typed>
                <S.TypedBox>
                  From
                  <S.Input type="date" value={added?.from ?? ''} onChange={(event) => typeDay('from', event.target.value)} />
                </S.TypedBox>
                <S.TypedBox>
                  To
                  <S.Input type="date" value={added?.to ?? ''} onChange={(event) => typeDay('to', event.target.value)} />
                </S.TypedBox>
              </S.Typed>
            )}
            {open === 'worth' && exact && (
              <S.Typed>
                <S.TypedBox>
                  From {currencySymbol}
                  <S.Input inputMode="decimal" autoComplete="off" maxLength={12} placeholder="0" value={low} onChange={(event) => typePrice(event.target.value, high)} />
                </S.TypedBox>
                <S.TypedBox>
                  To {currencySymbol}
                  <S.Input inputMode="decimal" autoComplete="off" maxLength={12} placeholder="Any" value={high} onChange={(event) => typePrice(low, event.target.value)} />
                </S.TypedBox>
              </S.Typed>
            )}
            {backwards && <S.Quiet role="alert">“From” is after “To”, so no job fits.</S.Quiet>}
            {!ranged && every.length === 0 && <S.Quiet>None of these jobs has a {part.name.toLowerCase()}.</S.Quiet>}
            {wanted && fitting.length === 0 && <S.Quiet>Nothing found. Try another word.</S.Quiet>}
            {fitting.length > MOST_NAMES && <S.Quiet>{fitting.length - MOST_NAMES} more. Type a name to find it.</S.Quiet>}
          </S.Inside>
        )}
      </S.Scroll>
      {phone && <S.Show onClick={onClose}>{list.loading ? 'Show jobs' : count === 0 ? 'No job fits' : `Show ${count === 1 ? '1 job' : `${count} jobs`}`}</S.Show>}
    </>
  );
};

export const JobFilter: React.FC<JobFilterProps> = ({ anchor, ...rest }) => {
  const { phone, onClose } = rest;
  if (phone)
    return (
      <Dialog open={anchor !== null} onClose={onClose} aria-label="Filter" slotProps={{ paper: { sx: S.sheet }, container: { sx: S.sheetContainer } }}>
        <FilterMenu {...rest} />
      </Dialog>
    );
  return (
    <Popover
      open={anchor !== null}
      anchorEl={anchor}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      slotProps={{ paper: { sx: S.menu, role: 'dialog', 'aria-label': 'Filter' } }}
    >
      <FilterMenu {...rest} />
    </Popover>
  );
};
