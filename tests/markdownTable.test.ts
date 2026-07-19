import { describe, expect, it } from 'vitest';
import {
  MAX_TABLE_COLUMNS, MAX_TABLE_ROWS, addColumn, addRow, createDefaultTable, duplicateRow,
  generateMarkdown, importDelimitedText, moveColumn, moveRow, removeColumn, removeRow
} from '../src/lib/markdownTable';

describe('Markdown table generation', () => {
  it('generates a basic table with consistent rows', () => {
    const output = generateMarkdown(createDefaultTable(), true);
    expect(output.split('\n')).toHaveLength(5);
    expect(output).toContain('| Column 1 | Column 2 | Column 3 |');
    expect(output).toContain('| --- | --- | --- |');
  });
  it('supports one column and empty cells', () => {
    expect(generateMarkdown({ headers: ['Only'], rows: [['']], alignments: ['left'] }, true)).toBe('| Only |\n| --- |\n|  |');
  });
  it.each([
    ['left', '---'], ['center', ':---:'], ['right', '---:']
  ] as const)('generates %s alignment', (alignment, marker) => {
    expect(generateMarkdown({ headers: ['A'], rows: [['B']], alignments: [alignment] }, true).split('\n')[1]).toBe(`| ${marker} |`);
  });
  it('supports mixed alignments', () => {
    const output = generateMarkdown({ headers: ['A', 'B', 'C'], rows: [['1', '2', '3']], alignments: ['left', 'center', 'right'] }, true);
    expect(output).toContain('| --- | :---: | ---: |');
  });
  it('escapes pipes and literal backslashes in the correct order', () => {
    const output = generateMarkdown({ headers: ['A'], rows: [['C:\\path | value']], alignments: ['left'] }, true);
    expect(output).toContain('C:\\\\path \\| value');
  });
  it('converts multiline cells and preserves backticks', () => {
    expect(generateMarkdown({ headers: ['A'], rows: [['`one`\ntwo']], alignments: ['left'] }, true)).toContain('`one`<br>two');
  });
  it('supports Unicode and emoji', () => {
    expect(generateMarkdown({ headers: ['名称'], rows: [['Hello 👋']], alignments: ['left'] }, true)).toContain('Hello 👋');
  });
  it('escapes HTML so generated preview data remains text', () => {
    expect(generateMarkdown({ headers: ['A'], rows: [['<img src=x onerror=alert(1)>']], alignments: ['left'] }, true)).toContain('&lt;img src=x onerror=alert(1)&gt;');
  });
  it('uses readable separators with at least three hyphens', () => {
    const separator = generateMarkdown({ headers: ['Long heading'], rows: [['x']], alignments: ['center'] }).split('\n')[1];
    expect(separator.match(/-/g)?.length).toBeGreaterThanOrEqual(3);
  });
});

describe('CSV and TSV import', () => {
  it('parses CSV, empty fields, and a final row without a newline', () => {
    expect(importDelimitedText('A,B,C\n1,,3', 'csv').table.rows).toEqual([['1', '', '3']]);
  });
  it('parses quoted commas and escaped quotes', () => {
    expect(importDelimitedText('Name,Note\r\n"Doe, Jane","Said ""hello"""', 'csv').table.rows[0]).toEqual(['Doe, Jane', 'Said "hello"']);
  });
  it('parses TSV with CRLF and empty fields', () => {
    expect(importDelimitedText('A\tB\tC\r\n1\t\t3', 'tsv').table.rows).toEqual([['1', '', '3']]);
  });
  it('auto-detects TSV', () => expect(importDelimitedText('A\tB\n1\t2').delimiter).toBe('tsv'));
  it('normalizes inconsistent rows to the widest row', () => {
    const result = importDelimitedText('A,B\n1\n2,3,4', 'csv');
    expect(result.normalized).toBe(true);
    expect(result.table.headers).toEqual(['A', 'B', '']);
    expect(result.table.rows[0]).toEqual(['1', '', '']);
  });
  it('rejects malformed quoted CSV', () => expect(() => importDelimitedText('A,B\n"broken,2', 'csv')).toThrow(/not closed/));
});

describe('table operations', () => {
  it('adds, removes, duplicates, and reorders rows', () => {
    let table = createDefaultTable();
    table = addRow(table, 0);
    expect(table.rows).toHaveLength(4);
    table = removeRow(table, 1);
    table = duplicateRow(table, 0);
    expect(table.rows[1]).toEqual(table.rows[0]);
    table = moveRow(table, 0, 2);
    expect(table.rows[2]).toEqual(['Cell 1', 'Cell 2', 'Cell 3']);
  });
  it('adds, removes, and reorders columns', () => {
    let table = addColumn(createDefaultTable(), 0);
    expect(table.headers).toHaveLength(4);
    table = removeColumn(table, 1);
    table = moveColumn(table, 0, 2);
    expect(table.headers).toEqual(['Column 2', 'Column 3', 'Column 1']);
  });
  it('enforces minimum rows and columns', () => {
    const one = { headers: ['A'], rows: [['']], alignments: ['left'] as ('left')[] };
    expect(() => removeRow(one, 0)).toThrow(/at least 1 data row/);
    expect(() => removeColumn(one, 0)).toThrow(/at least 1 heading column/);
  });
  it('enforces maximum rows and columns', () => {
    const rows = { headers: ['A'], rows: Array.from({ length: MAX_TABLE_ROWS }, () => ['']), alignments: ['left'] as ('left')[] };
    const columns = { headers: Array(MAX_TABLE_COLUMNS).fill('A'), rows: [Array(MAX_TABLE_COLUMNS).fill('')], alignments: Array(MAX_TABLE_COLUMNS).fill('left') as ('left')[] };
    expect(() => addRow(rows)).toThrow(/at most 250/);
    expect(() => addColumn(columns)).toThrow(/at most 25/);
  });
});
