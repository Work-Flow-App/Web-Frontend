import { describe, expect, it } from 'vitest';
import { buildEntries, isFormatted, isPhoto, mergeMessages, timeLabel, type Message } from './messages';

const at = (time: string) => `2026-12-22T${time}:00`;
const say = (id: number, stepId: number, actorId: number, time: string, extra: Partial<Message> = {}): Message => ({
  id, stepId, actorId, itemType: 'COMMENT', content: 'Hi', createdAt: at(time), ...extra,
});
const photo = (id: number, stepId: number, actorId: number, time: string, description?: string) =>
  say(id, stepId, actorId, time, { itemType: 'ATTACHMENT', content: 'a.jpg', fileUrl: 'https://x.test/a.jpg?s=1', description });

describe('mergeMessages', () => {
  it('puts every step in one conversation, oldest first', () => {
    const merged = mergeMessages([{ id: 1 }, { id: 2 }], [[say(1, 0, 1, '10:00')], [say(2, 0, 1, '09:00')]]);
    expect(merged.map((m) => [m.id, m.stepId])).toEqual([[2, 2], [1, 1]]);
  });
  it('copes with a step that did not load', () => expect(mergeMessages([{ id: 1 }], [undefined])).toEqual([]));
});

describe('buildEntries', () => {
  it('draws a line where the step changes', () => {
    const kinds = buildEntries([say(1, 1, 1, '08:00'), say(2, 1, 1, '09:00'), say(3, 2, 1, '10:00')]).map((e) => e.kind);
    expect(kinds).toEqual(['step', 'message', 'message', 'step', 'message']);
  });
  it('shows before and after side by side, before first', () => {
    const [, set] = buildEntries([photo(1, 1, 1, '08:10', 'After photo'), photo(2, 1, 1, '08:20', 'Before photo')]);
    expect(set.kind === 'photos' && set.photos.map((p) => p.id)).toEqual([2, 1]);
  });
  it('keeps photos from different people or steps apart', () => {
    expect(buildEntries([photo(1, 1, 1, '08:10'), photo(2, 1, 2, '08:11'), photo(3, 2, 2, '08:12')]).filter((e) => e.kind === 'photos')).toHaveLength(3);
  });
  it("doesn't repeat the name straight away", () => {
    const follows = buildEntries([say(1, 1, 1, '08:00'), say(2, 1, 1, '08:02'), say(3, 1, 2, '08:03'), say(4, 1, 2, '09:00')]).flatMap((e) => (e.kind === 'message' ? [e.follows] : []));
    expect(follows).toEqual([false, true, false, false]);
  });
});

it('isPhoto needs an image', () => {
  expect(isPhoto(photo(1, 1, 1, '08:00'))).toBe(true);
  expect(isPhoto({ ...photo(1, 1, 1, '08:00'), content: 'report.pdf', fileUrl: 'https://x.test/r.pdf' })).toBe(false);
});

it('timeLabel is as short as it can be', () => {
  const now = new Date('2026-12-22T18:00:00').getTime();
  expect(timeLabel('2026-12-22T08:02:00', now)).toBe('Today 08:02');
  expect(timeLabel('2026-12-21T23:59:00', now)).toBe('Yesterday 23:59');
  expect(timeLabel('2026-12-18T09:10:00', now)).toBe('Fri 09:10');
  expect(timeLabel('2026-12-01T09:10:00', now)).toBe('1 Dec 09:10');
  expect(timeLabel('2025-12-01T09:10:00', now)).toBe('1 Dec 2025 09:10');
});

it('isFormatted spots editor text, not a stray <', () => {
  expect(isFormatted('<p>Hi</p>')).toBe(true);
  expect(isFormatted('height < 2m and > 1m')).toBe(false);
});
