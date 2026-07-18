import { describe, expect, it } from 'vitest';
import { formatJson, minifyJson, validateJson } from '../src/lib/json';

describe('JSON utilities', () => {
  it('handles empty input safely', () => {
    expect(validateJson('')).toMatchObject({ ok: false, error: 'Enter JSON to continue.' });
  });

  it.each([
    ['object', '{"name":"Myztic","active":true}'],
    ['array', '[1,"two",false,null]'],
    ['numbers', '[-1,0,3.14,1e6]'],
    ['booleans', '[true,false]'],
    ['null', 'null'],
    ['escaped strings', '{"value":"line\\nquote\\\"slash\\\\"}'],
    ['unicode', '{"greeting":"Hello 🌙","escaped":"\\u2603"}']
  ])('accepts valid %s JSON', (_label, input) => {
    expect(validateJson(input).ok).toBe(true);
  });

  it('supports deeply nested JSON', () => {
    const input = JSON.stringify({ a: { b: { c: { d: [1, { e: null }] } } } });
    expect(formatJson(input).ok).toBe(true);
  });

  it.each([
    ['invalid commas', '{"a":1,}'],
    ['missing quotation marks', '{a:1}'],
    ['missing closing brackets', '{"a":[1,2}']
  ])('rejects %s', (_label, input) => {
    expect(validateJson(input).ok).toBe(false);
  });

  it('minifies without altering values', () => {
    const input = '{\n  "zero": 0,\n  "text": "  keep spaces  ",\n  "false": false\n}';
    expect(minifyJson(input).output).toBe('{"zero":0,"text":"  keep spaces  ","false":false}');
  });

  it('pretty prints with two-space indentation', () => {
    expect(formatJson('{"a":{"b":1}}').output).toBe('{\n  "a": {\n    "b": 1\n  }\n}');
  });

  it('handles a practical large input', () => {
    const input = JSON.stringify(Array.from({ length: 20_000 }, (_, id) => ({ id, active: id % 2 === 0 })));
    const result = minifyJson(input);
    expect(result.ok).toBe(true);
    expect(JSON.parse(result.output)).toHaveLength(20_000);
  });
});
