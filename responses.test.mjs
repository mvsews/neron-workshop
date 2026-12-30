import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { renderWorkshop, workshopSchema } from './responses/v1.mjs';

const examples = JSON.parse(readFileSync(new URL('./responses/examples.json', import.meta.url), 'utf8'));
test('each template has a working example', () => {
  assert.deepEqual(examples.map(item => item.template), workshopSchema.properties.template.enum);
  for (const example of examples) assert.match(renderWorkshop(example), /<table>/);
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
