import { describe, expect, it } from 'vitest';
import { firstName, plural } from './words';

describe('words', () => {
  it('keeps the first name', () => expect([firstName('  Robert Hill '), firstName(undefined, 'Someone'), firstName('')]).toEqual(['Robert', 'Someone', '']));
  it('says one or many', () => expect([plural(1, 'job'), plural(0, 'job'), plural(2, 'person', 'people')]).toEqual(['1 job', '0 jobs', '2 people']));
});
