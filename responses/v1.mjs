import { blockNames, renderBlock, blockStyles, calculatorScript } from './workshop-blocks.mjs';

const text = { type: 'string', minLength: 1, maxLength: 300 };
const cell = { type: ['string', 'number', 'null'], maxLength: 300 };
const types = ['table', 'comparison', 'bars', ...blockNames];
const fields = {
    template: { type: 'string', enum: types },
    columns: { type: 'array', minItems: 2, maxItems: 8, items: text },
    rows: { type: 'array', minItems: 1, maxItems: 100,
      items: { type: 'array', minItems: 2, maxItems: 8, items: cell } },
    percent: { type: 'boolean', description: 'Only for bars showing shares out of 100. Values in percentage points.' },
    operation: { type: 'string', enum: ['add', 'subtract', 'multiply', 'divide', 'percent'], description: 'Calculator only. percent = first × second / 100.' },
};
export const workshopSchema = {
  type: 'object', additionalProperties: false, required: ['template'],
  description: 'Workshop v1. Provide columns and rows except for composite (sections only). Localize labels and units. table: exact lookups; comparison: feature then options; metrics: label,value[,change]; dashboard: label,value,percent; line_chart: ascending numeric x,y or null; bars/donut: label,amount; timeline: when,event; checklist: task,0 or 1; steps/report: heading,text; progress: label,0–100; calculator: two label,number rows plus operation. Use null for missing bars. See router_guide documents.',
  properties: {
    ...fields, template: { type: 'string', enum: [...types, 'composite'] },
    sections: { type: 'array', minItems: 2, maxItems: 6, description: 'Composite only. Named non-composite blocks, 100 rows total.',
      items: { type: 'object', additionalProperties: false, required: ['title', 'template', 'columns', 'rows'],
        properties: { ...fields, title: { ...text, maxLength: 160 } } } },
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

function renderSection(input) {
  const { template, columns, rows, percent } = input ?? {};
  const bars = template === 'bars';
  if (!types.includes(template) || Object.keys(input).some(key => !Object.hasOwn(fields, key)) ||
      (input.operation !== undefined && template !== 'calculator') ||
      (percent !== undefined && (!bars || typeof percent !== 'boolean'))) {
    throw new Error('Unknown template or field. percent is only for bars; operation is only for calculator.');
  }
  if (!Array.isArray(columns) || columns.length < 2 || columns.length > (bars ? 2 : 8) ||
      !columns.every(label => typeof label === 'string' && label.trim() && label.length <= 300)) {
    throw new Error('Expected 2–8 nonempty column labels (exactly 2 for bars).');
  }
  const validCell = value => value === null || Number.isFinite(value) || (typeof value === 'string' && value.length <= 300);
  if (!Array.isArray(rows) || !rows.length || rows.length > 100 || !rows.every(row =>
    Array.isArray(row) && row.length === columns.length && row.every(validCell) &&
    (template === 'table' || template === 'line_chart' || (typeof row[0] === 'string' && row[0].trim())) &&
    (!bars || row[1] === null || (Number.isFinite(row[1]) && row[1] >= 0 && (!percent || row[1] <= 100))))) {
    throw new Error('Expected 1–100 matching rows with nonblank labels except table or numeric line_chart x. Bars require nonnegative numbers or null (shares ≤100).');
  }
  if (blockNames.includes(template)) return renderBlock(input, escapeText);
  const maximum = bars && !percent ? Math.max(...rows.map(row => row[1] ?? 0)) || 1 : 100;
  const numeric = columns.map((label, index) => rows.every(row => row[index] === null || typeof row[index] === 'number'));
  const align = index => numeric[index] ? ' class="numeric"' : '';
  const header = columns.map((label, index) => `<th scope="col"${align(index)}>${escapeText(label)}</th>`).join('');
  const body = rows.map(row => '<tr>' + row.map((value, index) => {
    if (!index && template !== 'table') return `<th scope="row">${escapeText(value)}</th>`;
    const bar = bars && value !== null ? `<div class="track" aria-hidden="true"><div style="width:${value / maximum * 100}%"></div></div>` : '';
    return `<td${align(index)}>${escapeText(value)}${bar}</td>`;
  }).join('') + '</tr>').join('');
  return `<div class="workshop ${template}" tabindex="0"><table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></div>`;
}

export function renderWorkshop(input) {
  if (input?.template !== 'composite') {
    const body = renderSection(input);
    return styles + (blockNames.includes(input.template) ? blockStyles : '') + body + (input.template === 'calculator' ? calculatorScript : '');
  }
  const { sections } = input;
  if (Object.keys(input).length !== 2 || !Array.isArray(sections) || sections.length < 2 || sections.length > 6 ||
      sections.reduce((sum, section) => sum + (section?.rows?.length ?? 101), 0) > 100) {
    throw new Error('Composite expects only 2–6 flat sections with up to 100 rows total.');
  }
  const body = sections.map(({ title, ...section }) => {
    if (typeof title !== 'string' || !title.trim() || title.length > 160) throw new Error('Each section needs a short title.');
    return `<section><h3>${escapeText(title)}</h3>${renderSection(section)}</section>`;
  }).join('');
  return `${styles}${blockStyles}<div class="ws-pack">${body}</div>` + (sections.some(section => section.template === 'calculator') ? calculatorScript : '');
}
