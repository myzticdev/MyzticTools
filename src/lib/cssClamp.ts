export type ClampUnit = 'px' | 'rem';
export type ClampUseCase = 'font-size' | 'spacing' | 'custom-property';
export type ClampPrecision = 2 | 3 | 4;

export interface ClampInput {
  minimum: string | number;
  maximum: string | number;
  unit: ClampUnit;
  minimumViewport: string | number;
  maximumViewport: string | number;
  rootFontSize: string | number;
  precision: ClampPrecision;
  useCase: ClampUseCase;
}

export interface ClampResult {
  minimum: number;
  maximum: number;
  minimumPx: number;
  maximumPx: number;
  minimumViewport: number;
  maximumViewport: number;
  rootFontSize: number;
  slope: number;
  vwCoefficient: number;
  interceptPx: number;
  intercept: number;
  unit: ClampUnit;
  precision: ClampPrecision;
  useCase: ClampUseCase;
  clampValue: string;
  declaration: string;
}

export interface ClampPreset {
  id: string;
  label: string;
  minimum: number;
  maximum: number;
  unit: ClampUnit;
  minimumViewport: number;
  maximumViewport: number;
  rootFontSize: number;
  precision: ClampPrecision;
  useCase: ClampUseCase;
}

export const CLAMP_PRESETS: ClampPreset[] = [
  { id: 'body', label: 'Fluid body text', minimum: 16, maximum: 20, unit: 'px', minimumViewport: 320, maximumViewport: 1280, rootFontSize: 16, precision: 3, useCase: 'font-size' },
  { id: 'heading', label: 'Fluid heading', minimum: 32, maximum: 64, unit: 'px', minimumViewport: 320, maximumViewport: 1280, rootFontSize: 16, precision: 3, useCase: 'font-size' },
  { id: 'spacing', label: 'Fluid spacing', minimum: 16, maximum: 48, unit: 'px', minimumViewport: 320, maximumViewport: 1280, rootFontSize: 16, precision: 3, useCase: 'spacing' },
  { id: 'gap', label: 'Fluid container gap', minimum: 12, maximum: 32, unit: 'px', minimumViewport: 320, maximumViewport: 1280, rootFontSize: 16, precision: 3, useCase: 'spacing' }
];

export class ClampValidationError extends Error {
  constructor(public field: keyof ClampInput, message: string) {
    super(message);
    this.name = 'ClampValidationError';
  }
}

const parseFinite = (value: string | number, field: keyof ClampInput, label: string): number => {
  if (typeof value === 'string' && value.trim() === '') throw new ClampValidationError(field, `${label} is required.`);
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) throw new ClampValidationError(field, `${label} must be a finite number.`);
  return parsed;
};

export function formatNumber(value: number, precision: ClampPrecision): string {
  const rounded = Number(value.toFixed(precision));
  return Object.is(rounded, -0) || rounded === 0 ? '0' : String(rounded);
}

export function generateDeclaration(value: string, useCase: ClampUseCase): string {
  if (useCase === 'font-size') return `font-size: ${value};`;
  if (useCase === 'spacing') return `padding: ${value};`;
  return `--fluid-value: ${value};`;
}

export function calculateClamp(input: ClampInput): ClampResult {
  if (input.unit !== 'px' && input.unit !== 'rem') throw new ClampValidationError('unit', 'Value unit must be px or rem.');
  if (![2, 3, 4].includes(input.precision)) throw new ClampValidationError('precision', 'Precision must be 2, 3, or 4 decimals.');
  if (!['font-size', 'spacing', 'custom-property'].includes(input.useCase)) throw new ClampValidationError('useCase', 'Choose a supported use case.');

  const minimum = parseFinite(input.minimum, 'minimum', 'Minimum value');
  const maximum = parseFinite(input.maximum, 'maximum', 'Maximum value');
  const minimumViewport = parseFinite(input.minimumViewport, 'minimumViewport', 'Minimum viewport width');
  const maximumViewport = parseFinite(input.maximumViewport, 'maximumViewport', 'Maximum viewport width');
  const rootFontSize = parseFinite(input.rootFontSize, 'rootFontSize', 'Root font size');

  if (rootFontSize < 1 || rootFontSize > 100) throw new ClampValidationError('rootFontSize', 'Root font size must be between 1px and 100px.');
  if (minimumViewport < 1 || minimumViewport > 10000) throw new ClampValidationError('minimumViewport', 'Minimum viewport width must be between 1px and 10,000px.');
  if (maximumViewport < 1 || maximumViewport > 10000) throw new ClampValidationError('maximumViewport', 'Maximum viewport width must be between 1px and 10,000px.');
  if (maximumViewport === minimumViewport) throw new ClampValidationError('maximumViewport', 'Maximum viewport width must be greater than the minimum viewport width.');
  if (maximumViewport < minimumViewport) throw new ClampValidationError('maximumViewport', 'Maximum viewport width cannot be smaller than the minimum viewport width.');
  if (minimum < 0) throw new ClampValidationError('minimum', 'Minimum value cannot be negative.');
  if (maximum <= minimum) throw new ClampValidationError('maximum', maximum === minimum ? 'Maximum value must differ from the minimum value to create a fluid range.' : 'Maximum value cannot be smaller than the minimum value.');

  const unitFactor = input.unit === 'rem' ? rootFontSize : 1;
  const minimumPx = minimum * unitFactor;
  const maximumPx = maximum * unitFactor;
  if (minimumPx > 10000) throw new ClampValidationError('minimum', 'Minimum value cannot exceed the equivalent of 10,000px.');
  if (maximumPx > 10000) throw new ClampValidationError('maximum', 'Maximum value cannot exceed the equivalent of 10,000px.');

  const slope = (maximumPx - minimumPx) / (maximumViewport - minimumViewport);
  const interceptPx = minimumPx - slope * minimumViewport;
  const intercept = interceptPx / unitFactor;
  const vwCoefficient = slope * 100;
  const minimumCss = `${formatNumber(minimum, input.precision)}${input.unit}`;
  const maximumCss = `${formatNumber(maximum, input.precision)}${input.unit}`;
  const interceptCss = `${formatNumber(intercept, input.precision)}${input.unit}`;
  const vwCss = `${formatNumber(vwCoefficient, input.precision)}vw`;
  const clampValue = `clamp(${minimumCss}, calc(${interceptCss} + ${vwCss}), ${maximumCss})`;

  return {
    minimum, maximum, minimumPx, maximumPx, minimumViewport, maximumViewport, rootFontSize,
    slope, vwCoefficient, interceptPx, intercept, unit: input.unit, precision: input.precision,
    useCase: input.useCase, clampValue, declaration: generateDeclaration(clampValue, input.useCase)
  };
}

export function computeValueAtViewport(result: ClampResult, viewportWidth: number): number {
  if (!Number.isFinite(viewportWidth)) throw new Error('Preview width must be a finite number.');
  const pixels = Math.min(result.maximumPx, Math.max(result.minimumPx, result.interceptPx + result.slope * viewportWidth));
  return result.unit === 'rem' ? pixels / result.rootFontSize : pixels;
}

export function getClampState(result: ClampResult, viewportWidth: number): 'minimum' | 'fluid' | 'maximum' {
  if (viewportWidth <= result.minimumViewport) return 'minimum';
  if (viewportWidth >= result.maximumViewport) return 'maximum';
  return 'fluid';
}

export function applyPreset(id: string): ClampInput {
  const preset = CLAMP_PRESETS.find((candidate) => candidate.id === id);
  if (!preset) throw new Error('Unknown clamp preset.');
  return { ...preset };
}
