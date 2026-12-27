import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const raw = readFileSync(new URL('./catalog.json', import.meta.url), 'utf8');
const fields = ['text', 'sport', 'x', 'y', 'w', 'h', 'z', 'action', 'sources', 'state', 'interactions'];
const sources = ['time', 'clock', 'date', 'battery', 'charging', 'online', 'weatherC'];

function entries(value, min, max) {
  assert.ok(value && typeof value === 'object' && !Array.isArray(value));
  const items = Object.entries(value);
  assert.ok(items.length >= min && items.length <= max);
  return items;
}

function identifier(name) {
  assert.match(name, /^[a-zA-Z][a-zA-Z0-9_-]{0,31}$/);
  assert.ok(!['constructor', 'prototype'].includes(name));
}

function validate(catalog) {
  assert.deepEqual(Object.keys(catalog).sort(), ['format', 'presets', 'revision']);
  assert.equal(catalog.format, 1);
  assert.ok(Number.isInteger(catalog.revision) && catalog.revision > 0 && catalog.revision <= 999999999);
  for (const [key, page] of entries(catalog.presets, 1, 16)) {
    identifier(key);
    assert.match(key, /^(?!local_)[a-z][a-z0-9_]{0,23}$/);
    assert.deepEqual(Object.keys(page).sort(), ['layers', 'sky', 'title']);
    assert.ok(typeof page.title === 'string' && page.title.trim() && page.title.length <= 40);
    assert.doesNotMatch(page.title, /[\p{Cc}\p{Cf}]/u);
    assert.ok(['twilight', 'night', 'rose', 'aurora'].includes(page.sky));
    const sports = new Set();
    for (const [id, layer] of entries(page.layers, 1, 12)) {
      identifier(id);
      for (const [field] of entries(layer, 1, fields.length)) assert.ok(fields.includes(field), `${key}.${id}.${field}`);
      assert.notEqual('sport' in layer, 'text' in layer);
      if ('sport' in layer) {
        assert.ok(['ball', 'hoop'].includes(layer.sport) && !sports.has(layer.sport));
        sports.add(layer.sport);
      } else {
        assert.ok(typeof layer.text === 'string' && layer.text.trim() && layer.text.length <= 500 && !layer.text.includes('\0'));
      }
      const { x: left = 0, y: top = 0, w: width = 60, h: height = 16, z: depth = 0 } = layer;
      assert.ok([left, top, width, height, depth].every(Number.isInteger));
      assert.ok(left >= 0 && top >= 0 && width >= 8 && height >= 5 && left + width <= 100 && top + height <= 100);
      assert.ok(Math.abs(depth) <= 100);
      if ('action' in layer) assert.ok(['none', 'play'].includes(layer.action));
      if ('state' in layer) assert.deepEqual(layer.state, { stars: 0 });
      if ('sources' in layer) {
        assert.ok('text' in layer);
        for (const [field, source] of entries(layer.sources, 0, 8)) {
          identifier(field);
          assert.ok(sources.includes(source) && !Object.hasOwn(layer.state ?? {}, field));
        }
      }
      if ('interactions' in layer) {
        assert.ok(Array.isArray(layer.interactions) && layer.interactions.length <= 12);
        for (const target of layer.interactions) {
          assert.ok(typeof target === 'string' && target !== id && (target === '@mascot' || Object.hasOwn(page.layers, target)));
        }
      }
    }
  }
}

test('the public catalog fits the Home format', () => {
  assert.ok(Buffer.byteLength(raw) <= 32768);
  validate(JSON.parse(raw));
});

test('reject code, saved progress and references outside the scene', () => {
  for (const layer of [{ html: 'code' }, { text: 'score', state: { stars: 1 } }, { text: 'ball', interactions: ['other'] }]) {
    const catalog = JSON.parse(raw);
    Object.values(catalog.presets)[0].layers = { demo: layer };
    assert.throws(() => validate(catalog));
  }
});
