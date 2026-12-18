const LOWERCASE = 'abcdefghijkmnopqrstuvwxyz';
const UPPERCASE = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const DIGITS = '23456789';
const ALPHABET = `${LOWERCASE}${UPPERCASE}${DIGITS}`;

function randomIndex(max: number): number {
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  const buffer = new Uint32Array(1);
  let value = 0;

  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);

  return value % max;
}

function shuffled(value: string[]): string[] {
  const result = [...value];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndex(index + 1);
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }

  return result;
}

export function generateRandomPassword(length = 14): string {
  if (!Number.isInteger(length) || length < 8) {
    throw new Error('Password length must be an integer of at least 8.');
  }

  const required = [
    LOWERCASE[randomIndex(LOWERCASE.length)],
    UPPERCASE[randomIndex(UPPERCASE.length)],
    DIGITS[randomIndex(DIGITS.length)],
  ];
  const remaining = Array.from(
    { length: length - required.length },
    () => ALPHABET[randomIndex(ALPHABET.length)],
  );

  return shuffled([...required, ...remaining]).join('');
}
