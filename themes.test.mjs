import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const catalog = JSON.parse(readFileSync(new URL('./themes/index.json', import.meta.url), 'utf8'));
const identifier = /^[a-z][a-z0-9_-]{0,31}$/;
assert.equal(catalog.format, 1);
assert.ok(Object.keys(catalog.themes).length >= 4);

for (const [id, theme] of Object.entries(catalog.themes)) {
  test(`${id}: portable Home and complete independent profiles`, () => {
    assert.match(id, identifier);
    assert.deepEqual(Object.keys(theme).sort(), ['aod', 'description', 'home', 'lockscreen', 'title']);
    assert.ok(theme.title.trim() && theme.title.length <= 40 && theme.description.trim());
    assert.deepEqual(Object.keys(theme.home).sort(), ['layers', 'sky']);
    assert.ok(['twilight', 'aurora', 'night', 'rose'].includes(theme.home.sky));
    const placed = [];
    for (const [key, layer] of Object.entries(theme.home.layers)) {
      assert.match(key, identifier);
      assert.deepEqual(Object.keys(layer).sort(), ['h', 'sources', 'text', 'w', 'x', 'y']);
      const { x, y, w, h, sources, text } = layer;
      assert.ok([x, y, w, h].every(Number.isInteger));
      assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 100 && y + h <= 100);
      assert.ok(placed.every(other => x + w <= other.x || other.x + other.w <= x || y + h <= other.y || other.y + other.h <= y));
      placed.push(layer);
      assert.deepEqual([...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort(), Object.keys(sources).sort());
      assert.ok(Object.values(sources).length && Object.values(sources).every(value => ['time', 'clock', 'date', 'battery', 'charging', 'online', 'weatherC'].includes(value)));
    }
    assert.ok(placed.length);
    for (const surface of ['lockscreen', 'aod']) {
      assert.deepEqual(Object.keys(theme[surface]).sort(), ['charging', 'night', 'normal']);
      for (const layout of Object.values(theme[surface])) {
        const rows = layout.split(';');
        assert.ok(layout.length <= 280 && rows.length <= (surface === 'lockscreen' ? 5 : 8));
        assert.equal(new Set(rows.map(row => row.split(':')[0])).size, rows.length);
        assert.match(rows[0], /^clock:\d+:[0-9A-F]{6}:always:/);
        if (surface === 'lockscreen') assert.match(rows[0], /^clock:(3[2-9]|[4-7]\d|80):(FFFFFF|CCCCCC|95CCFF|BB99FF|88CC99|FFCC88):/);
        for (const row of rows) assert.match(row, /^(clock|date|mascot|status|progress|battery|alarm|weather|line):([1-7]\d|80):(?!000000)[A-F0-9]{6}:(always|active|idle|charging):(left|center|right)$/);
      }
    }
  });
}
