import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { renderWorkshop, workshopSchema } from './responses/v1.mjs';

const examples = JSON.parse(readFileSync(new URL('./responses/examples.json', import.meta.url), 'utf8'));
test('each template has a working example', () => {
  assert.deepEqual(examples.map(item => item.template), workshopSchema.properties.template.enum);
  for (const example of examples) assert.match(renderWorkshop(example), /class="workshop /);
});
test('blocks reject invalid data and never interpolate labels into code', () => {
  const byName = Object.fromEntries(examples.map(item => [item.template, item]));
  for (const [name, rows] of Object.entries({ dashboard: [['Disk', 5, 110]], line_chart: [[2, 2], [2, 5]],
    progress: [['Step', -1]], donut: [['Disk', 0]], timeline: [['Now', 4]], checklist: [['Test', true]],
    steps: [['Title', null]], report: [['Title', '']], calculator: [['Price', 1]] })) {
    assert.throws(() => renderWorkshop({ ...byName[name], rows }));
  }
  for (const operation of ['eval', 'constructor', '__proto__', 'toString']) {
    assert.throws(() => renderWorkshop({ ...byName.calculator, operation }));
  }
  for (const example of examples.slice(3, -1)) {
    const html = renderWorkshop({ ...example, columns: example.columns.map(() => '</style><script>alert(1)</script>') });
    assert.ok(!html.includes('alert(1)</script>'));
    assert.ok(html.includes('&lt;script&gt;'));
  }
  assert.match(renderWorkshop(byName.line_chart), /d="M12 148L[^"M]+M/);
});

test('composite is flat, bounded and uses a single fixed calculator script', () => {
  const section = { ...examples.find(item => item.template === 'calculator'), title: '<img src=x>' };
  const composite = sections => renderWorkshop({ template: 'composite', sections });
  const html = composite([section, section]);
  assert.equal(html.match(/<script>/g).length, 1);
  assert.doesNotMatch(html, /<img/);
  for (const sections of [[section], Array(7).fill(section), [section, { ...section, template: 'composite' }],
    [section, { ...examples[0], title: 'Too many', rows: Array(99).fill(examples[0].rows[0]) }]]) {
    assert.throws(() => composite(sections));
  }
});

test('share scale is fixed, missing values are not zero', () => {
  const html = renderWorkshop(examples[2]);
  assert.match(html, /width:72%/);
  assert.match(html, /width:0%/);
  assert.match(html, />—<\/td>/);
  assert.match(renderWorkshop({ ...examples[2], percent: false }), /width:100%/);
});
test('labels and values cannot inject markup', () => {
  const label = '</style><script>alert(1)</script>';
  const html = renderWorkshop({ template: 'comparison', columns: [label, 'B'], rows: [[label, label]] });
  assert.doesNotMatch(html, /<script>/);
  assert.equal(html.match(/&lt;script&gt;/g).length, 3);
});
test('invalid templates, shapes and unsafe numbers fail closed', () => {
  for (const change of [{ template: 'custom' }, { rows: [] }, { rows: [['A']] }, { rows: [['A', -1]] },
    { rows: [['A', 101]] }, { rows: [['A', Infinity]] }, { rows: [['A', '1']] }, { extra: true },
    { columns: ['A', 'B', 'C'] }, { rows: Array(101).fill(['A', 1]) }]) {
    assert.throws(() => renderWorkshop({ ...examples[2], ...change }));
  }
});
