import { describe, expect, it } from 'vitest';
import {
  ColorParseError, adjustColor, colorFromHslChannels, compositeColors, contrastRatio,
  evaluateContrast, formatColor, formatNumber, hslToRgb, normalizeHue, parseColor, rgbToHsl
} from '../src/lib/color';

const expectColor = (actual: ReturnType<typeof parseColor>, expected: [number, number, number, number]) => {
  expect(actual.r).toBeCloseTo(expected[0], 6);
  expect(actual.g).toBeCloseTo(expected[1], 6);
  expect(actual.b).toBeCloseTo(expected[2], 6);
  expect(actual.a).toBeCloseTo(expected[3], 6);
};

describe('color parsing', () => {
  it.each([
    ['#fff', [255, 255, 255, 1]],
    ['#F008', [255, 0, 0, 136 / 255]],
    ['#12ABEF', [18, 171, 239, 1]],
    ['#12ABEF80', [18, 171, 239, 128 / 255]],
    ['rgb(255, 0, 128)', [255, 0, 128, 1]],
    ['rgba(255, 0, 128, 0.5)', [255, 0, 128, 0.5]],
    ['hsl(0, 100%, 50%)', [255, 0, 0, 1]],
    ['hsla(120, 100%, 50%, 0.25)', [0, 255, 0, 0.25]],
    ['rgb(255 255 255)', [255, 255, 255, 1]],
    ['rgb(255 0 0 / 50%)', [255, 0, 0, 0.5]],
    ['hsl(240 100% 50%)', [0, 0, 255, 1]],
    ['hsl(240 100% 50% / 25%)', [0, 0, 255, 0.25]]
  ])('parses %s', (input, expected) => expectColor(parseColor(input), expected as [number, number, number, number]));

  it.each([
    ['#GGG', 'only 0–9 and A–F'],
    ['#12', '3, 4, 6, or 8'],
    ['rgb(1, 2)', 'requires red, green, and blue'],
    ['rgb(1, 2, 300)', 'between 0 and 255'],
    ['rgba(1, 2, 3)', 'requires an alpha'],
    ['rgba(1, 2, 3, 2)', 'Alpha must be between'],
    ['hsl(0, 101%, 50%)', 'Saturation must be between'],
    ['hsl(0, 50%, -1%)', 'Lightness must be between'],
    ['rgb(1, 2, 3', 'Malformed color function'],
    ['red', 'Named colors are not supported'],
    ['lab(1 2 3)', 'LAB colors are not supported'],
    ['color(display-p3 1 0 0)', 'COLOR colors are not supported'],
    ['', 'Enter a color value']
  ])('rejects %s', (input, message) => expect(() => parseColor(input)).toThrow(message));

  it('uses a typed parse error', () => expect(() => parseColor('nope')).toThrow(ColorParseError));
});

describe('color conversions and formatting', () => {
  it.each([
    [{ r: 0, g: 0, b: 0, a: 1 }, [0, 0, 0]],
    [{ r: 255, g: 255, b: 255, a: 1 }, [0, 0, 100]],
    [{ r: 255, g: 0, b: 0, a: 1 }, [0, 100, 50]],
    [{ r: 0, g: 255, b: 0, a: 1 }, [120, 100, 50]],
    [{ r: 0, g: 0, b: 255, a: 1 }, [240, 100, 50]],
    [{ r: 128, g: 128, b: 128, a: 0.4 }, [0, 0, 50.196078]]
  ])('converts RGB to HSL', (rgb, expected) => {
    const hsl = rgbToHsl(rgb);
    expect(hsl.h).toBeCloseTo(expected[0], 5);
    expect(hsl.s).toBeCloseTo(expected[1], 5);
    expect(hsl.l).toBeCloseTo(expected[2], 5);
    expect(hsl.a).toBe(rgb.a);
  });

  it.each([
    [{ h: 0, s: 100, l: 50, a: 1 }, [255, 0, 0]],
    [{ h: 120, s: 100, l: 50, a: 1 }, [0, 255, 0]],
    [{ h: 240, s: 100, l: 50, a: 1 }, [0, 0, 255]],
    [{ h: 10, s: 0, l: 50, a: 0.3 }, [127.5, 127.5, 127.5]]
  ])('converts HSL to RGB', (hsl, expected) => {
    const rgb = hslToRgb(hsl);
    expected.forEach((value, index) => expect([rgb.r, rgb.g, rgb.b][index]).toBeCloseTo(value, 6));
    expect(rgb.a).toBe(hsl.a);
  });

  it('round trips without cumulative display rounding', () => {
    const original = { r: 12.4, g: 98.2, b: 244.8, a: 0.37 };
    const result = hslToRgb(rgbToHsl(original));
    expect(result.r).toBeCloseTo(original.r, 8);
    expect(result.g).toBeCloseTo(original.g, 8);
    expect(result.b).toBeCloseTo(original.b, 8);
    expect(result.a).toBe(original.a);
  });

  it.each([[-720, 0], [-30, 330], [360, 0], [721, 1]])('normalizes hue %s', (input, expected) => expect(normalizeHue(input)).toBe(expected));

  it('formats every output consistently and preserves alpha', () => {
    expect(formatColor({ r: 255, g: 0, b: 128, a: 0.5 })).toEqual({
      hex: '#FF0080', hexa: '#FF008080', rgb: 'rgb(255, 0, 128)', rgba: 'rgba(255, 0, 128, 0.5)',
      hsl: 'hsl(329.9, 100%, 50%)', hsla: 'hsla(329.9, 100%, 50%, 0.5)'
    });
  });

  it('removes trailing zeroes and negative zero', () => {
    expect(formatNumber(1.500, 3)).toBe('1.5');
    expect(formatNumber(-0.00001, 2)).toBe('0');
    expect(formatColor({ r: -0, g: 0, b: 0, a: 1 }).rgb).toBe('rgb(0, 0, 0)');
  });
});

describe('contrast', () => {
  const black = parseColor('#000');
  const white = parseColor('#fff');

  it('returns 21:1 for black on white', () => expect(contrastRatio(black, white)).toBeCloseTo(21, 8));
  it('returns 1:1 for identical white', () => expect(contrastRatio(white, white)).toBeCloseTo(1, 8));
  it('preserves the ratio when colors are swapped', () => expect(contrastRatio(parseColor('#124578'), white)).toBeCloseTo(contrastRatio(white, parseColor('#124578')), 12));

  it('evaluates known WCAG pass and failure thresholds', () => {
    const pass = evaluateContrast(parseColor('#595959'), white);
    expect(pass.aaNormal).toBe(true);
    expect(pass.aaaNormal).toBe(true);
    const fail = evaluateContrast(parseColor('#767676'), white);
    expect(fail.aaNormal).toBe(true);
    expect(fail.aaaNormal).toBe(false);
    const low = evaluateContrast(parseColor('#AAAAAA'), white);
    expect(low.aaNormal).toBe(false);
    expect(low.aaLarge).toBe(false);
  });

  it('uses inclusive WCAG thresholds', () => {
    const results = evaluateContrast(black, white);
    expect(results.aaNormal && results.aaLarge && results.aaaNormal && results.aaaLarge).toBe(true);
  });

  it('composites translucent foreground over background', () => {
    const composited = compositeColors(parseColor('rgba(0, 0, 0, 0.5)'), white);
    expectColor(composited, [127.5, 127.5, 127.5, 1]);
    const result = evaluateContrast(parseColor('rgba(0, 0, 0, 0.5)'), white);
    expect(result.definitive).toBe(true);
    expect(result.ratio).toBeCloseTo(3.97665, 4);
  });

  it('refuses definitive results for a translucent background', () => {
    const result = evaluateContrast(black, parseColor('rgba(255,255,255,.5)'));
    expect(result.definitive).toBe(false);
    expect(result.ratio).toBeNull();
    expect(result.aaNormal).toBeNull();
  });
});

describe('HSL adjustments', () => {
  const base = colorFromHslChannels(200, 50, 50, 0.4);

  it.each([
    ['lighten', 55, 50], ['darken', 45, 50], ['saturate', 50, 55], ['desaturate', 50, 45]
  ] as const)('%s changes the expected HSL channel', (operation, lightness, saturation) => {
    const adjusted = rgbToHsl(adjustColor(base, operation));
    expect(adjusted.l).toBeCloseTo(lightness, 6);
    expect(adjusted.s).toBeCloseTo(saturation, 6);
    expect(adjusted.a).toBe(0.4);
  });

  it('clamps at adjustment boundaries', () => {
    expect(rgbToHsl(adjustColor(parseColor('#FFF'), 'lighten')).l).toBe(100);
    expect(rgbToHsl(adjustColor(parseColor('#000'), 'darken')).l).toBe(0);
    expect(rgbToHsl(adjustColor(colorFromHslChannels(0, 100, 50, 1), 'saturate')).s).toBe(100);
    expect(rgbToHsl(adjustColor(colorFromHslChannels(0, 0, 50, 1), 'desaturate')).s).toBe(0);
  });

  it('supports reset by retaining the parsed canonical color', () => {
    const parsed = parseColor('#33669980');
    const adjusted = adjustColor(parsed, 'lighten');
    expect(formatColor(adjusted).hex).not.toBe(formatColor(parsed).hex);
    expect(formatColor(parsed).hexa).toBe('#33669980');
  });
});
