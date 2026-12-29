import { describe, expect, it } from 'vitest';
import { insertName, mentionables, nameBeingTyped, namedIn, suggestFor, withNames } from './mentions';
import type { Message } from './messages';

const workers = [
  { id: 1, name: 'Robert Hill', username: 'robert_h' },
  { id: 2, name: 'Andrew Cole', username: 'andrew' },
  { id: 3, name: 'Old Worker', username: 'old', archived: true },
  { id: 4, name: 'Dot Name', username: 'dot.name' },
];
const messages = [{ actorUsername: 'owner1' }, { actorUsername: 'old' }, { actorUsername: 'andrew' }, { actorUsername: 'left' }] as Message[];
const people = mentionables({
  workers,
  members: [{ username: 'ifta', name: 'Ifta Khan', active: true }, { username: 'me', name: 'Me', active: true }, { username: 'left', active: false }],
  messages,
  onStep: [2],
  isMe: (username) => username === 'me',
});

describe('who can be named', () => {
  it('is the step first, then other workers, then the office, without yourself or anyone the server skips', () => {
    expect(people.map(({ username, where }) => [username, where])).toEqual([
      ['andrew', 'On this step'],
      ['robert_h', 'Not on this step'],
      ['ifta', 'Office'],
      ['owner1', 'Office'],
    ]);
  });

  it('is found by first name, last name or username', () => {
    const names = (word: string) => suggestFor(people, word).map(({ username }) => username);
    expect(names('')).toHaveLength(4);
    expect(names('HI')).toEqual(['robert_h']);
    expect(names('kh')).toEqual(['ifta']);
    expect(names('obert')).toEqual([]);
  });
});

describe('typing a name', () => {
  it('sees the @ the cursor is in', () => {
    expect(nameBeingTyped('Hi @an', 6)).toEqual({ start: 3, word: 'an' });
    expect(nameBeingTyped('@', 1)).toEqual({ start: 0, word: '' });
    expect(nameBeingTyped('Hi @an there', 6)).toEqual({ start: 3, word: 'an' });
    expect(nameBeingTyped('Hi @an ', 7)).toBeNull();
    expect(nameBeingTyped('mail@site', 9)).toBeNull();
  });

  it('puts the name in place, wherever the cursor is', () => {
    expect(insertName('Hi @an', 3, 6, 'andrew')).toEqual({ text: 'Hi @andrew ', caret: 11 });
    expect(insertName('Hi @an can you look?', 3, 5, 'andrew')).toEqual({ text: 'Hi @andrew can you look?', caret: 11 });
  });
});

describe('reading a message', () => {
  it('shows the name in place of the username, and leaves everything else alone', () => {
    expect(withNames('@andrew, ask @nobody or @IFTA', people).map((part) => (typeof part === 'string' ? part : `[${part.name}]`))).toEqual(['[Andrew Cole]', ', ask @nobody or ', '[Ifta Khan]']);
    expect(withNames('mail andrew@site.com', people)).toEqual(['mail andrew@site.com']);
    expect(namedIn('@andrew and @andrew', people)).toHaveLength(1);
  });
});
