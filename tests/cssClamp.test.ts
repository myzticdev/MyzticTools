import { describe, expect, it } from 'vitest';
import { CLAMP_PRESETS, ClampValidationError, applyPreset, calculateClamp, computeValueAtViewport, formatNumber, generateDeclaration, type ClampInput } from '../src/lib/cssClamp';

const defaults: ClampInput = { minimum: 16, maximum: 32, unit: 'px', minimumViewport: 320, maximumViewport: 1280, rootFontSize: 16, precision: 3, useCase: 'font-size' };

describe('CSS clamp calculations', () => {
  it('calculates the default 16px to 32px range', () => {
    const result = calculateClamp(defaults);
    expect(result.slope).toBeCloseTo(1 / 60, 10);
    expect(result.interceptPx).toBeCloseTo(10.6666667, 6);
    expect(result.vwCoefficient).toBeCloseTo(1.6666667, 6);
    expect(result.clampValue).toBe('clamp(16px, calc(10.667px + 1.667vw), 32px)');
  });

  it('calculates the equivalent 1rem to 2rem range', () => {
    const result = calculateClamp({ ...defaults, minimum: 1, maximum: 2, unit: 'rem' });
    expect(result.minimumPx).toBe(16);
    expect(result.maximumPx).toBe(32);
    expect(result.intercept).toBeCloseTo(2 / 3, 8);
    expect(result.clampValue).toBe('clamp(1rem, calc(0.667rem + 1.667vw), 2rem)');
  });

  it('clamps below the minimum viewport', () => expect(computeValueAtViewport(calculateClamp(defaults), 200)).toBe(16));
  it('equals the minimum at the minimum viewport', () => expect(computeValueAtViewport(calculateClamp(defaults), 320)).toBeCloseTo(16));
  it('returns the correct midpoint', () => expect(computeValueAtViewport(calculateClamp(defaults), 800)).toBeCloseTo(24));
  it('equals the maximum at the maximum viewport', () => expect(computeValueAtViewport(calculateClamp(defaults), 1280)).toBeCloseTo(32));
  it('clamps above the maximum viewport', () => expect(computeValueAtViewport(calculateClamp(defaults), 1600)).toBe(32));

  it('supports pixel output', () => expect(calculateClamp(defaults).clampValue).toContain('16px'));
  it('supports rem output and root font conversion', () => {
    const result = calculateClamp({ ...defaults, minimum: 1, maximum: 2, unit: 'rem', rootFontSize: 20 });
    expect(result.minimumPx).toBe(20);
    expect(result.maximumPx).toBe(40);
    expect(computeValueAtViewport(result, 800)).toBeCloseTo(1.5);
  });

  it.each([[2, '1.67vw'], [3, '1.667vw'], [4, '1.6667vw']] as const)('formats %i-decimal precision', (precision, expected) => {
    expect(calculateClamp({ ...defaults, precision }).clampValue).toContain(expected);
  });
  it('removes trailing zeroes', () => expect(formatNumber(2.5, 4)).toBe('2.5'));
  it('preserves a mathematically correct negative intercept', () => {
    const result = calculateClamp({ ...defaults, minimum: 1, maximum: 100, minimumViewport: 100, maximumViewport: 200 });
    expect(result.interceptPx).toBeLessThan(0);
    expect(result.clampValue).toContain('calc(-98px + 99vw)');
  });
  it('never formats negative zero', () => {
    expect(formatNumber(-0.00001, 3)).toBe('0');
    expect(calculateClamp({ ...defaults, minimum: 10, maximum: 20, minimumViewport: 100, maximumViewport: 200 }).clampValue).not.toContain('-0');
  });

  it.each([
    [{ maximumViewport: 320 }, 'maximumViewport'],
    [{ minimumViewport: 500, maximumViewport: 400 }, 'maximumViewport'],
    [{ minimum: '' }, 'minimum'],
    [{ minimum: 'not-a-number' }, 'minimum'],
    [{ rootFontSize: 0 }, 'rootFontSize'],
    [{ maximum: 10001 }, 'maximum']
  ])('rejects invalid input %#', (changes, field) => {
    expect(() => calculateClamp({ ...defaults, ...changes })).toThrow(ClampValidationError);
    try { calculateClamp({ ...defaults, ...changes }); } catch (error) { expect((error as ClampValidationError).field).toBe(field); }
  });

  it.each([
    [{ minimum: Number.NaN }, 'minimum'],
    [{ maximum: Number.POSITIVE_INFINITY }, 'maximum'],
    [{ minimumViewport: 0 }, 'minimumViewport'],
    [{ rootFontSize: 101 }, 'rootFontSize'],
    [{ minimum: 2, maximum: 2 }, 'maximum'],
    [{ minimum: 500, maximum: 501, unit: 'rem', rootFontSize: 20 }, 'maximum']
  ])('rejects non-finite, out-of-bounds, or non-fluid input %#', (changes, field) => {
    try {
      calculateClamp({ ...defaults, ...changes } as ClampInput);
      throw new Error('Expected validation to fail.');
    } catch (error) {
      expect(error).toBeInstanceOf(ClampValidationError);
      expect((error as ClampValidationError).field).toBe(field);
    }
  });

  it.each([
    ['font-size', 'font-size: clamp(1rem, 2vw, 2rem);'],
    ['spacing', 'padding: clamp(1rem, 2vw, 2rem);'],
    ['custom-property', '--fluid-value: clamp(1rem, 2vw, 2rem);']
  ] as const)('generates a declaration for %s', (useCase, expected) => expect(generateDeclaration('clamp(1rem, 2vw, 2rem)', useCase)).toBe(expected));

  it('applies every preset through normal inputs', () => {
    expect(CLAMP_PRESETS).toHaveLength(4);
    for (const preset of CLAMP_PRESETS) {
      const input = applyPreset(preset.id);
      expect(input.minimum).toBe(preset.minimum);
      expect(calculateClamp(input).minimum).toBe(preset.minimum);
    }
  });
});
