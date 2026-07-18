export interface UrlCodecResult {
  ok: boolean;
  output: string;
  error?: string;
}

const emptyError = (action: 'encode' | 'decode'): UrlCodecResult => ({
  ok: false,
  output: '',
  error: action === 'encode' ? 'Enter text to encode.' : 'Enter URL-encoded text to decode.'
});

export function encodeUrlComponent(input: string): UrlCodecResult {
  if (input.length === 0) return emptyError('encode');

  const output = encodeURIComponent(input).replace(/[!'()*]/g, (character) =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return { ok: true, output };
}

export function decodeUrlComponent(input: string): UrlCodecResult {
  if (input.length === 0) return emptyError('decode');

  try {
    return { ok: true, output: decodeURIComponent(input) };
  } catch {
    return {
      ok: false,
      output: '',
      error: 'Invalid URL encoding. Check that every % is followed by two hexadecimal characters and try again.'
    };
  }
}
