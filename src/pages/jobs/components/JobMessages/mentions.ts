/** Naming people with @ in a message. No React in here, so it can be tested on its own. */
import type { MemberResponse } from '../../../../services/api/companyMember';
import type { WorkerResponse } from '../../../../services/api';
import { personOf } from '../JobOverview/people';
import type { Message } from './messages';

export interface Mentionable {
  username: string;
  name: string;
  worker?: WorkerResponse;
  /** Picks their colour */
  faceId: number;
  onStep: boolean;
  /** "On this step", "Not on this step" or "Office" */
  where: string;
}

/** The server only sees names made of these (MentionUtils.java), so nobody else is offered */
const READABLE = /^[a-zA-Z0-9_]+$/;
const FOUND = /(^|\s)@([a-zA-Z0-9_]+)/g;

interface Sources {
  workers: WorkerResponse[];
  members: MemberResponse[];
  /** The owner isn't always a member, but may have written something */
  messages: Message[];
  onStep: number[];
  isMe: (username?: string) => boolean;
}

/** Everyone the server tells when they are named: workers and office, not yourself. People on the step first. */
export const mentionables = ({ workers, members, messages, onStep, isMe }: Sources): Mentionable[] => {
  const people = new Map<string, Mentionable>();
  const add = (person: Mentionable) => {
    const key = person.username.toLowerCase();
    if (READABLE.test(person.username) && !people.has(key) && !isMe(person.username)) people.set(key, person);
  };
  const office = { onStep: false, where: 'Office' };
  workers.forEach((worker) => {
    if (!worker.username || worker.archived) return;
    const on = onStep.includes(worker.id!);
    add({ username: worker.username, name: worker.name || worker.username, worker, faceId: worker.id!, onStep: on, where: on ? 'On this step' : 'Not on this step' });
  });
  const gone = new Set(workers.flatMap((worker) => (worker.archived && worker.username ? [worker.username.toLowerCase()] : [])));
  members.forEach(({ username, name, active }) => {
    if (username && active !== false) add({ ...personOf([], username), username, name: name || username, ...office });
  });
  const left = new Set(members.flatMap(({ username, active }) => (username && active === false ? [username.toLowerCase()] : [])));
  messages.forEach(({ actorUsername: username }) => {
    if (username && !gone.has(username.toLowerCase()) && !left.has(username.toLowerCase())) add({ ...personOf([], username), username, ...office });
  });
  return [...people.values()].sort((a, b) => Number(b.onStep) - Number(a.onStep) || Number(Boolean(b.worker)) - Number(Boolean(a.worker)) || a.name.localeCompare(b.name));
};

/** The @name the cursor is in, or null */
export const nameBeingTyped = (text: string, caret: number): { start: number; word: string } | null => {
  const match = /(?:^|\s)@([a-zA-Z0-9_]*)$/.exec(text.slice(0, caret));
  return match && { start: caret - match[1].length - 1, word: match[1] };
};

export const suggestFor = (people: Mentionable[], word: string): Mentionable[] => {
  const wanted = word.toLowerCase();
  return people.filter(({ username, name }) => username.toLowerCase().startsWith(wanted) || name.toLowerCase().split(/\s+/).some((part) => part.startsWith(wanted)));
};

/** Puts a username where the @ is, with a space after it */
export const insertName = (text: string, start: number, caret: number, username: string): { text: string; caret: number } => {
  const before = `${text.slice(0, start)}@${username} `;
  return { text: before + text.slice(caret).replace(/^[a-zA-Z0-9_]*\s?/, ''), caret: before.length };
};

export const namedIn = (text: string, people: Mentionable[]): Mentionable[] => {
  const names = new Set([...text.matchAll(FOUND)].map((match) => match[2].toLowerCase()));
  return people.filter(({ username }) => names.has(username.toLowerCase()));
};

/** The message in pieces: plain words, and the people named in it */
export const withNames = (text: string, people: Mentionable[]): (string | Mentionable)[] => {
  const byName = new Map(people.map((person) => [person.username.toLowerCase(), person]));
  const parts: (string | Mentionable)[] = [];
  let done = 0;
  for (const match of text.matchAll(FOUND)) {
    const person = byName.get(match[2].toLowerCase());
    if (!person) continue;
    const at = match.index + match[1].length;
    parts.push(text.slice(done, at), person);
    done = at + match[2].length + 1;
  }
  parts.push(text.slice(done));
  return parts.filter((part) => part !== '');
};
