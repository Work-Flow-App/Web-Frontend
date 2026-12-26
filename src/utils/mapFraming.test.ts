import { describe, expect, it } from 'vitest';
import { splitFarAwayPins } from './mapFraming';

const southport = { lat: 53.645, lng: -3.005 };
const boston = { lat: 42.36, lng: -71.06 };

describe('splitFarAwayPins', () => {
  it('sets a job on another continent apart from the local ones', () => {
    const local = [southport, { lat: 53.66, lng: -2.99 }];
    const { near, far } = splitFarAwayPins([...local, boston]);
    expect(near).toHaveLength(2);
    expect(far).toEqual([boston]);
  });

  it('keeps everything together when all jobs are in the same region', () => {
    const pins = [southport, { lat: 53.4, lng: -2.99 }, { lat: 53.8, lng: -1.55 }];
    expect(splitFarAwayPins(pins).far).toEqual([]);
  });

  it('does not guess with fewer than three pins', () => {
    expect(splitFarAwayPins([southport, boston]).far).toEqual([]);
    expect(splitFarAwayPins([]).near).toEqual([]);
  });
});
