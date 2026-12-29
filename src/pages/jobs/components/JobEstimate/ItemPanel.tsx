import React, { useEffect, useMemo, useState } from 'react';
import { Autocomplete } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import type { EstimateLineItemResponse, EstimateResponse, LineItemResponse } from '../../../../services/api';
import { estimateService } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { useCurrency } from '../../../../contexts/CurrencyContext';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { SidePanel } from '../JobOverview/SidePanel';
import { useMoney } from '../../../../hooks/useMoney';
import { Label, Row } from '../JobOverview/JobOverview.styles';
import { Field, MainButton, QuietButton } from '../../../../components/UI/PageParts/PageParts.styles';
import { emptyItem, formOf, isSame, itemProblem, stateOf, totalOfForm, usualVat, valuesOf, type ItemForm } from './estimate';
import * as S from './JobEstimate.styles';

interface ItemPanelProps {
  estimate: EstimateResponse;
  /** The item being changed, or nothing when adding */
  item?: EstimateLineItemResponse;
  onClose: () => void;
  onSaved: () => void;
}

/** Adding an item to the estimate, or changing one. */
export const ItemPanel: React.FC<ItemPanelProps> = ({ estimate, item, onClose, onSaved }) => {
  const money = useMoney();
  const { currencySymbol } = useCurrency();
  const { showSuccess, showError } = useSnackbar();
  const [shown, setShown] = useState(false);
  useEffect(() => setShown(true), []);

  const priceList = useQuery({ ...queries.priceList(), enabled: !item }).data;
  const onEstimate = useMemo(() => estimate.lineItems ?? [], [estimate.lineItems]);
  const choices = useMemo(() => {
    const used = new Set(onEstimate.map((line) => line.sourceLineItemId));
    return (priceList ?? []).filter((line) => line.id !== undefined && !used.has(line.id));
  }, [priceList, onEstimate]);

  const start = useMemo(() => (item ? formOf(item) : null), [item]);
  const [form, setForm] = useState<ItemForm>(start ?? emptyItem(''));
  const [picked, setPicked] = useState<LineItemResponse | null>(null);
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  // Until someone types a rate, a new item takes the one this company uses most
  const [vatTyped, setVatTyped] = useState(Boolean(item));
  const filled = vatTyped ? form : { ...form, vat: usualVat([...onEstimate, ...(priceList ?? [])]) };

  const set = (change: Partial<ItemForm>) => setForm((now) => ({ ...now, ...change }));
  const problem = itemProblem(filled);
  const sum = totalOfForm(filled);
  const waited = item && stateOf(item) !== 'AVAILABLE';

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setTried(true);
    if (problem) return;
    if (start && isSame(filled, start)) return onClose();
    setSaving(true);
    const values = valuesOf(filled);
    let added = false;
    try {
      if (item) {
        await estimateService.updateLineItem(estimate.id!, item.id!, values);
      } else if (picked?.id !== undefined) {
        // From the price list: a copy goes on the estimate, then takes any changes made here
        const copy = (await estimateService.linkExistingLineItem(estimate.id!, picked.id)).data.lineItems?.reduce<EstimateLineItemResponse | null>(
          (latest, line) => (line.sourceLineItemId === picked.id && (line.id ?? 0) > (latest?.id ?? 0) ? line : latest),
          null
        );
        added = true;
        if (copy?.id && !isSame(filled, formOf(picked))) await estimateService.updateLineItem(estimate.id!, copy.id, values);
      } else {
        await estimateService.createAndLinkLineItem(estimate.id!, values);
      }
      showSuccess(item ? 'Item changed' : 'Item added');
      onSaved();
    } catch (error) {
      if (added) {
        showError('The item was added with the price from your price list. Your changes to it were not saved.');
        onSaved();
        return;
      }
      showError(extractErrorMessage(error, "The item wasn't saved. Try again."));
      setSaving(false);
    }
  };

  return (
    <SidePanel open={shown} title={item ? 'Change item' : 'Add item'} onClose={() => !saving && onClose()}>
      <S.Form onSubmit={save} noValidate>
        {waited && <S.Warning>If you change this item, it goes back to "Not sent yet" and needs approval again.</S.Warning>}
        {item ? (
          <Label>
            What is it for?
            <Field data-autofocus value={form.name} onChange={(e) => set({ name: e.target.value })} />
          </Label>
        ) : (
          <Autocomplete
            freeSolo
            openOnFocus
            options={choices}
            inputValue={form.name}
            getOptionLabel={(option) => (typeof option === 'string' ? option : option.productDescription ?? '')}
            getOptionKey={(option) => (typeof option === 'string' ? option : option.id!)}
            filterOptions={(options, { inputValue }) => {
              const words = inputValue.toLowerCase().trim();
              return options.filter((option) => `${option.productCode} ${option.productDescription}`.toLowerCase().includes(words)).slice(0, 8);
            }}
            onInputChange={(_, name, reason) => {
              if (reason === 'input') set({ name });
            }}
            onChange={(_, choice) => {
              if (!choice || typeof choice === 'string') return;
              setPicked(choice);
              setForm(formOf(choice));
              setVatTyped(true);
            }}
            renderOption={({ key, ...props }, option) => (
              <S.Suggestion {...props} key={key}>
                <span>
                  {option.productDescription}
                  <small>{option.productCode}</small>
                </span>
                {money(option.unitPrice)}
              </S.Suggestion>
            )}
            slotProps={{ paper: { sx: { borderRadius: '16px', mt: 1 } } }}
            renderInput={(params) => (
              <div ref={params.InputProps.ref}>
                <Label htmlFor={params.id}>
                  What is it for?
                  <Field {...(params.inputProps as React.InputHTMLAttributes<HTMLInputElement>)} data-autofocus placeholder="Search your price list or type a new item" />
                </Label>
              </div>
            )}
          />
        )}
        <S.Three>
          <Label>
            Price each, {currencySymbol}
            <Field inputMode="decimal" value={form.price} placeholder="0" onChange={(e) => set({ price: e.target.value })} />
          </Label>
          <Label>
            How many
            <Field inputMode="decimal" value={form.quantity} onChange={(e) => set({ quantity: e.target.value })} />
          </Label>
          <Label>
            VAT %
            <Field
              inputMode="decimal"
              value={filled.vat}
              onChange={(e) => {
                setVatTyped(true);
                set({ vat: e.target.value });
              }}
            />
          </Label>
        </S.Three>
        <Label>
          Code
          <Field value={form.code} placeholder="For example, LAB-05" onChange={(e) => set({ code: e.target.value })} />
        </Label>
        <S.Sum>
          <div>
            <span>Before VAT</span>
            {money(sum.net)}
          </div>
          <div className="total">
            <span>With VAT</span>
            <strong>{money(sum.gross)}</strong>
          </div>
        </S.Sum>
        {tried && problem ? (
          <S.Problem role="alert">{problem}</S.Problem>
        ) : (
          !item && <S.Note>{picked ? 'Changes here stay on this job. Your price list keeps its own price.' : 'A new item is also saved to your price list.'}</S.Note>
        )}
        <Row>
          <MainButton type="submit" aria-disabled={saving}>
            {saving ? 'Saving' : item ? 'Save' : 'Add item'}
          </MainButton>
          <QuietButton type="button" disabled={saving} onClick={onClose}>
            Cancel
          </QuietButton>
        </Row>
      </S.Form>
    </SidePanel>
  );
};
