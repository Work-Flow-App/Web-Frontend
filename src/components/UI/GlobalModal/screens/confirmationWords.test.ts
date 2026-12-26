import { describe, expect, it } from 'vitest';
import { wordsOf } from './confirmationWords';

describe('confirmation words', () => {
  it('asks the question in big letters', () => {
    expect(wordsOf('Delete Customer', 'Are you sure you want to delete Dana?', 'No way back.')).toEqual({ title: 'Delete Dana?', text: 'No way back.' });
    expect(wordsOf('Remove Logo', 'Remove the company logo?')).toEqual({ title: 'Remove the company logo?', text: undefined });
  });

  it('keeps the title when the message is not a question', () => {
    expect(wordsOf('No templates', 'You need one first.', 'Make one now?')).toEqual({ title: 'No templates', text: 'You need one first. Make one now?' });
  });
});
