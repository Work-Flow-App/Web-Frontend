import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useMediaQuery, useTheme } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { AskDialog } from '../../../../components/UI/AskDialog';
import { useCompanyRole } from '../../../../contexts/CompanyRoleContext';
import { useCurrency } from '../../../../contexts/CurrencyContext';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { lineItemService, type LineItemResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { Action, Bar, Foot, Quiet, Search } from '../../../assets/components/Equipment/Equipment.styles';
import { Sheet } from '../../../assets/components/Equipment/Sheet';
import { Page } from '../../../forms/components/TrafficLight/TrafficLight.styles';
import { usualVat } from '../../../jobs/components/JobEstimate/estimate';
import { useMoney } from '../../../jobs/components/JobOverview/useMoney';
import { ORDERS, emptyPrice, findPrices, inOrder, isChanged, priceForm, priceProblem, requestOf, vatChoices, type Order, type PriceForm } from './prices';
import { PriceTag } from './PriceTag';
import * as S from './PriceList.styles';

const SEARCH_FROM = 6;
const AT_ONCE = 50;

/** What is on the price tag: an item, or something new. `turn` starts it afresh. */
interface Open {
  item?: LineItemResponse;
  start: PriceForm;
  turn: number;
}

/** Everything the company charges for. Press a price to change it. */
export const PriceList: React.FC = () => {
  const theme = useTheme();
  const wide = useMediaQuery(theme.breakpoints.up('lg'));
  const headingId = useId();
  const money = useMoney();
  const { currencyCode } = useCurrency();
  const { canManageFinances } = useCompanyRole();
  const { showSuccess, showError } = useSnackbar();
  const { data, isPending, isError, refetch } = useQuery(queries.priceList());

  const [text, setText] = useState('');
  const [order, setOrder] = useState<Order>('new');
  const [limit, setLimit] = useState(AT_ONCE);
  const [open, setOpen] = useState<Open | null>(null);
  const [form, setForm] = useState<PriceForm>(emptyPrice('0'));
  const [saving, setSaving] = useState(false);
  const [newId, setNewId] = useState<number>();
  /** Where to go after the question about changes that aren't saved */
  const [leaving, setLeaving] = useState<{ go: () => void } | null>(null);
  const [removing, setRemoving] = useState<LineItemResponse | null>(null);
  // State is a render behind, so a double click would get past it
  const busyRef = useRef(false);

  const items = useMemo(() => data ?? [], [data]);
  const codes = useMemo(() => items.map((item) => item.productCode), [items]);
  const rates = useMemo(() => vatChoices(items, currencyCode), [items, currencyCode]);
  const found = useMemo(() => inOrder(findPrices(items, text), order), [items, text, order]);
  const vat = items.length ? usualVat(items) : rates[0];

  const show = (start: PriceForm, item?: LineItemResponse) => {
    setForm(start);
    setOpen((now) => ({ item, start, turn: (now?.turn ?? 0) + 1 }));
  };
  const addNew = (name = '') => show({ ...emptyPrice(vat), name });
  /** Does it, or first asks when something was typed and not saved */
  const careful = (go: () => void) => (open && isChanged(form, open.start) ? setLeaving({ go }) : go());
  const close = () => setOpen(null);

  // On a big screen there is always a tag, ready for the next price
  const ready = Boolean(data);
  const latest = useRef(addNew);
  latest.current = addNew;
  useEffect(() => {
    if (wide && ready && canManageFinances && !open) latest.current();
  }, [wide, ready, canManageFinances, open]);

  const save = async (): Promise<boolean> => {
    if (busyRef.current || !open) return false;
    if (priceProblem(form)) return false;
    const { item } = open;
    if (item && !isChanged(form, open.start)) {
      close();
      return true;
    }
    busyRef.current = true;
    setSaving(true);
    try {
      const request = requestOf(form, codes);
      const saved = item ? await lineItemService.update(item.id!, request) : await lineItemService.create(request);
      setNewId(saved.data.id);
      if (!item) setText('');
      showSuccess(item ? 'Price changed' : 'Added to your price list');
      close();
      return true;
    } catch (error) {
      showError(extractErrorMessage(error, "The price wasn't saved. Try again."));
      return false;
    } finally {
      busyRef.current = false;
      setSaving(false);
    }
  };

  const remove = async (item: LineItemResponse) => {
    try {
      await lineItemService.delete(item.id!);
      showSuccess('Removed from your price list');
      setRemoving(null);
      close();
    } catch (error) {
      showError(extractErrorMessage(error, "It wasn't removed. Try again."));
    }
  };

  const tag = (sheet: boolean) =>
    open && (
      <PriceTag
        key={open.turn}
        item={open.item}
        form={form}
        rates={rates}
        codes={codes}
        saving={saving}
        headingId={sheet ? headingId : undefined}
        onChange={(change) => setForm((now) => ({ ...now, ...change }))}
        onSave={() => void save()}
        onCopy={() => careful(() => show({ ...priceForm(open.item!), code: '', name: `${open.item!.productDescription ?? ''} (copy)` }))}
        onRemove={() => setRemoving(open.item!)}
        onClose={sheet || open.item ? () => careful(close) : undefined}
      />
    );

  if (isPending || (isError && !data)) {
    return (
      <Page>
        <Bar>
          <h1 className="title">Price list</h1>
        </Bar>
        {isPending ? (
          <Quiet className="busy" aria-busy="true" aria-label="Loading your price list" sx={{ minHeight: 420 }} />
        ) : (
          <Quiet role="alert">
            <b>Couldn’t load your price list.</b>
            <Action onClick={() => void refetch()}>Try again</Action>
          </Quiet>
        )}
      </Page>
    );
  }

  return (
    <Page>
      <Bar>
        <div className="title">
          <h1>Price list</h1>
          <p>What you charge for. Pick from it when you make an estimate.</p>
        </div>
        {items.length >= SEARCH_FROM && (
          <Search
            type="search"
            value={text}
            placeholder="Find a price"
            inputProps={{ 'aria-label': 'Find a price' }}
            startAdornment={<SearchRoundedIcon />}
            onChange={(e) => {
              setText(e.target.value);
              setLimit(AT_ONCE);
            }}
          />
        )}
        {canManageFinances && items.length > 0 && (!wide || open?.item) && (
          <Action $look="ink" onClick={() => careful(() => addNew())}>
            <AddRoundedIcon />
            Add a price
          </Action>
        )}
      </Bar>

      <S.Around className={canManageFinances ? undefined : 'alone'}>
        <div>
          {items.length > 1 && (
            <S.Tools>
              <span aria-live="polite">{text.trim() ? `${found.length} of ${items.length}` : `${items.length} prices`}</span>
              {ORDERS.map(({ key, name }) => (
                <S.Sort key={key} $on={order === key} aria-pressed={order === key} onClick={() => setOrder(key)}>
                  {name}
                </S.Sort>
              ))}
            </S.Tools>
          )}
          {items.length === 0 ? (
            <Quiet>
              <b>Nothing here yet</b>
              {canManageFinances ? 'Write the things you charge for once, like an hour of work or a boiler service. Then add them to an estimate with one press.' : 'An admin or manager can add prices.'}
              {canManageFinances && !wide && (
                <>
                  <br />
                  <Action $look="lime" sx={{ mt: 2 }} onClick={() => addNew()}>
                    <AddRoundedIcon />
                    Add your first price
                  </Action>
                </>
              )}
            </Quiet>
          ) : found.length === 0 ? (
            <Quiet>
              <b>No “{text.trim()}” on your price list</b>
              Try another word.
              {canManageFinances && (
                <>
                  <br />
                  <Action $look="ink" sx={{ mt: 2 }} onClick={() => careful(() => addNew(text.trim()))}>
                    <AddRoundedIcon />
                    Add it
                  </Action>
                </>
              )}
            </Quiet>
          ) : (
            <S.List>
              {found.slice(0, limit).map((item) => {
                const many = item.quantity ?? 1;
                const about = [item.productCode, many !== 1 && `${many} at a time`, item.additionalDetails].filter(Boolean).join(', ');
                const rate = item.vatRate ?? 0;
                const inside = (
                  <>
                    <span className="what">
                      <b>{item.productDescription || item.productCode}</b>
                      <small>{about}</small>
                    </span>
                    <span className="price">
                      <b>{money(item.unitPrice)}</b>
                      <small>{rate > 0 ? `+ ${rate}% VAT` : 'No VAT'}</small>
                    </span>
                  </>
                );
                return (
                  <li key={item.id}>
                    {canManageFinances ? (
                      <S.Line $on={open?.item?.id === item.id} $new={newId === item.id} aria-pressed={open?.item?.id === item.id} onClick={() => open?.item?.id !== item.id && careful(() => show(priceForm(item), item))}>
                        {inside}
                      </S.Line>
                    ) : (
                      <S.Line as="div" className="still">
                        {inside}
                      </S.Line>
                    )}
                  </li>
                );
              })}
            </S.List>
          )}
          {found.length > limit && (
            <Foot>
              <Action onClick={() => setLimit((now) => now + AT_ONCE)}>Show more</Action>
            </Foot>
          )}
        </div>
        {canManageFinances && wide && <S.Side>{tag(false)}</S.Side>}
      </S.Around>

      {canManageFinances && !wide && (
        <Sheet open={Boolean(open)} labelledBy={headingId} width={480} onClose={() => !saving && careful(close)}>
          {tag(true)}
        </Sheet>
      )}

      <AskDialog
        open={Boolean(leaving)}
        title="Save this price first?"
        text="You changed something and didn’t save it."
        onClose={() => setLeaving(null)}
        choices={[
          {
            label: 'Save',
            look: 'main',
            onPick: async () => {
              const saved = await save();
              if (saved) leaving?.go();
              else if (priceProblem(form)) showError(priceProblem(form));
              setLeaving(null);
            },
          },
          {
            label: 'Don’t save',
            look: 'danger',
            onPick: () => {
              leaving?.go();
              setLeaving(null);
            },
          },
          { label: 'Go back', look: 'plain', onPick: () => setLeaving(null) },
        ]}
      />
      <AskDialog
        open={Boolean(removing)}
        title={`Remove “${removing?.productDescription ?? ''}”?`}
        text="It goes from your price list. Estimates and invoices you already made keep it."
        onClose={() => setRemoving(null)}
        choices={[
          { label: 'Keep it', look: 'main', onPick: () => setRemoving(null) },
          { label: 'Remove', look: 'danger', onPick: () => remove(removing!) },
        ]}
      />
    </Page>
  );
};
