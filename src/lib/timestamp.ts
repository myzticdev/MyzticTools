export type TimestampUnit = 'auto' | 'seconds' | 'milliseconds';
export type ResolvedTimestampUnit = Exclude<TimestampUnit, 'auto'>;
export type TimeZoneInterpretation = 'local' | 'utc';

export const AUTO_MILLISECONDS_THRESHOLD = 100_000_000_000n;
export const MAX_DATE_MILLISECONDS = 8_640_000_000_000_000n;

export interface TimestampConversion {
  milliseconds: number;
  seconds: number;
  iso: string;
  unit: ResolvedTimestampUnit;
}

export interface DateTimeConversion {
  milliseconds: number;
  seconds: number;
  iso: string;
  interpretation: TimeZoneInterpretation;
}

export interface CurrentTimeValues {
  milliseconds: number;
  seconds: number;
  iso: string;
}

function parseInteger(input: string): bigint {
  const trimmed = input.trim();
  if (!trimmed) throw new Error('Enter a Unix timestamp.');
  if (/^[+-]?\d+\.\d+$/.test(trimmed)) throw new Error('Unix timestamps must be whole numbers; decimals are not supported.');
  if (!/^[+-]?\d+$/.test(trimmed)) throw new Error('Enter a valid integer Unix timestamp using digits only.');
  return BigInt(trimmed);
}

export function detectTimestampUnit(value: bigint): ResolvedTimestampUnit {
  return (value < 0n ? -value : value) >= AUTO_MILLISECONDS_THRESHOLD ? 'milliseconds' : 'seconds';
}

export function timestampToDate(input: string, requestedUnit: TimestampUnit = 'auto'): TimestampConversion {
  const value = parseInteger(input);
  const unit = requestedUnit === 'auto' ? detectTimestampUnit(value) : requestedUnit;
  const milliseconds = unit === 'seconds' ? value * 1000n : value;

  if (milliseconds < -MAX_DATE_MILLISECONDS || milliseconds > MAX_DATE_MILLISECONDS) {
    throw new Error("That timestamp is outside JavaScript's supported date range.");
  }

  const date = new Date(Number(milliseconds));
  if (Number.isNaN(date.getTime())) throw new Error('The timestamp could not be converted to a valid date.');

  return {
    milliseconds: Number(milliseconds),
    seconds: Number(milliseconds) / 1000,
    iso: date.toISOString(),
    unit
  };
}

interface DateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function parseDateParts(input: string): DateParts {
  const trimmed = input.trim();
  if (!trimmed) throw new Error('Choose a date and time.');
  const match = /^(\d{4,6})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
  if (!match) throw new Error('Enter a complete date and time.');
  const [, year, month, day, hour, minute, second = '0'] = match;
  const parts = {
    year: Number(year), month: Number(month), day: Number(day),
    hour: Number(hour), minute: Number(minute), second: Number(second)
  };
  if (parts.month < 1 || parts.month > 12 || parts.day < 1 || parts.day > 31 ||
      parts.hour > 23 || parts.minute > 59 || parts.second > 59) {
    throw new Error('Enter a possible date and time.');
  }
  return parts;
}

function partsMatch(date: Date, parts: DateParts, utc: boolean): boolean {
  const read = (local: string, universal: string) =>
    date[`${utc ? universal : local}` as keyof Date] as unknown as () => number;
  return read('getFullYear', 'getUTCFullYear').call(date) === parts.year &&
    read('getMonth', 'getUTCMonth').call(date) + 1 === parts.month &&
    read('getDate', 'getUTCDate').call(date) === parts.day &&
    read('getHours', 'getUTCHours').call(date) === parts.hour &&
    read('getMinutes', 'getUTCMinutes').call(date) === parts.minute &&
    read('getSeconds', 'getUTCSeconds').call(date) === parts.second;
}

export function dateToTimestamp(input: string, interpretation: TimeZoneInterpretation): DateTimeConversion {
  const parts = parseDateParts(input);
  const utc = interpretation === 'utc';
  const date = new Date(0);
  if (utc) {
    date.setUTCFullYear(parts.year, parts.month - 1, parts.day);
    date.setUTCHours(parts.hour, parts.minute, parts.second, 0);
  } else {
    date.setFullYear(parts.year, parts.month - 1, parts.day);
    date.setHours(parts.hour, parts.minute, parts.second, 0);
  }

  if (Number.isNaN(date.getTime()) || !partsMatch(date, parts, utc)) {
    throw new Error('Enter a possible date and time for the selected time-zone interpretation.');
  }

  return {
    milliseconds: date.getTime(),
    seconds: Math.floor(date.getTime() / 1000),
    iso: date.toISOString(),
    interpretation
  };
}

export function formatRelativeTime(timestampMilliseconds: number, nowMilliseconds: number): string {
  const differenceSeconds = (timestampMilliseconds - nowMilliseconds) / 1000;
  const absolute = Math.abs(differenceSeconds);
  if (absolute < 0.5) return 'now';

  let divisor = 1;
  let label = 'second';
  if (absolute >= 86_400) { divisor = 86_400; label = 'day'; }
  else if (absolute >= 3_600) { divisor = 3_600; label = 'hour'; }
  else if (absolute >= 60) { divisor = 60; label = 'minute'; }

  const quantity = Math.max(1, Math.round(absolute / divisor));
  const words = `${quantity} ${label}${quantity === 1 ? '' : 's'}`;
  return differenceSeconds < 0 ? `${words} ago` : `in ${words}`;
}

export function getCurrentTime(nowMilliseconds: number = Date.now()): CurrentTimeValues {
  if (!Number.isFinite(nowMilliseconds) || Math.abs(nowMilliseconds) > Number(MAX_DATE_MILLISECONDS)) {
    throw new Error('Current time is outside the supported date range.');
  }
  const date = new Date(nowMilliseconds);
  return {
    milliseconds: nowMilliseconds,
    seconds: Math.floor(nowMilliseconds / 1000),
    iso: date.toISOString()
  };
}
