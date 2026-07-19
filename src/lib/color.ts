export interface Color {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
  a: number;
}

export interface ColorFormats {
  hex: string;
  hexa: string;
  rgb: string;
  rgba: string;
  hsl: string;
  hsla: string;
}

export interface ContrastResult {
  ratio: number | null;
  effectiveForeground: Color | null;
  definitive: boolean;
  message: string;
  aaNormal: boolean | null;
  aaLarge: boolean | null;
  aaaNormal: boolean | null;
  aaaLarge: boolean | null;
}

export class ColorParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ColorParseError';
  }
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const cleanZero = (value: number) => Object.is(value, -0) || Math.abs(value) < 1e-12 ? 0 : value;

export function normalizeHue(value: number): number {
  return cleanZero(((value % 360) + 360) % 360);
}

function requireFinite(value: string, label: string): number {
  if (value.trim() === '' || !/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value.trim())) {
    throw new ColorParseError(`${label} must be a number.`);
  }
  const number = Number(value);
  if (!Number.isFinite(number)) throw new ColorParseError(`${label} must be a finite number.`);
  return number;
}

function parseRgbChannel(value: string, label: string): number {
  if (value.includes('%')) throw new ColorParseError('Percentage RGB channels are not supported. Use values from 0 to 255.');
  const number = requireFinite(value, label);
  if (number < 0 || number > 255) throw new ColorParseError(`${label} must be between 0 and 255.`);
  return number;
}

function parsePercent(value: string, label: string): number {
  if (!value.trim().endsWith('%')) throw new ColorParseError(`${label} must include a percent sign.`);
  const number = requireFinite(value.trim().slice(0, -1), label);
  if (number < 0 || number > 100) throw new ColorParseError(`${label} must be between 0% and 100%.`);
  return number;
}

function parseAlpha(value: string | undefined): number {
  if (value === undefined) return 1;
  const trimmed = value.trim();
  if (trimmed === '') throw new ColorParseError('Alpha is missing.');
  const number = trimmed.endsWith('%')
    ? requireFinite(trimmed.slice(0, -1), 'Alpha') / 100
    : requireFinite(trimmed, 'Alpha');
  if (number < 0 || number > 1) throw new ColorParseError('Alpha must be between 0 and 1, or 0% and 100%.');
  return number;
}

function splitFunctionBody(body: string): { channels: string[]; alpha?: string } {
  const hasComma = body.includes(',');
  if (hasComma) {
    if (body.includes('/')) throw new ColorParseError('Malformed color function: do not mix commas with slash alpha syntax.');
    const parts = body.split(',').map((part) => part.trim());
    return { channels: parts.slice(0, 3), alpha: parts[3] };
  }
  const slashParts = body.split('/');
  if (slashParts.length > 2) throw new ColorParseError('Malformed color function: too many alpha separators.');
  return { channels: slashParts[0].trim().split(/\s+/).filter(Boolean), alpha: slashParts[1]?.trim() };
}

function parseHex(input: string): Color {
  const value = input.slice(1);
  if (!/^[0-9a-f]+$/i.test(value)) {
    if (/^[0-9a-z]+$/i.test(value)) throw new ColorParseError('HEX colors may contain only 0–9 and A–F.');
    throw new ColorParseError('Malformed HEX color.');
  }
  if (![3, 4, 6, 8].includes(value.length)) throw new ColorParseError('HEX colors must contain 3, 4, 6, or 8 digits.');
  const expanded = value.length <= 4 ? [...value].map((digit) => digit + digit).join('') : value;
  return {
    r: parseInt(expanded.slice(0, 2), 16),
    g: parseInt(expanded.slice(2, 4), 16),
    b: parseInt(expanded.slice(4, 6), 16),
    a: expanded.length === 8 ? parseInt(expanded.slice(6, 8), 16) / 255 : 1
  };
}

function parseRgb(name: string, body: string): Color {
  const { channels, alpha } = splitFunctionBody(body);
  const expectedAlpha = name === 'rgba';
  if (channels.length !== 3) throw new ColorParseError('RGB requires red, green, and blue channels.');
  if (expectedAlpha && alpha === undefined) throw new ColorParseError('RGBA requires an alpha value.');
  if (!expectedAlpha && body.includes(',') && alpha !== undefined) throw new ColorParseError('Use rgba() for comma-separated RGB with alpha.');
  if (body.includes(',') && body.split(',').length > 4) throw new ColorParseError('Malformed RGB function: too many channels.');
  return {
    r: parseRgbChannel(channels[0], 'Red'),
    g: parseRgbChannel(channels[1], 'Green'),
    b: parseRgbChannel(channels[2], 'Blue'),
    a: parseAlpha(alpha)
  };
}

function parseHsl(name: string, body: string): Color {
  const { channels, alpha } = splitFunctionBody(body);
  const expectedAlpha = name === 'hsla';
  if (channels.length !== 3) throw new ColorParseError('HSL requires hue, saturation, and lightness channels.');
  if (expectedAlpha && alpha === undefined) throw new ColorParseError('HSLA requires an alpha value.');
  if (!expectedAlpha && body.includes(',') && alpha !== undefined) throw new ColorParseError('Use hsla() for comma-separated HSL with alpha.');
  if (body.includes(',') && body.split(',').length > 4) throw new ColorParseError('Malformed HSL function: too many channels.');
  const hueText = channels[0].trim();
  if (/[a-z]/i.test(hueText)) throw new ColorParseError('Only unitless degree values are supported for hue.');
  return hslToRgb({
    h: normalizeHue(requireFinite(hueText, 'Hue')),
    s: parsePercent(channels[1], 'Saturation'),
    l: parsePercent(channels[2], 'Lightness'),
    a: parseAlpha(alpha)
  });
}

export function parseColor(input: string): Color {
  const value = input.trim();
  if (!value) throw new ColorParseError('Enter a color value to convert.');
  if (value.startsWith('#')) return parseHex(value);
  const match = value.match(/^([a-z]+)\s*\((.*)\)$/i);
  if (!match) {
    if (/^[a-z]+$/i.test(value)) throw new ColorParseError('Named colors are not supported. Use HEX, RGB, or HSL.');
    if (/^[a-z]+\s*\(/i.test(value)) throw new ColorParseError('Malformed color function syntax.');
    throw new ColorParseError('Unsupported color format. Use HEX, RGB, RGBA, HSL, or HSLA.');
  }
  const name = match[1].toLowerCase();
  if (name === 'rgb' || name === 'rgba') return parseRgb(name, match[2]);
  if (name === 'hsl' || name === 'hsla') return parseHsl(name, match[2]);
  throw new ColorParseError(`${name.toUpperCase()} colors are not supported. Use HEX, RGB, or HSL.`);
}

export function rgbToHsl(color: Color): HslColor {
  const r = color.r / 255;
  const g = color.g / 255;
  const b = color.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === r) h = 60 * (((g - b) / delta) % 6);
    else if (max === g) h = 60 * ((b - r) / delta + 2);
    else h = 60 * ((r - g) / delta + 4);
  }
  return { h: normalizeHue(h), s: cleanZero(s * 100), l: cleanZero(l * 100), a: color.a };
}

export function hslToRgb(hsl: HslColor): Color {
  const h = normalizeHue(hsl.h);
  const s = clamp(hsl.s, 0, 100) / 100;
  const l = clamp(hsl.l, 0, 100) / 100;
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const x = chroma * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - chroma / 2;
  let channels: [number, number, number];
  if (h < 60) channels = [chroma, x, 0];
  else if (h < 120) channels = [x, chroma, 0];
  else if (h < 180) channels = [0, chroma, x];
  else if (h < 240) channels = [0, x, chroma];
  else if (h < 300) channels = [x, 0, chroma];
  else channels = [chroma, 0, x];
  return {
    r: cleanZero((channels[0] + m) * 255),
    g: cleanZero((channels[1] + m) * 255),
    b: cleanZero((channels[2] + m) * 255),
    a: clamp(hsl.a, 0, 1)
  };
}

export function formatNumber(value: number, precision = 2): string {
  const rounded = cleanZero(Number(value.toFixed(precision)));
  return String(rounded);
}

function hexByte(value: number): string {
  return Math.round(clamp(value, 0, 255)).toString(16).padStart(2, '0').toUpperCase();
}

export function formatColor(color: Color): ColorFormats {
  const r = Math.round(clamp(color.r, 0, 255));
  const g = Math.round(clamp(color.g, 0, 255));
  const b = Math.round(clamp(color.b, 0, 255));
  const a = clamp(color.a, 0, 1);
  const hsl = rgbToHsl({ ...color, r, g, b, a });
  const hex = `#${hexByte(r)}${hexByte(g)}${hexByte(b)}`;
  const alpha = formatNumber(a, 3);
  const h = formatNumber(hsl.h, 1);
  const s = formatNumber(hsl.s, 1);
  const l = formatNumber(hsl.l, 1);
  return {
    hex,
    hexa: `${hex}${hexByte(a * 255)}`,
    rgb: `rgb(${r}, ${g}, ${b})`,
    rgba: `rgba(${r}, ${g}, ${b}, ${alpha})`,
    hsl: `hsl(${h}, ${s}%, ${l}%)`,
    hsla: `hsla(${h}, ${s}%, ${l}%, ${alpha})`
  };
}

export function compositeColors(foreground: Color, background: Color): Color {
  const alpha = foreground.a + background.a * (1 - foreground.a);
  if (alpha === 0) return { r: 0, g: 0, b: 0, a: 0 };
  return {
    r: (foreground.r * foreground.a + background.r * background.a * (1 - foreground.a)) / alpha,
    g: (foreground.g * foreground.a + background.g * background.a * (1 - foreground.a)) / alpha,
    b: (foreground.b * foreground.a + background.b * background.a * (1 - foreground.a)) / alpha,
    a: alpha
  };
}

export function relativeLuminance(color: Color): number {
  const linearize = (channel: number) => {
    const value = clamp(channel, 0, 255) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linearize(color.r) + 0.7152 * linearize(color.g) + 0.0722 * linearize(color.b);
}

export function contrastRatio(first: Color, second: Color): number {
  const firstLuminance = relativeLuminance(first);
  const secondLuminance = relativeLuminance(second);
  return (Math.max(firstLuminance, secondLuminance) + 0.05) / (Math.min(firstLuminance, secondLuminance) + 0.05);
}

export function evaluateContrast(foreground: Color, background: Color): ContrastResult {
  if (background.a < 1) {
    return {
      ratio: null, effectiveForeground: null, definitive: false,
      message: 'A translucent background has an unknown backing color, so a definitive WCAG result is unavailable.',
      aaNormal: null, aaLarge: null, aaaNormal: null, aaaLarge: null
    };
  }
  const effectiveForeground = foreground.a < 1 ? compositeColors(foreground, background) : foreground;
  const ratio = contrastRatio(effectiveForeground, background);
  return {
    ratio, effectiveForeground, definitive: true,
    message: foreground.a < 1 ? 'Foreground alpha was composited over the opaque background.' : 'Definitive result for two opaque rendered colors.',
    aaNormal: ratio >= 4.5, aaLarge: ratio >= 3, aaaNormal: ratio >= 7, aaaLarge: ratio >= 4.5
  };
}

export type ColorAdjustment = 'lighten' | 'darken' | 'saturate' | 'desaturate';

export function adjustColor(color: Color, adjustment: ColorAdjustment, amount = 5): Color {
  const hsl = rgbToHsl(color);
  if (adjustment === 'lighten') hsl.l = clamp(hsl.l + amount, 0, 100);
  if (adjustment === 'darken') hsl.l = clamp(hsl.l - amount, 0, 100);
  if (adjustment === 'saturate') hsl.s = clamp(hsl.s + amount, 0, 100);
  if (adjustment === 'desaturate') hsl.s = clamp(hsl.s - amount, 0, 100);
  return hslToRgb(hsl);
}

export function colorFromChannels(r: number, g: number, b: number, a: number): Color {
  if (![r, g, b, a].every(Number.isFinite)) throw new ColorParseError('All color channels must be valid numbers.');
  if (r < 0 || r > 255) throw new ColorParseError('Red must be between 0 and 255.');
  if (g < 0 || g > 255) throw new ColorParseError('Green must be between 0 and 255.');
  if (b < 0 || b > 255) throw new ColorParseError('Blue must be between 0 and 255.');
  if (a < 0 || a > 1) throw new ColorParseError('Alpha must be between 0 and 1.');
  return { r, g, b, a };
}

export function colorFromHslChannels(h: number, s: number, l: number, a: number): Color {
  if (![h, s, l, a].every(Number.isFinite)) throw new ColorParseError('All HSL channels must be valid numbers.');
  if (s < 0 || s > 100) throw new ColorParseError('Saturation must be between 0% and 100%.');
  if (l < 0 || l > 100) throw new ColorParseError('Lightness must be between 0% and 100%.');
  if (a < 0 || a > 1) throw new ColorParseError('Alpha must be between 0 and 1.');
  return hslToRgb({ h: normalizeHue(h), s, l, a });
}
