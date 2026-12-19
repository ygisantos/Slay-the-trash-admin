import { describe, expect, it } from 'vitest';

import {
  generateAdminPassword,
  hashAdminPassword,
  validateAdminPassword,
  verifyAdminPassword,
} from './password';

describe('admin password security', () => {
  it('hashes and verifies a password without storing the plaintext', () => {
    const password = 'Correct-Horse-42';
    const credentials = hashAdminPassword(password);

    expect(credentials.passwordHash).not.toBe(password);
    expect(credentials.passwordSalt).toBeTruthy();
    expect(
      verifyAdminPassword(
        password,
        credentials.passwordHash,
        credentials.passwordSalt,
      ),
    ).toBe(true);
    expect(
      verifyAdminPassword(
        'wrong-password',
        credentials.passwordHash,
        credentials.passwordSalt,
      ),
    ).toBe(false);
  });

  it('uses a fresh salt for each password hash', () => {
    const password = 'Another-Strong-Password-7';
    const first = hashAdminPassword(password);
    const second = hashAdminPassword(password);

    expect(first.passwordSalt).not.toBe(second.passwordSalt);
    expect(first.passwordHash).not.toBe(second.passwordHash);
  });

  it('enforces the admin password length policy', () => {
    expect(() => validateAdminPassword('too-short')).toThrow(
      /at least 12/,
    );
    expect(() => validateAdminPassword('x'.repeat(129))).toThrow(/no more than/);
    expect(() => validateAdminPassword('x'.repeat(12))).not.toThrow();
  });

  it('generates strong non-ambiguous passwords', () => {
    const password = generateAdminPassword(20);

    expect(password).toHaveLength(20);
    expect(password).toMatch(/[a-z]/);
    expect(password).toMatch(/[A-Z]/);
    expect(password).toMatch(/[0-9]/);
    expect(password).not.toMatch(/[0OIl]/);
  });

  it('does not accept a malformed stored salt or hash', () => {
    expect(verifyAdminPassword('password', 'not-valid', 'salt')).toBe(false);
    expect(verifyAdminPassword('password', '', '')).toBe(false);
  });
});
