export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

export interface JsonResult {
  ok: boolean;
  output: string;
  value?: JsonValue;
  error?: string;
  line?: number;
  column?: number;
}

const emptyResult = (): JsonResult => ({
  ok: false,
  output: '',
  error: 'Enter JSON to continue.'
});

export function locateJsonError(input: string, message: string): Pick<JsonResult, 'line' | 'column'> {
  const match = message.match(/position\s+(\d+)/i) ?? message.match(/at\s+position\s+(\d+)/i);
  if (!match) return {};

  const position = Math.min(Number(match[1]), input.length);
  const beforeError = input.slice(0, position);
  const lines = beforeError.split('\n');
  return {
    line: lines.length,
    column: (lines.at(-1)?.length ?? 0) + 1
  };
}

export function validateJson(input: string): JsonResult {
  if (input.trim() === '') return emptyResult();

  try {
    const value = JSON.parse(input) as JsonValue;
    return { ok: true, output: input, value };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown JSON parsing error.';
    const location = locateJsonError(input, message);
    const locationText = location.line
      ? ` (line ${location.line}, column ${location.column})`
      : '';

    return {
      ok: false,
      output: '',
      error: `Invalid JSON${locationText}: ${message}`,
      ...location
    };
  }
}

export function formatJson(input: string, spaces = 2): JsonResult {
  const validation = validateJson(input);
  if (!validation.ok) return validation;

  return {
    ...validation,
    output: JSON.stringify(validation.value, null, spaces)
  };
}

export function minifyJson(input: string): JsonResult {
  const validation = validateJson(input);
  if (!validation.ok) return validation;

  return {
    ...validation,
    output: JSON.stringify(validation.value)
  };
}
