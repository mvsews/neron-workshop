import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

test('lock screen sets resolve to unique noninteractive layouts with a visible compact clock', () => {
  const load = path => JSON.parse(readFileSync(new URL(`./lockscreen/${path}.json`, import.meta.url), 'utf8'));
  const widgets = load('widgets/index');
  const layouts = load('layouts/index');
  const profiles = load('profiles/index');
  const seen = new Set();
  function check(rows) {
    assert.ok(typeof rows === 'string' && rows.length <= 280 && !seen.has(rows));
    seen.add(rows);
    const parts = rows.split(';');
    assert.ok(parts.length <= 5);
    assert.match(parts[0], /^clock:(3[2-9]|[4-7]\d|80):(FFFFFF|CCCCCC|95CCFF|BB99FF|88CC99|FFCC88):always:/);
    assert.equal(new Set(parts.map(row => row.split(':')[0])).size, parts.length);
    for (const row of parts) assert.match(row, /^(clock|date|mascot|status|progress|battery|alarm|weather|line):([1-7]\d|80):(?!000000)[0-9A-F]{6}:(always|idle|active|charging):(left|right|center)$/);
  }
  for (const profile of Object.values(profiles)) {
    assert.deepEqual(Object.keys(profile).sort(), ['charging', 'night', 'normal']);
    for (const name of Object.values(profile)) assert.ok(Object.hasOwn(layouts, name));
  }
  for (const names of Object.values(layouts)) check(names.map(name => widgets[name]).join(';'));
  assert.deepEqual(new Set(Object.values(layouts).flat()), new Set(Object.keys(widgets)));
  for (const file of readdirSync(new URL('./lockscreen/layouts/', import.meta.url))) {
    if (file === 'index.json') continue;
    assert.match(file, /^nr_[a-f0-9]{20}\.json$/);
    const layout = load('layouts/' + file.slice(0, -5));
    assert.deepEqual(layout, { format: 1, rows: layout.rows });
    check(layout.rows);
  }
});
