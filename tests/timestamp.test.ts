import { describe, expect, it } from 'vitest';
import {
  AUTO_MILLISECONDS_THRESHOLD,
  dateToTimestamp,
  detectTimestampUnit,
  formatRelativeTime,
  getCurrentTime,
  timestampToDate
} from '../src/lib/timestamp';

describe('Unix timestamp conversion', () => {
  it('converts the Unix epoch', () => expect(timestampToDate('0')).toMatchObject({ iso: '1970-01-01T00:00:00.000Z', unit: 'seconds' }));
  it('converts seconds deterministically', () => expect(timestampToDate('1704067200', 'seconds').iso).toBe('2024-01-01T00:00:00.000Z'));
  it('converts milliseconds deterministically', () => expect(timestampToDate('1704067200000', 'milliseconds').iso).toBe('2024-01-01T00:00:00.000Z'));
  it('auto-detects seconds and milliseconds', () => {
    expect(detectTimestampUnit(AUTO_MILLISECONDS_THRESHOLD - 1n)).toBe('seconds');
    expect(timestampToDate('1704067200000').unit).toBe('milliseconds');
  });
  it('honors explicit unit overrides', () => {
    expect(timestampToDate('100000000000', 'seconds').unit).toBe('seconds');
    expect(timestampToDate('1704067200', 'milliseconds').unit).toBe('milliseconds');
  });
  it('supports negative timestamps', () => expect(timestampToDate('-1', 'seconds').iso).toBe('1969-12-31T23:59:59.000Z'));
  it('rejects empty, nonnumeric, decimal, and out-of-range values', () => {
    expect(() => timestampToDate('')).toThrow('Enter a Unix timestamp');
    expect(() => timestampToDate('NaN')).toThrow('valid integer');
    expect(() => timestampToDate('1.5')).toThrow('whole numbers');
    expect(() => timestampToDate('8640000000000001', 'milliseconds')).toThrow('outside');
  });
});

describe('date conversion', () => {
  it('converts a UTC date to seconds and milliseconds with ISO output', () => {
    const result = dateToTimestamp('2024-01-01T00:00', 'utc');
    expect(result).toMatchObject({ seconds: 1704067200, milliseconds: 1704067200000, iso: '2024-01-01T00:00:00.000Z' });
  });
  it('interprets local input using the machine time zone without assuming which zone it is', () => {
    const expected = new Date(0);
    expected.setFullYear(2024, 0, 1);
    expected.setHours(12, 30, 0, 0);
    expect(dateToTimestamp('2024-01-01T12:30', 'local').milliseconds).toBe(expected.getTime());
  });
  it('rejects empty, incomplete, and impossible dates', () => {
    expect(() => dateToTimestamp('', 'utc')).toThrow('Choose a date');
    expect(() => dateToTimestamp('2024-01-01', 'utc')).toThrow('complete');
    expect(() => dateToTimestamp('2024-02-30T12:00', 'utc')).toThrow('possible');
  });
});

describe('time helpers', () => {
  const now = 1_700_000_000_000;
  it('formats relative-time boundaries and pluralization', () => {
    expect(formatRelativeTime(now, now)).toBe('now');
    expect(formatRelativeTime(now - 1_000, now)).toBe('1 second ago');
    expect(formatRelativeTime(now + 60_000, now)).toBe('in 1 minute');
    expect(formatRelativeTime(now - 7_200_000, now)).toBe('2 hours ago');
    expect(formatRelativeTime(now + 172_800_000, now)).toBe('in 2 days');
  });
  it('returns current values from an injected time', () => {
    expect(getCurrentTime(1704067200123)).toEqual({
      seconds: 1704067200,
      milliseconds: 1704067200123,
      iso: '2024-01-01T00:00:00.123Z'
    });
  });
});
