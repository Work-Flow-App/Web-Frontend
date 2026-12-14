import { describe, it, expect } from 'vitest';
import { InputValidationRules } from './inputSchema';

const PASSWORD_RULE = /Use at least 8 characters, with an uppercase letter/;
const USERNAME_RULE = /Use 3–20 letters, numbers, dots, underscores or hyphens/;

describe('InputValidationRules.PasswordRequired', () => {
  const rule = InputValidationRules.PasswordRequired;

  it.each(['Test@123', 'Abcdef1~', 'Long Pass phrase 9!', 'Zz9#zzzz'])('accepts %s', async (value) => {
    await expect(rule.validate(value)).resolves.toBe(value);
  });

  it.each([
    ['too short', 'Ab@1234'],
    ['no uppercase letter', 'test@1234'],
    ['no lowercase letter', 'TEST@1234'],
    ['no number', 'Test@abcd'],
    ['no symbol', 'Test12345'],
    ['only a space as the symbol', 'Test 1234'],
    ['letters only', 'abcdefgh'],
  ])('rejects a password with %s', async (_reason, value) => {
    await expect(rule.validate(value)).rejects.toThrow(PASSWORD_RULE);
  });

  it('asks for a password when it is empty, with no second message', async () => {
    await expect(rule.validate('', { abortEarly: false })).rejects.toMatchObject({
      errors: ['Password is required.'],
    });
  });
});

describe('InputValidationRules.PasswordRequiredWithMessage', () => {
  const rule = InputValidationRules.PasswordRequiredWithMessage('Make a password.');

  it('uses the given message when the password is empty', async () => {
    await expect(rule.validate('')).rejects.toThrow('Make a password.');
  });

  it('applies the password rule', async () => {
    await expect(rule.validate('abcdefgh')).rejects.toThrow(PASSWORD_RULE);
    await expect(rule.validate('Test@123')).resolves.toBe('Test@123');
  });
});

describe('InputValidationRules.NewUsernameRequired', () => {
  const rule = InputValidationRules.NewUsernameRequired;

  it.each(['sam', 'sam_taylor', 'sam.taylor-2', 'A1234567890123456789'])('accepts %s', async (value) => {
    await expect(rule.validate(value)).resolves.toBe(value);
  });

  it.each([
    ['a space', 'sam taylor'],
    ['a leading space', ' samtaylor'],
    ['an @', 'sam@taylor'],
    ['fewer than 3 characters', 'sa'],
    ['more than 20 characters', 'a'.repeat(21)],
  ])('rejects a username with %s', async (_reason, value) => {
    await expect(rule.validate(value)).rejects.toThrow(USERNAME_RULE);
  });

  it('asks for a username when it is empty', async () => {
    await expect(rule.validate('', { abortEarly: false })).rejects.toMatchObject({
      errors: ['Username is required.'],
    });
  });
});

describe('InputValidationRules.NewUsernameNotRequired', () => {
  const rule = InputValidationRules.NewUsernameNotRequired;

  it.each(['', '   ', undefined])('accepts a blank username (%s)', async (value) => {
    await expect(rule.isValid(value)).resolves.toBe(true);
  });

  it('accepts a valid username with surrounding spaces, which are trimmed before saving', async () => {
    await expect(rule.isValid('  sam_taylor  ')).resolves.toBe(true);
  });

  it('rejects a username with a space inside', async () => {
    await expect(rule.validate('sam taylor')).rejects.toThrow(USERNAME_RULE);
  });
});

describe('InputValidationRules.VerificationCodeRequired', () => {
  const rule = InputValidationRules.VerificationCodeRequired;

  it('accepts a 6-digit code', async () => {
    await expect(rule.validate('012345')).resolves.toBe('012345');
  });

  it.each(['12345', '1234567', '12a456'])('rejects %s', async (value) => {
    await expect(rule.validate(value)).rejects.toThrow('Code must be 6 digits');
  });

  it('asks for the code when it is empty', async () => {
    await expect(rule.validate('')).rejects.toThrow('Verification code is required');
  });
});
