export interface Base64Result {
  ok: boolean;
  output: string;
  error?: string;
}

const emptyError = (action: 'encode' | 'decode'): Base64Result => ({
  ok: false,
  output: '',
  error: action === 'encode' ? 'Enter text to encode.' : 'Enter Base64 to decode.'
});

const bytesToBinary = (bytes: Uint8Array): string => {
  let binary = '';
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return binary;
};

export function encodeBase64(input: string): Base64Result {
  if (input.length === 0) return emptyError('encode');

  const bytes = new TextEncoder().encode(input);
  return { ok: true, output: btoa(bytesToBinary(bytes)) };
}

export function decodeBase64(input: string): Base64Result {
  if (input.trim() === '') return emptyError('decode');

  const compact = input.replace(/\s/g, '');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(compact) || compact.length % 4 === 1) {
    return { ok: false, output: '', error: 'Invalid Base64. Use only A–Z, a–z, 0–9, +, /, and optional = padding.' };
  }

  const unpadded = compact.replace(/=+$/, '');
  const expectedPadding = (4 - (unpadded.length % 4)) % 4;
  const suppliedPadding = compact.length - unpadded.length;
  if (suppliedPadding > 0 && suppliedPadding !== expectedPadding) {
    return { ok: false, output: '', error: 'Invalid Base64 padding. Use = only at the end, with the standard amount of padding.' };
  }
  const normalized = `${unpadded}${'='.repeat(expectedPadding)}`;

  try {
    const binary = atob(normalized);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    const output = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { ok: true, output };
  } catch {
    return { ok: false, output: '', error: 'Invalid Base64 or UTF-8 data. Check the characters and padding, then try again.' };
  }
}
