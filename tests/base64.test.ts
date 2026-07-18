import { describe, expect, it } from 'vitest';
import { decodeBase64, encodeBase64 } from '../src/lib/base64';

const cases = [
  ['plain ASCII', 'hello'],
  ['product name', 'Myztic Tools'],
  ['Unicode', 'Zażółć gęślą jaźń — こんにちは'],
  ['emoji', 'hello 👋 🌙'],
  ['multiline text', 'first line\nsecond line\nthird line'],
  ['JSON text', '{"project":"Myztic Tools","private":true}'],
  ['URL text', 'https://example.com/tools?q=base64&lang=en'],
  ['symbols', '!@#$%^&*()_+-=[]{};:\'",.<>/?`~']
] as const;

describe('Base64 utilities', () => {
  it('encodes hello to the standard padded value', () => {
    expect(encodeBase64('hello')).toEqual({ ok: true, output: 'aGVsbG8=' });
  });

  it('encodes Myztic Tools', () => {
    expect(encodeBase64('Myztic Tools').output).toBe('TXl6dGljIFRvb2xz');
  });

  it.each(cases)('round-trips %s', (_label, input) => {
    const encoded = encodeBase64(input);
    expect(encoded.ok).toBe(true);
    expect(decodeBase64(encoded.output)).toEqual({ ok: true, output: input });
  });

  it('handles empty input without throwing', () => {
    expect(encodeBase64('')).toMatchObject({ ok: false, output: '', error: 'Enter text to encode.' });
    expect(decodeBase64(' \n ')).toMatchObject({ ok: false, output: '', error: 'Enter Base64 to decode.' });
  });

  it('decodes valid padded Base64', () => {
    expect(decodeBase64('aGVsbG8=')).toEqual({ ok: true, output: 'hello' });
  });

  it('decodes valid unpadded Base64', () => {
    expect(decodeBase64('aGVsbG8')).toEqual({ ok: true, output: 'hello' });
  });

  it('ignores harmless whitespace and newlines', () => {
    expect(decodeBase64('YSAgaG VsbG8g\n8J+Riw==')).toEqual({ ok: true, output: 'a  hello 👋' });
  });

  it('rejects Base64 bytes that are not valid UTF-8 text', () => {
    expect(decodeBase64('//8=')).toMatchObject({ ok: false, output: '', error: expect.stringMatching(/UTF-8/) });
  });

  it.each(['not base64!!', 'abcde', 'a===', '=aGVsbG8', '/////', 'abc==', 'abcd='])('rejects invalid Base64: %s', (input) => {
    const result = decodeBase64(input);
    expect(result.ok).toBe(false);
    expect(result.output).toBe('');
    expect(result.error).toMatch(/Invalid Base64/);
  });
});
