import { describe, expect, it } from 'vitest';
import { decodeUrlComponent, encodeUrlComponent } from '../src/lib/url';

const roundTripCases = [
  ['plain text', 'hello world!'],
  ['Unicode', 'Zażółć gęślą jaźń — こんにちは'],
  ['emoji', 'hello 👋 🌙'],
  ['query value', 'filter=ready & sort=newest'],
  ['reserved characters', ':/?#[]@!$&\'()*+,;='],
  ['multiline text', 'first line\nsecond line']
] as const;

describe('URL component utilities', () => {
  it('encodes spaces as %20 and punctuation with encodeURIComponent', () => {
    expect(encodeUrlComponent('hello world!')).toEqual({ ok: true, output: 'hello%20world%21' });
  });

  it('preserves UTF-8 text through a round trip', () => {
    for (const [, input] of roundTripCases) {
      const encoded = encodeUrlComponent(input);
      expect(encoded.ok).toBe(true);
      expect(decodeUrlComponent(encoded.output)).toEqual({ ok: true, output: input });
    }
  });

  it('uses component encoding for reserved URL characters', () => {
    expect(encodeUrlComponent('a/b?c=d&e=f').output).toBe('a%2Fb%3Fc%3Dd%26e%3Df');
  });

  it('does not treat plus as a space while decoding', () => {
    expect(decodeUrlComponent('hello+world')).toEqual({ ok: true, output: 'hello+world' });
  });

  it('returns useful empty-input errors', () => {
    expect(encodeUrlComponent('')).toMatchObject({ ok: false, output: '', error: 'Enter text to encode.' });
    expect(decodeUrlComponent('')).toMatchObject({ ok: false, output: '', error: 'Enter URL-encoded text to decode.' });
  });

  it.each(['%', '%2', '%GG', 'hello%2world', '%E0%A4%A'])('rejects malformed percent encoding: %s', (input) => {
    const result = decodeUrlComponent(input);
    expect(result.ok).toBe(false);
    expect(result.output).toBe('');
    expect(result.error).toMatch(/Invalid URL encoding/);
  });
});
