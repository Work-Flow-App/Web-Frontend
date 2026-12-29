import { describe, expect, it } from 'vitest';
import { fewAtATime } from './fewAtATime';

describe('fewAtATime', () => {
  it('keeps the order and never runs more than allowed at once', async () => {
    let running = 0;
    let most = 0;
    const results = await fewAtATime(
      Array.from({ length: 25 }, (_, i) => i),
      async (n) => {
        running++;
        most = Math.max(most, running);
        await new Promise((done) => setTimeout(done, (25 - n) % 4));
        running--;
        return n * 2;
      },
      5
    );
    expect(results).toEqual(Array.from({ length: 25 }, (_, i) => i * 2));
    expect(most).toBe(5);
  });

  it('gives an empty list for nothing', async () => {
    expect(await fewAtATime([], async () => 1)).toEqual([]);
  });
});
