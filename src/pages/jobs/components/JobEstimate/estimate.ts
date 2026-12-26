/** The sums and rules behind the estimate page. No React in here, so it can be tested on its own. */
import type { EstimateLineItemResponse, LineItemResponse } from '../../../../services/api';

export type ItemState = 'APPROVED' | 'AVAILABLE' | 'WAITING_APPROVAL' | 'INVOICED';

export const stateOf = (item: EstimateLineItemResponse): ItemState => (item.status as ItemState) ?? 'AVAILABLE';

/** Top to bottom: what can be billed now, what to send, what the customer still has to answer, what's done */
export const GROUPS: { state: ItemState; title: string; color: string }[] = [
  { state: 'APPROVED', title: 'Ready to invoice', color: '#A3E635' },
  { state: 'AVAILABLE', title: 'Not sent yet', color: '#8D949C' },
  { state: 'WAITING_APPROVAL', title: 'Waiting for approval', color: '#E9B44C' },
  { state: 'INVOICED', title: 'Invoiced', color: '#FFFFFF' },
];

export interface Totals {
  net: number;
  vat: number;
  gross: number;
}

const pennies = (value: number) => Math.round(value * 100) / 100;

export const totalsOf = (items: EstimateLineItemResponse[]): Totals => {
  const sum = (key: 'netAmount' | 'vatAmount' | 'totalAmount') => pennies(items.reduce((all, item) => all + (item[key] ?? 0), 0));
  return { net: sum('netAmount'), vat: sum('vatAmount'), gross: sum('totalAmount') };
};

/** Reads what someone typed: "1,250.50", "£40", "1,5". Null when it isn't a number. */
export const toNumber = (typed: string): number | null => {
  const bare = typed.replace(/[^\d.,-]/g, '');
  if (!/\d/.test(bare)) return null;
  // Commas between thousands go; a lone comma is a decimal point in much of Europe
  const plain = /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(bare) ? bare.replace(/,/g, '') : bare.replace(',', '.');
  const value = Number(plain);
  return Number.isFinite(value) ? value : null;
};

export interface ItemForm {
  name: string;
  code: string;
  price: string;
  quantity: string;
  vat: string;
}

export const emptyItem = (vat: string): ItemForm => ({ name: '', code: '', price: '', quantity: '1', vat });

export const formOf = (item: EstimateLineItemResponse | LineItemResponse): ItemForm => ({
  name: item.productDescription ?? '',
  code: item.productCode ?? '',
  price: String(item.unitPrice ?? ''),
  quantity: String(item.quantity ?? 1),
  vat: String(item.vatRate ?? 0),
});

export const valuesOf = (form: ItemForm) => ({
  productDescription: form.name.trim(),
  productCode: form.code.trim(),
  unitPrice: toNumber(form.price) ?? 0,
  quantity: toNumber(form.quantity) ?? 0,
  vatRate: toNumber(form.vat) ?? 0,
});

/** Worked out like the server does: to the penny, VAT on the rounded price */
export const totalOfForm = (form: ItemForm): Totals => {
  const { unitPrice, quantity, vatRate } = valuesOf(form);
  const net = pennies(unitPrice * quantity);
  const vat = pennies((net * vatRate) / 100);
  return { net, vat, gross: pennies(net + vat) };
};

export const itemProblem = (form: ItemForm): string => {
  if (!form.name.trim()) return 'Say what the item is for.';
  const price = toNumber(form.price);
  if (price === null) return 'Fill in the price.';
  if (price < 0) return "The price can't be below zero.";
  if ((toNumber(form.quantity) ?? 0) <= 0) return 'How many must be more than zero.';
  const vat = toNumber(form.vat);
  if (vat === null || vat < 0 || vat > 100) return 'VAT must be between 0 and 100.';
  if (!form.code.trim()) return 'Add a short code. It shows on the PDF.';
  return '';
};

export const isSame = (a: ItemForm, b: ItemForm) => JSON.stringify(valuesOf(a)) === JSON.stringify(valuesOf(b));

/** The VAT rate used most, so a new item starts with it */
export const usualVat = (items: { vatRate?: number }[]): string => {
  const counts = new Map<number, number>();
  items.forEach(({ vatRate }) => vatRate !== undefined && vatRate !== null && counts.set(vatRate, (counts.get(vatRate) ?? 0) + 1));
  return String([...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0);
};

/** "YYYY-MM-DD" that many days from today */
export const dayFromNow = (days: number, now = new Date()): string => {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

/** "18 Jan 2027", from a day or a full date and time */
export const dateText = (value?: string): string => {
  if (!value) return '';
  // A bare day is read as midnight in London otherwise, which is the day before in America
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(date.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) });
};
