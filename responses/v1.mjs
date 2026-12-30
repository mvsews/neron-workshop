const text = { type: 'string', minLength: 1, maxLength: 300 };
const cell = { type: ['string', 'number', 'null'], maxLength: 300 };
export const workshopSchema = {
  type: 'object', additionalProperties: false, required: ['template', 'columns', 'rows'],
  description: 'Workshop v1. table: exact lookups; comparison: first column is the feature, remaining columns are options; bars: exactly two columns (label, nonnegative number), include unit in header. Use null for missing data. Localize labels.',
  properties: {
    template: { type: 'string', enum: ['table', 'comparison', 'bars'] },
    columns: { type: 'array', minItems: 2, maxItems: 8, items: text },
    rows: { type: 'array', minItems: 1, maxItems: 100,
      items: { type: 'array', minItems: 2, maxItems: 8, items: cell } },
    percent: { type: 'boolean', description: 'Only for bars showing shares out of 100. Values in percentage points.' },
  },
};

function escapeText(value) {
  return String(value ?? '—').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

const styles = `<style>
.workshop{overflow:auto;max-height:36rem;border:1px solid var(--border,#ddd);border-radius:var(--radius,12px);font:14px/1.45 var(--font-sans,system-ui);font-variant-numeric:tabular-nums}
.workshop table{width:100%;border-spacing:0;text-align:start;color:inherit;font:inherit}
.workshop :is(th,td){padding:10px 12px;min-width:6rem;text-align:start;vertical-align:top;overflow-wrap:anywhere}
.workshop thead th{position:sticky;top:0;background:var(--muted,#eff2f6);z-index:1}
.workshop tbody :is(th,td){border-top:1px solid var(--border,#ddd)}
.workshop tbody tr:hover{background:var(--muted,#eff2f6)}
.workshop .numeric{text-align:end}
.workshop.comparison tr>:first-child{position:sticky;left:0;background:var(--accent,#eaf2ff);width:30%;max-width:40vw}
.workshop.comparison thead th:first-child{z-index:2}
.workshop.bars td{width:62%}
.workshop .track{margin-top:4px;background:var(--border,#ddd);border-radius:5px;overflow:hidden}
.workshop .track div{height:8px;background:var(--primary,#306bcc)}
</style>`;

export function renderWorkshop(input) {
  const { template, columns, rows, percent } = input ?? {};
  const bars = template === 'bars';
  if (!workshopSchema.properties.template.enum.includes(template) ||
      Object.keys(input).some(key => !Object.hasOwn(workshopSchema.properties, key)) ||
      (percent !== undefined && (!bars || typeof percent !== 'boolean'))) {
    throw new Error('Expected table, comparison or bars; percent is only for bars.');
  }
  if (!Array.isArray(columns) || columns.length < 2 || columns.length > (bars ? 2 : 8) ||
      !columns.every(label => typeof label === 'string' && label.trim() && label.length <= 300)) {
    throw new Error('Expected 2–8 nonempty column labels (exactly 2 for bars).');
  }
  const validCell = value => value === null || Number.isFinite(value) || (typeof value === 'string' && value.length <= 300);
  if (!Array.isArray(rows) || !rows.length || rows.length > 100 || !rows.every(row =>
    Array.isArray(row) && row.length === columns.length && row.every(validCell) &&
    (template === 'table' || (typeof row[0] === 'string' && row[0].trim())) &&
    (!bars || row[1] === null || (Number.isFinite(row[1]) && row[1] >= 0 && (!percent || row[1] <= 100))))) {
    throw new Error('Expected 1–100 matching rows. Use text row labels for comparison/bars and nonnegative numbers or null for bars (shares ≤100).');
  }
  const maximum = bars && !percent ? Math.max(...rows.map(row => row[1] ?? 0)) || 1 : 100;
  const numeric = columns.map((label, index) => rows.every(row => row[index] === null || typeof row[index] === 'number'));
  const align = index => numeric[index] ? ' class="numeric"' : '';
  const header = columns.map((label, index) => `<th scope="col"${align(index)}>${escapeText(label)}</th>`).join('');
  const body = rows.map(row => '<tr>' + row.map((value, index) => {
    if (!index && template !== 'table') return `<th scope="row">${escapeText(value)}</th>`;
    const bar = bars && value !== null ? `<div class="track" aria-hidden="true"><div style="width:${value / maximum * 100}%"></div></div>` : '';
    return `<td${align(index)}>${escapeText(value)}${bar}</td>`;
  }).join('') + '</tr>').join('');
  return `${styles}<div class="workshop ${template}" tabindex="0"><table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></div>`;
}
