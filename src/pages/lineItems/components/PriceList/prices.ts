/** The rules behind the price list. No React in here, so every rule can be tested on its own. */
import type { LineItemResponse } from '../../../../services/api';
import { emptyItem, formOf, itemProblem, toNumber, valuesOf, type ItemForm } from '../../../jobs/components/JobEstimate/estimate';

export interface PriceForm extends ItemForm {
  /** The customer sees this too: it is printed under the item on the PDF */
  note: string;
}

export type Order = 'new' | 'name' | 'price';
export const ORDERS: { key: Order; name: string }[] = [
  { key: 'new', name: 'Newest' },
  { key: 'name', name: 'A to Z' },
  { key: 'price', name: 'Highest price' },
];

/** The database keeps no more than this */
export const LONGEST = { name: 255, code: 50, note: 500 };
const MOST = 99_999_999;

export const emptyPrice = (vat: string): PriceForm => ({ ...emptyItem(vat), note: '' });
export const priceForm = (item: LineItemResponse): PriceForm => ({ ...formOf(item), note: item.additionalDetails ?? '' });

const CODE_START = 3;
/** A code from the name, "Boiler service" → "BOI-01", with the first number that is still free. */
export const codeFor = (name: string, taken: (string | undefined)[]): string => {
  const letters = name.normalize('NFD').replace(/[^a-z0-9]/gi, '').slice(0, CODE_START).toUpperCase() || 'ITEM';
  const used = new Set(taken.map((code) => code?.trim().toUpperCase()));
  let number = 1;
  while (used.has(`${letters}-${String(number).padStart(2, '0')}`)) number += 1;
  return `${letters}-${String(number).padStart(2, '0')}`;
};

/** What is sent. Nobody has to think of a code: one is made when it's left empty. */
export const requestOf = (form: PriceForm, taken: (string | undefined)[]) => {
  const values = valuesOf(form);
  return { ...values, productCode: values.productCode || codeFor(values.productDescription, taken), additionalDetails: form.note.trim() };
};

/** What still has to be put right, or nothing */
export const priceProblem = (form: PriceForm): string => {
  const problem = itemProblem({ ...form, code: form.code || 'auto' });
  if (problem) return problem;
  if ((toNumber(form.price) ?? 0) * (toNumber(form.quantity) ?? 0) > MOST) return 'That price is too high to save.';
  return '';
};

export const isChanged = (now: PriceForm, start: PriceForm) => (Object.keys(start) as (keyof PriceForm)[]).some((key) => now[key].trim() !== start[key].trim());

/** VAT rates to choose from: the ones this company uses, most used first, and always 0. */
export const vatChoices = (items: LineItemResponse[], currency: string): string[] => {
  const counts = new Map<number, number>();
  items.forEach(({ vatRate }) => vatRate != null && counts.set(vatRate, (counts.get(vatRate) ?? 0) + 1));
  const used = [...counts].sort((a, b) => b[1] - a[1]).map(([rate]) => String(rate));
  // Rates are different in each country, so only the ones we are sure of are offered to a new company
  const start = used.length ? used : currency === 'GBP' ? ['20', '5'] : [];
  return [...new Set([...start.slice(0, 3), '0'])];
};

/** Items with every typed word in their name, code or note */
export const findPrices = (items: LineItemResponse[], typed: string): LineItemResponse[] => {
  const words = typed.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return items;
  return items.filter((item) => {
    const all = `${item.productDescription} ${item.productCode} ${item.additionalDetails ?? ''}`.toLowerCase();
    return words.every((word) => all.includes(word));
  });
};

export const inOrder = (items: LineItemResponse[], order: Order): LineItemResponse[] =>
  [...items].sort((a, b) => {
    if (order === 'price') return (b.unitPrice ?? 0) - (a.unitPrice ?? 0);
    if (order === 'name') return (a.productDescription ?? '').localeCompare(b.productDescription ?? '', undefined, { numeric: true });
    return (b.id ?? 0) - (a.id ?? 0);
  });
