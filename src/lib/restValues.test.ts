import { describe, expect, it } from 'vitest';

import {
  getRestDocumentId,
  parseRestFields,
  parseRestValue,
  restDocumentToRecord,
  type RestDocument,
} from './restValues';

describe('Firestore REST value parsing', () => {
  it('converts scalar and nested Firestore value wrappers', () => {
    expect(parseRestValue({ nullValue: null })).toBeNull();
    expect(parseRestValue({ booleanValue: true })).toBe(true);
    expect(parseRestValue({ integerValue: '42' })).toBe(42);
    expect(parseRestValue({ doubleValue: 1.5 })).toBe(1.5);
    expect(parseRestValue({ stringValue: 'alice' })).toBe('alice');
    expect(parseRestValue({ timestampValue: '2026-10-01T10:00:00.000Z' })).toEqual(
      new Date('2026-10-01T10:00:00.000Z'),
    );
    expect(
      parseRestValue({ arrayValue: { values: [{ stringValue: 'a' }, { integerValue: '2' }] } }),
    ).toEqual(['a', 2]);
    expect(
      parseRestValue({
        mapValue: {
          fields: {
            total_water: { integerValue: '7' },
            used_water: { integerValue: '2' },
          },
        },
      }),
    ).toEqual({ total_water: 7, used_water: 2 });
  });

  it('parses fields and extracts the document id from the resource name', () => {
    const document: RestDocument = {
      name: 'projects/demo/databases/(default)/documents/users/user-123',
      fields: {
        username: { stringValue: 'alice' },
        disabled: { booleanValue: false },
      },
    };

    expect(restDocumentToRecord(document)).toEqual({
      username: 'alice',
      disabled: false,
    });
    expect(getRestDocumentId(document)).toBe('user-123');
    expect(parseRestFields()).toEqual({});
  });
});
