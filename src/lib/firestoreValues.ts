export type DataRecord = Record<string, unknown>;

export function isRecord(value: unknown): value is DataRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getValue(data: unknown, key: string): unknown {
  return isRecord(data) ? data[key] : undefined;
}

export function readString(data: unknown, key: string, fallback = ''): string {
  const value = getValue(data, key);

  if (value === null || value === undefined) {
    return fallback;
  }

  return typeof value === 'string' ? value : String(value);
}

export function readNullableString(data: unknown, key: string): string | null {
  const value = readString(data, key).trim();
  return value || null;
}

export function readNumber(data: unknown, key: string, fallback = 0): number {
  const value = getValue(data, key);

  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'bigint') {
    return Number(value);
  }

  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  return fallback;
}

export function readOptionalNumber(data: unknown, key: string): number | null {
  const value = getValue(data, key);

  if (value === null || value === undefined) {
    return null;
  }

  return readNumber(data, key, 0);
}

export function readBoolean(data: unknown, key: string, fallback = false): boolean {
  const value = getValue(data, key);

  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();

    if (normalized === 'true') {
      return true;
    }

    if (normalized === 'false') {
      return false;
    }
  }

  return fallback;
}

export function readDate(data: unknown, key: string): Date | null {
  return parseDateValue(getValue(data, key));
}

export function parseDateValue(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (
    isRecord(value) &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    try {
      const date = (value.toDate as () => Date)();
      return date instanceof Date && !Number.isNaN(date.getTime()) ? date : null;
    } catch {
      return null;
    }
  }

  if (typeof value === 'string' && value.trim() !== '') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  return null;
}

export function readArray(data: unknown, key: string): unknown[] {
  const value = getValue(data, key);
  return Array.isArray(value) ? value : [];
}

export function readStringArray(data: unknown, key: string): string[] {
  return readArray(data, key).filter(
    (item): item is string => typeof item === 'string' && item.trim() !== '',
  );
}

export function readMap(data: unknown, key: string): DataRecord {
  const value = getValue(data, key);
  return isRecord(value) ? value : {};
}
