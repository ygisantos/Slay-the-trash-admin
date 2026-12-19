import { randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto';

const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_LENGTH = 128;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

const LOWERCASE = 'abcdefghijkmnopqrstuvwxyz';
const UPPERCASE = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS = '23456789';
const ALPHABET = `${LOWERCASE}${UPPERCASE}${DIGITS}`;

export function validateAdminPassword(password: string): void {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    );
  }

  if (password.length > MAX_PASSWORD_LENGTH) {
    throw new Error(
      `Password must be no more than ${MAX_PASSWORD_LENGTH} characters.`,
    );
  }
}

export function hashAdminPassword(password: string): {
  passwordHash: string;
  passwordSalt: string;
} {
  validateAdminPassword(password);
  const salt = randomBytes(SALT_LENGTH);
  const hash = scryptSync(password, salt, KEY_LENGTH);

  return {
    passwordHash: hash.toString('base64url'),
    passwordSalt: salt.toString('base64url'),
  };
}

export function verifyAdminPassword(
  password: string,
  passwordHash: string,
  passwordSalt: string,
): boolean {
  try {
    const salt = Buffer.from(passwordSalt, 'base64url');
    const expected = Buffer.from(passwordHash, 'base64url');
    const actual = scryptSync(password, salt, expected.length);

    return (
      expected.length > 0 &&
      expected.length === actual.length &&
      timingSafeEqual(expected, actual)
    );
  } catch {
    return false;
  }
}

export function generateAdminPassword(length = 20): string {
  if (!Number.isInteger(length) || length < MIN_PASSWORD_LENGTH) {
    throw new Error(
      `Generated passwords must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    );
  }

  const required = [
    LOWERCASE[randomInt(LOWERCASE.length)],
    UPPERCASE[randomInt(UPPERCASE.length)],
    DIGITS[randomInt(DIGITS.length)],
  ];
  const remaining = Array.from(
    { length: length - required.length },
    () => ALPHABET[randomInt(ALPHABET.length)],
  );
  const characters = [...required, ...remaining];

  for (let index = characters.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(index + 1);
    [characters[index], characters[swapIndex]] = [
      characters[swapIndex],
      characters[index],
    ];
  }

  return characters.join('');
}
