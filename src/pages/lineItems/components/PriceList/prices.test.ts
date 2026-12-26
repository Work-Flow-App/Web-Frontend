import { describe, expect, it } from 'vitest';
import type { LineItemResponse } from '../../../../services/api';
import { codeFor, emptyPrice, findPrices, inOrder, isChanged, priceForm, priceProblem, requestOf, vatChoices } from './prices';

const boiler: LineItemResponse = { id: 1, productCode: 'BOI-01', productDescription: 'Boiler service', additionalDetails: 'Once a year', unitPrice: 85, quantity: 1, vatRate: 20 };
const valve: LineItemResponse = { id: 2, productCode: 'V1', productDescription: 'New valve', unitPrice: 12.5, quantity: 2, vatRate: 20 };
const labour: LineItemResponse = { id: 3, productCode: 'LAB', productDescription: 'An hour of work', unitPrice: 45, quantity: 1, vatRate: 0 };

describe('codeFor', () => {
  it('makes a code from the name and takes the next free number', () => {
    expect(codeFor('Boiler service', [])).toBe('BOI-01');
    expect(codeFor('Boiler repair', ['boi-01', 'BOI-02 '])).toBe('BOI-03');
  });
  it('works for accents and for names in another alphabet', () => {
    expect(codeFor('Électricité', [])).toBe('ELE-01');
    expect(codeFor('সেবা', ['ITEM-01'])).toBe('ITEM-02');
  });
});

describe('requestOf', () => {
  it('fills in the code only when it is empty', () => {
    const form = { ...emptyPrice('20'), name: ' Boiler service ', price: '1,250.50' };
    expect(requestOf(form, ['BOI-01'])).toEqual({ productDescription: 'Boiler service', productCode: 'BOI-02', unitPrice: 1250.5, quantity: 1, vatRate: 20, additionalDetails: '' });
    expect(requestOf({ ...form, code: 'MINE' }, []).productCode).toBe('MINE');
  });
  it('sends an emptied note, so it is taken away', () => {
    expect(requestOf({ ...priceForm(boiler), note: ' ' }, []).additionalDetails).toBe('');
  });
});

describe('priceProblem', () => {
  it('asks for a name and a price, but never for a code', () => {
    expect(priceProblem(emptyPrice('20'))).toMatch(/what the item is for/);
    expect(priceProblem({ ...emptyPrice('20'), name: 'Valve' })).toMatch(/price/);
    expect(priceProblem({ ...emptyPrice('20'), name: 'Valve', price: '0' })).toBe('');
  });
  it('stops a price the database cannot keep', () => {
    expect(priceProblem({ ...emptyPrice('0'), name: 'Valve', price: '99999999', quantity: '2' })).toMatch(/too high/);
  });
});

it('sees a change, but not extra spaces', () => {
  const start = priceForm(boiler);
  expect(isChanged({ ...start, name: 'Boiler service ' }, start)).toBe(false);
  expect(isChanged({ ...start, price: '90' }, start)).toBe(true);
});

it('offers the VAT rates in use first, and always 0', () => {
  expect(vatChoices([labour, boiler, valve], 'GBP')).toEqual(['20', '0']);
  expect(vatChoices([], 'GBP')).toEqual(['20', '5', '0']);
  expect(vatChoices([], 'USD')).toEqual(['0']);
});

it('finds every typed word in the name, code or note', () => {
  expect(findPrices([boiler, valve, labour], 'year boiler')).toEqual([boiler]);
  expect(findPrices([boiler, valve, labour], ' v1 ')).toEqual([valve]);
});

it('puts them in order', () => {
  const ids = (order: 'new' | 'name' | 'price') => inOrder([boiler, valve, labour], order).map((item) => item.id);
  expect(ids('new')).toEqual([3, 2, 1]);
  expect(ids('name')).toEqual([3, 1, 2]);
  expect(ids('price')).toEqual([1, 3, 2]);
});
