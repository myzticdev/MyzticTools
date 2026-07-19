export const MIN_UUID_QUANTITY = 1;
export const MAX_UUID_QUANTITY = 100;

export type UuidLetterCase = 'lowercase' | 'uppercase';

export interface UuidFormatOptions {
  letterCase: UuidLetterCase;
  includeHyphens: boolean;
}

export interface QuantityResult {
  quantity: number;
  valid: boolean;
  message?: string;
}

export interface UuidCrypto {
  randomUUID?: () => string;
  getRandomValues: Crypto['getRandomValues'];
}

export function normalizeQuantity(input: string | number): QuantityResult {
  if (typeof input === 'string' && input.trim() === '') {
    return { quantity: MIN_UUID_QUANTITY, valid: false, message: 'Enter a quantity from 1 to 100.' };
  }

  const numeric = typeof input === 'number' ? input : Number(input);
  if (!Number.isFinite(numeric)) {
    return { quantity: MIN_UUID_QUANTITY, valid: false, message: 'Enter a valid whole number from 1 to 100.' };
  }

  if (!Number.isInteger(numeric)) {
    const quantity = Math.min(MAX_UUID_QUANTITY, Math.max(MIN_UUID_QUANTITY, Math.trunc(numeric)));
    return { quantity, valid: false, message: `Quantity must be a whole number. Using ${quantity}.` };
  }

  const quantity = Math.min(MAX_UUID_QUANTITY, Math.max(MIN_UUID_QUANTITY, numeric));
  if (quantity !== numeric) {
    return { quantity, valid: false, message: `Quantity must be from 1 to 100. Using ${quantity}.` };
  }

  return { quantity, valid: true };
}

function fallbackUuidV4(cryptoSource: UuidCrypto): string {
  const bytes = cryptoSource.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateUuidV4(cryptoSource: UuidCrypto = globalThis.crypto): string {
  if (!cryptoSource?.getRandomValues) {
    throw new Error('Secure browser cryptography is unavailable.');
  }

  return typeof cryptoSource.randomUUID === 'function'
    ? cryptoSource.randomUUID.call(cryptoSource)
    : fallbackUuidV4(cryptoSource);
}

export function formatUuid(uuid: string, options: UuidFormatOptions): string {
  const hyphenated = options.includeHyphens ? uuid : uuid.replaceAll('-', '');
  return options.letterCase === 'uppercase' ? hyphenated.toUpperCase() : hyphenated.toLowerCase();
}

export function generateUuidBatch(
  quantityInput: string | number,
  cryptoSource: UuidCrypto = globalThis.crypto
): string[] {
  const { quantity } = normalizeQuantity(quantityInput);
  return Array.from({ length: quantity }, () => generateUuidV4(cryptoSource));
}
