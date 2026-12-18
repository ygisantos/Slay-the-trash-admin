import type { DataRecord } from './firestoreValues';

export interface RestValue {
  nullValue?: null | string;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
  stringValue?: string;
  timestampValue?: string;
  referenceValue?: string;
  bytesValue?: string;
  geoPointValue?: { latitude?: number; longitude?: number };
  arrayValue?: { values?: RestValue[] };
  mapValue?: { fields?: Record<string, RestValue> };
}

export interface RestDocument {
  name: string;
  fields?: Record<string, RestValue>;
  createTime?: string;
  updateTime?: string;
}

export function parseRestFields(
  fields: Record<string, RestValue> = {},
): DataRecord {
  const result: DataRecord = {};

  for (const [key, value] of Object.entries(fields)) {
    result[key] = parseRestValue(value);
  }

  return result;
}

export function parseRestValue(value: RestValue | undefined): unknown {
  if (!value) {
    return null;
  }

  if ('nullValue' in value) {
    return null;
  }

  if ('booleanValue' in value) {
    return value.booleanValue ?? false;
  }

  if ('integerValue' in value) {
    return Number(value.integerValue ?? 0);
  }

  if ('doubleValue' in value) {
    return value.doubleValue ?? 0;
  }

  if ('stringValue' in value) {
    return value.stringValue ?? '';
  }

  if ('timestampValue' in value) {
    return value.timestampValue ? new Date(value.timestampValue) : null;
  }

  if ('referenceValue' in value) {
    return value.referenceValue ?? '';
  }

  if ('bytesValue' in value) {
    return value.bytesValue ?? '';
  }

  if ('geoPointValue' in value) {
    return value.geoPointValue ?? null;
  }

  if ('arrayValue' in value) {
    return (value.arrayValue?.values ?? []).map(parseRestValue);
  }

  if ('mapValue' in value) {
    return parseRestFields(value.mapValue?.fields);
  }

  return null;
}

export function restDocumentToRecord(document: RestDocument): DataRecord {
  return parseRestFields(document.fields);
}

export function getRestDocumentId(document: RestDocument): string {
  const slashIndex = document.name.lastIndexOf('/');
  return slashIndex >= 0 ? document.name.slice(slashIndex + 1) : document.name;
}
