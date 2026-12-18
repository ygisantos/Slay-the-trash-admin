import { describe, expect, it } from 'vitest';

import { generateRandomPassword } from './password';

describe('generateRandomPassword', () => {
  it('creates a long password containing all required character classes', () => {
    const password = generateRandomPassword();

    expect(password).toHaveLength(14);
    expect(password).toMatch(/[a-z]/);
    expect(password).toMatch(/[A-Z]/);
    expect(password).toMatch(/[0-9]/);
  });

  it('does not use visually ambiguous characters', () => {
    const passwords = Array.from({ length: 40 }, () =>
      generateRandomPassword(),
    ).join('');

    expect(passwords).not.toMatch(/[0OIl]/);
  });

  it('rejects passwords shorter than the game minimum', () => {
    expect(() => generateRandomPassword(7)).toThrow(/at least 8/);
    expect(() => generateRandomPassword(12.5)).toThrow(/integer/);
  });
});
