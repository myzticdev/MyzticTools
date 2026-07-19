export const MAX_TABLE_COLUMNS = 25;
export const MAX_TABLE_ROWS = 250;
export const MAX_IMPORT_CHARACTERS = 1_048_576;

export type ColumnAlignment = 'left' | 'center' | 'right';
export type ImportDelimiter = 'auto' | 'csv' | 'tsv';

export interface MarkdownTable {
  headers: string[];
  rows: string[][];
  alignments: ColumnAlignment[];
}

export interface ImportResult {
  table: MarkdownTable;
  delimiter: 'csv' | 'tsv';
  normalized: boolean;
}

export function createDefaultTable(): MarkdownTable {
  return {
    headers: ['Column 1', 'Column 2', 'Column 3'],
    rows: [
      ['Cell 1', 'Cell 2', 'Cell 3'],
      ['Cell 4', 'Cell 5', 'Cell 6'],
      ['Cell 7', 'Cell 8', 'Cell 9']
    ],
    alignments: ['left', 'left', 'left']
  };
}

export function createExampleTable(): MarkdownTable {
  return {
    headers: ['Feature', 'Status', 'Owner'],
    rows: [
      ['Accessible editor', 'Complete', 'Team Alpha'],
      ['CSV import', 'In progress', 'Team Beta'],
      ['Documentation', 'Planned', 'Team Gamma']
    ],
    alignments: ['left', 'center', 'right']
  };
}

function escapeMarkdownLine(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\\/g, '\\\\')
    .replace(/\|/g, '\\|');
}

export function escapeMarkdownCell(value: string): string {
  return value.replace(/\r\n?/g, '\n').split('\n').map(escapeMarkdownLine).join('<br>');
}

function separator(alignment: ColumnAlignment, width: number): string {
  if (alignment === 'center') return `:${'-'.repeat(Math.max(3, width - 2))}:`;
  if (alignment === 'right') return `${'-'.repeat(Math.max(3, width - 1))}:`;
  return '-'.repeat(Math.max(3, width));
}

export function generateMarkdown(table: MarkdownTable, compact = false): string {
  const escapedHeaders = table.headers.map(escapeMarkdownCell);
  const escapedRows = table.rows.map((row) => table.headers.map((_, index) => escapeMarkdownCell(row[index] ?? '')));
  const widths = table.headers.map((_, index) => compact ? 3 : Math.max(
    3,
    escapedHeaders[index].length,
    ...escapedRows.map((row) => row[index].length)
  ));
  const rowLine = (cells: string[]) => `| ${cells.map((cell, index) => compact ? cell : cell.padEnd(widths[index])).join(' | ')} |`;
  const separators = table.alignments.map((alignment, index) => separator(alignment ?? 'left', widths[index]));
  return [rowLine(escapedHeaders), rowLine(separators), ...escapedRows.map(rowLine)].join('\n');
}

function detectDelimiter(input: string): 'csv' | 'tsv' {
  let quoted = false;
  let commas = 0;
  let tabs = 0;
  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];
    if (character === '"') {
      if (quoted && input[index + 1] === '"') index += 1;
      else quoted = !quoted;
    } else if (!quoted && character === '\t') tabs += 1;
    else if (!quoted && character === ',') commas += 1;
    else if (!quoted && (character === '\n' || character === '\r')) break;
  }
  return tabs > commas ? 'tsv' : 'csv';
}

function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  let afterQuote = false;

  const finishField = () => {
    row.push(field);
    field = '';
    afterQuote = false;
  };
  const finishRow = () => {
    finishField();
    rows.push(row);
    row = [];
  };

  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];
    if (quoted) {
      if (character === '"' && input[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
        afterQuote = true;
      } else {
        field += character;
      }
    } else if (afterQuote) {
      if (character === ',') finishField();
      else if (character === '\n') finishRow();
      else if (character === '\r' && input[index + 1] === '\n') {
        finishRow();
        index += 1;
      } else if (character === '\r') finishRow();
      else throw new Error('Malformed CSV: unexpected text after a closing quote.');
    } else if (character === '"') {
      if (field.length > 0) throw new Error('Malformed CSV: a quoted field must begin with a quote.');
      quoted = true;
    } else if (character === ',') finishField();
    else if (character === '\n') finishRow();
    else if (character === '\r' && input[index + 1] === '\n') {
      finishRow();
      index += 1;
    } else if (character === '\r') finishRow();
    else field += character;
  }

  if (quoted) throw new Error('Malformed CSV: a quoted field was not closed.');
  if (field.length > 0 || row.length > 0 || afterQuote) finishRow();
  return rows;
}

function parseTsv(input: string): string[][] {
  const normalized = input.replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');
  if (lines.at(-1) === '') lines.pop();
  return lines.map((line) => line.split('\t'));
}

export function importDelimitedText(input: string, requested: ImportDelimiter = 'auto'): ImportResult {
  if (input.length > MAX_IMPORT_CHARACTERS) throw new Error('Import is larger than the 1 MB limit.');
  if (input.length === 0) throw new Error('Paste CSV or TSV text before importing.');
  const delimiter = requested === 'auto' ? detectDelimiter(input) : requested;
  const parsed = delimiter === 'csv' ? parseCsv(input) : parseTsv(input);
  if (parsed.length === 0) throw new Error('The imported text does not contain a header row.');
  const widest = Math.max(...parsed.map((row) => row.length));
  if (widest > MAX_TABLE_COLUMNS) throw new Error(`Import has ${widest} columns; the maximum is ${MAX_TABLE_COLUMNS}.`);
  const dataRowCount = Math.max(1, parsed.length - 1);
  if (dataRowCount > MAX_TABLE_ROWS) throw new Error(`Import has ${dataRowCount} data rows; the maximum is ${MAX_TABLE_ROWS}.`);
  const normalized = parsed.some((row) => row.length !== widest);
  const pad = (row: string[]) => Array.from({ length: widest }, (_, index) => row[index] ?? '');
  const headers = pad(parsed[0]);
  const rows = parsed.length > 1 ? parsed.slice(1).map(pad) : [Array(widest).fill('')];
  return { table: { headers, rows, alignments: Array(widest).fill('left') }, delimiter, normalized };
}

export function addRow(table: MarkdownTable, afterIndex = table.rows.length - 1): MarkdownTable {
  if (table.rows.length >= MAX_TABLE_ROWS) throw new Error(`A table can contain at most ${MAX_TABLE_ROWS} data rows.`);
  const rows = table.rows.map((row) => [...row]);
  rows.splice(Math.min(Math.max(afterIndex + 1, 0), rows.length), 0, Array(table.headers.length).fill(''));
  return { ...table, rows };
}

export function removeRow(table: MarkdownTable, index: number): MarkdownTable {
  if (table.rows.length <= 1) throw new Error('A table must contain at least 1 data row.');
  return { ...table, rows: table.rows.filter((_, rowIndex) => rowIndex !== index) };
}

export function duplicateRow(table: MarkdownTable, index: number): MarkdownTable {
  if (table.rows.length >= MAX_TABLE_ROWS) throw new Error(`A table can contain at most ${MAX_TABLE_ROWS} data rows.`);
  const rows = table.rows.map((row) => [...row]);
  rows.splice(index + 1, 0, [...rows[index]]);
  return { ...table, rows };
}

export function moveRow(table: MarkdownTable, from: number, to: number): MarkdownTable {
  if (from < 0 || from >= table.rows.length || to < 0 || to >= table.rows.length) return table;
  const rows = table.rows.map((row) => [...row]);
  const [moved] = rows.splice(from, 1);
  rows.splice(to, 0, moved);
  return { ...table, rows };
}

export function addColumn(table: MarkdownTable, afterIndex = table.headers.length - 1): MarkdownTable {
  if (table.headers.length >= MAX_TABLE_COLUMNS) throw new Error(`A table can contain at most ${MAX_TABLE_COLUMNS} columns.`);
  const index = Math.min(Math.max(afterIndex + 1, 0), table.headers.length);
  const headers = [...table.headers];
  headers.splice(index, 0, `Column ${table.headers.length + 1}`);
  const alignments = [...table.alignments];
  alignments.splice(index, 0, 'left');
  return { headers, alignments, rows: table.rows.map((row) => [...row.slice(0, index), '', ...row.slice(index)]) };
}

export function removeColumn(table: MarkdownTable, index: number): MarkdownTable {
  if (table.headers.length <= 1) throw new Error('A table must contain at least 1 heading column.');
  return {
    headers: table.headers.filter((_, columnIndex) => columnIndex !== index),
    alignments: table.alignments.filter((_, columnIndex) => columnIndex !== index),
    rows: table.rows.map((row) => row.filter((_, columnIndex) => columnIndex !== index))
  };
}

export function moveColumn(table: MarkdownTable, from: number, to: number): MarkdownTable {
  if (from < 0 || from >= table.headers.length || to < 0 || to >= table.headers.length) return table;
  const move = <T>(values: T[]) => {
    const copy = [...values];
    const [value] = copy.splice(from, 1);
    copy.splice(to, 0, value);
    return copy;
  };
  return { headers: move(table.headers), alignments: move(table.alignments), rows: table.rows.map(move) };
}
