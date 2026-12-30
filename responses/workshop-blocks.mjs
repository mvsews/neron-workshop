export const blockNames = ['metrics', 'dashboard', 'line_chart', 'donut', 'timeline', 'checklist', 'steps', 'progress', 'calculator', 'report'];

export const blockStyles = `<style>
.ws-pack{display:grid;gap:18px}.ws-pack section{min-width:0}.ws-pack h3{font-size:16px;margin:0 0 8px}
.ws{padding:14px;overflow-wrap:anywhere}.ws *{min-width:0;box-sizing:border-box}
.ws .key{font-size:12px;color:var(--muted-foreground,#606875);margin-bottom:10px}
.ws .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(134px,100%),1fr));gap:8px}
.ws .tile{padding:12px;background:var(--muted,#eff2f6);border-radius:10px}
.ws .tile strong,.ws output{display:block;font-size:21px;margin:5px 0;color:var(--primary,#306bcc)}
.ws .pair{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
.ws .item{padding:9px 0}.ws .item+.item{border-top:1px solid var(--border,#ddd)}
.ws .badge{display:inline-grid;place-items:center;min-width:26px;height:26px;margin-right:8px;border-radius:50%;background:var(--accent,#edf3ff);color:var(--primary,#306bcc)}
.ws .event{padding:0 0 14px 16px;border-inline-start:2px solid var(--border,#ddd);position:relative}
.ws .event:before{content:'';position:absolute;inset-inline-start:-5px;top:6px;width:8px;height:8px;border-radius:50%;background:var(--primary,#306bcc)}
.ws .event b{color:var(--primary,#306bcc)}.ws .copy{white-space:pre-wrap;margin:5px 0}
.ws .ring{height:136px;width:136px;border-radius:50%;margin:8px auto 16px;display:grid;place-items:center}
.ws .ring:before{content:'';width:68%;height:68%;border-radius:50%;background:var(--background,white)}
.ws .dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px}
.ws svg{display:block;width:100%;height:auto;color:var(--primary,#306bcc)}
.ws label{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}
.ws input{accent-color:var(--primary,#306bcc);font:inherit;color:inherit}.ws input[type=checkbox]{width:19px;height:19px;flex:none}
.ws input:checked+span{text-decoration:line-through;color:var(--muted-foreground,#606875)}
.ws input[type=number]{width:46%;margin-inline-start:auto;background:var(--muted,#eff2f6);border:1px solid var(--border,#ddd);border-radius:8px;padding:8px}
</style>`;

const operations = { add: '+', subtract: '−', multiply: '×', divide: '÷', percent: '× %' };
export const calculatorScript = `<script>
for (const box of document.querySelectorAll('.ws [data-operation]')) {
  const update = () => {
    const [left,right] = Array.from(box.querySelectorAll('input'), input => input.valueAsNumber);
    const result = { add:left+right, subtract:left-right, multiply:left*right, divide:left/right, percent:left*right/100 }[box.dataset.operation];
    box.querySelector('output').textContent = Number.isFinite(result) ? String(Number(result.toPrecision(12))) : '—';
  };
  box.addEventListener('input', update);
  update();
}
</script>`;

function check(valid, message) {
  if (!valid) throw new Error(message);
}

function chart(rows) {
  const values = rows.map(row => row[1]).filter(Number.isFinite);
  check(rows.length >= 2 && values.length && rows.every(([position, value], index) =>
    Number.isFinite(position) && (!index || position > rows[index - 1][0]) && (value === null || Number.isFinite(value))),
  'line_chart needs increasing numeric x and numeric y or null, with at least one measurement.');
  const low = Math.min(...values), high = Math.max(...values);
  const range = rows.at(-1)[0] - rows[0][0];
  check(Number.isFinite(range) && Number.isFinite(high - low), 'Chart range too large.');
  let path = '', dots = '', move = true;
  for (const [position, value] of rows) {
    if (value === null) { move = true; continue; }
    const horizontal = 12 + (position - rows[0][0]) / range * 456;
    const vertical = high === low ? 80 : 148 - (value - low) / (high - low) * 136;
    path += `${move ? 'M' : 'L'}${horizontal} ${vertical}`;
    dots += `<circle cx="${horizontal}" cy="${vertical}" r="4"><title>${position}: ${value}</title></circle>`;
    move = false;
  }
  return `<div class="pair"><span>↑ ${low} … ${high}</span><span>→ ${rows[0][0]} … ${rows.at(-1)[0]}</span></div>` +
    `<svg viewBox="0 0 480 160" aria-hidden="true"><path d="M12 12H468 M12 80H468 M12 148H468" stroke="currentColor" opacity=".2"/><path d="${path}" fill="none" stroke="currentColor" stroke-width="3"/><g fill="currentColor">${dots}</g></svg>`;
}

function meter(value) {
  return `<div class="track" aria-hidden="true"><div style="width:${value}%"></div></div>`;
}

export function renderBlock({ template, columns, rows, operation }, escape) {
  const labels = columns.map(escape);
  const width = columns.length;
  check(width === 2 || (width === 3 && ['metrics', 'dashboard'].includes(template)), 'Expected two columns, three for dashboard or metrics with change.');
  const percent = value => Number.isFinite(value) && value >= 0 && value <= 100;
  const items = render => rows.map(render).join('');
  let body;
  switch (template) {
    case 'metrics':
    case 'dashboard': {
      const dashboard = template === 'dashboard';
      check(!dashboard || (width === 3 && rows.every(row => percent(row[2]))), 'dashboard expects label, value, percent (0–100).');
      body = '<div class="grid">' + items(([label, value, change]) => `<div class="tile">${escape(label)}<strong>${escape(value)}</strong>${dashboard ? `${change}%${meter(change)}` : width === 3 ? escape(change) : ''}</div>`) + '</div>';
      break;
    }
    case 'line_chart':
      body = chart(rows) + items(([position, value]) => `<div class="pair item"><span>${position}</span><b>${escape(value)}</b></div>`);
      break;
    case 'donut': {
      const total = rows.reduce((sum, row) => sum + row[1], 0);
      check(rows.length <= 6 && total > 0 && Number.isFinite(total) && rows.every(row => Number.isFinite(row[1]) && row[1] >= 0), 'donut needs 1–6 nonnegative amounts with a positive total.');
      const colors = ['#3978cf','#c67d18','#22896c','#9460c6','#c24c7b','#397f95'];
      let cumulative = 0;
      const segments = rows.map((row, index) => {
        const start = cumulative;
        cumulative += row[1] / total * 100;
        return `${colors[index]} ${start}% ${cumulative}%`;
      });
      body = `<div class="ring" aria-hidden="true" style="background:conic-gradient(${segments.join(',')})"></div>` +
        items(([label, value], index) => `<div class="pair item"><span><i class="dot" style="background:${colors[index]}"></i>${escape(label)}</span><b>${value} · ${(value / total * 100).toFixed(1)}%</b></div>`);
      break;
    }
    case 'checklist':
      check(rows.every(row => [0, 1].includes(row[1])), 'checklist uses 0 or 1.');
      body = items(([label, done]) => `<label><input type="checkbox"${done ? ' checked' : ''}><span>${escape(label)}</span></label>`);
      break;
    case 'progress':
      check(rows.every(row => percent(row[1])), 'progress expects percentages from 0 to 100.');
      body = items(([label, value]) => `<div class="item"><div class="pair"><span>${escape(label)}</span><b>${value}%</b></div>${meter(value)}</div>`);
      break;
    case 'calculator':
      check(typeof operation === 'string' && Object.hasOwn(operations, operation) && rows.length === 2 && rows.every(row => Number.isFinite(row[1])), 'calculator needs an operation and two numeric operands.');
      body = `<div data-operation="${operation}">` + items(([label, value], index) => `<label>${index ? operations[operation] : ''} ${escape(label)}<input type="number" step="any" value="${value}"></label>`) + `<div class="pair item">${labels[1]}<output aria-live="polite"></output></div></div>`;
      break;
    default:
      check(rows.every(row => typeof row[1] === 'string' && row[1].trim()), 'timeline, steps and report require two nonempty text fields.');
      body = items(([label, copy], index) => `<div class="${template === 'timeline' ? 'event' : 'item'}">${template === 'steps' ? `<span class="badge">${index + 1}</span>` : ''}<b>${escape(label)}</b><p class="copy">${escape(copy)}</p></div>`);
  }
  return `<div class="workshop ws ${template}" tabindex="0"><div class="key">${labels.join(' · ')}</div>${body}</div>`;
}
