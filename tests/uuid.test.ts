import { describe, expect, it } from 'vitest';
import {
  formatUuid,
  generateUuidBatch,
  generateUuidV4,
  normalizeQuantity,
  type UuidCrypto
} from '../src/lib/uuid';

const uuidV4Pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('UUID v4 utilities', () => {
  it('generates the standard UUID v4 format', () => {
    expect(generateUuidV4()).toMatch(uuidV4Pattern);
  });

  it('sets the version nibble to 4', () => {
    expect(generateUuidV4().split('-')[2][0]).toBe('4');
  });

  it('sets the RFC variant bits', () => {
    expect(generateUuidV4().split('-')[3][0]).toMatch(/[89ab]/);
  });

  it.each([
    [1, 1, true],
    [100, 100, true],
    [0, 1, false],
    [-10, 1, false],
    [101, 100, false],
    [999, 100, false]
  ])('normalizes quantity %s to %s', (input, quantity, valid) => {
    expect(normalizeQuantity(input)).toMatchObject({ quantity, valid });
  });

  it.each(['', 'not-a-number', Number.NaN, Number.POSITIVE_INFINITY])('handles invalid quantity %s', (input) => {
    expect(normalizeQuantity(input)).toMatchObject({ quantity: 1, valid: false });
  });

  it('reports fractional quantities and truncates them to a safe whole number', () => {
    expect(normalizeQuantity('10.8')).toMatchObject({ quantity: 10, valid: false });
  });

  it('formats UUIDs as uppercase', () => {
    expect(formatUuid('a0b1c2d3-e4f5-4789-abcd-0123456789ef', { letterCase: 'uppercase', includeHyphens: true }))
      .toBe('A0B1C2D3-E4F5-4789-ABCD-0123456789EF');
  });

  it('removes hyphens without changing other UUID data', () => {
    expect(formatUuid('a0b1c2d3-e4f5-4789-abcd-0123456789ef', { letterCase: 'lowercase', includeHyphens: false }))
      .toBe('a0b1c2d3e4f54789abcd0123456789ef');
  });

  it('does not produce duplicates in a reasonable generated batch', () => {
    const batch = generateUuidBatch(100);
    expect(new Set(batch)).toHaveLength(100);
    expect(batch.every((uuid) => uuidV4Pattern.test(uuid))).toBe(true);
  });

  it('uses getRandomValues when randomUUID is unavailable', () => {
    const fallbackCrypto: UuidCrypto = {
      getRandomValues(array) {
        const bytes = array as unknown as Uint8Array;
        for (let index = 0; index < bytes.length; index += 1) bytes[index] = index;
        return array;
      }
    };

    expect(generateUuidV4(fallbackCrypto)).toBe('00010203-0405-4607-8809-0a0b0c0d0e0f');
  });

  it('uses randomUUID when it is available', () => {
    const nativeUuid = '12345678-1234-4123-8123-123456789abc';
    const cryptoSource: UuidCrypto = {
      randomUUID: () => nativeUuid,
      getRandomValues: (array) => array
    };
    expect(generateUuidV4(cryptoSource)).toBe(nativeUuid);
  });
});
