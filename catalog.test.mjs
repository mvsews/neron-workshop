import assert from 'node:assert/strict';
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { buildPages, loadLibrary } from './catalog-v2.mjs';

const raw = readFileSync(new URL('./catalog.json', import.meta.url), 'utf8');
const fields = ['text', 'sport', 'x', 'y', 'w', 'h', 'z', 'action', 'sources', 'state', 'interactions'];
const sources = ['time', 'clock', 'date', 'battery', 'charging', 'online', 'weatherC'];

test('Ambient profiles expand to distinct, clock-safe layouts without executable content', () => {
  const load = path => JSON.parse(readFileSync(new URL(`./aod/${path}.json`, import.meta.url), 'utf8'));
  const widgets = load('widgets/index');
  const layouts = load('layouts/index');
  const profiles = load('profiles/index');
  const seen = new Set();
  function check(rows) {
    assert.ok(typeof rows === 'string' && rows.length <= 280);
    const parts = rows.split(';');
    assert.ok(parts.length <= 8 && parts.some(row => /^clock:\d+:[A-F0-9]{6}:always:/.test(row)));
    assert.equal(new Set(parts.map(row => row.split(':')[0])).size, parts.length);
    for (const row of parts) assert.match(row, /^(clock|date|mascot|status|progress|battery|alarm|weather|line):([1-7]\d|80):(?!000000)[0-9A-F]{6}:(always|idle|active|charging):(left|right|center)$/);
    assert.ok(!seen.has(rows));
    seen.add(rows);
  }
  for (const profile of Object.values(profiles)) {
    assert.deepEqual(Object.keys(profile).sort(), ['charging', 'night', 'normal']);
    for (const name of Object.values(profile)) assert.ok(Object.hasOwn(layouts, name));
  }
  for (const names of Object.values(layouts)) check(names.map(name => widgets[name]).join(';'));
  assert.deepEqual(new Set(Object.values(layouts).flat()), new Set(Object.keys(widgets)));
  for (const file of readdirSync(new URL('./aod/layouts/', import.meta.url))) {
    if (file === 'index.json') continue;
    assert.match(file, /^nr_[a-f0-9]{20}\.json$/);
    const layout = load('layouts/' + file.slice(0, -5));
    assert.deepEqual(layout, { format: 1, rows: layout.rows });
    check(layout.rows);
  }
});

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

test('the frozen format 1 catalog fits legacy Home', () => {
  assert.ok(Buffer.byteLength(raw) <= 32768);
  validate(JSON.parse(raw));
});

test('v2 pages exactly match individual presets, including the legacy IDs', () => {
  const { index, pages, entries } = loadLibrary();
  assert.deepEqual({ index, pages }, buildPages(entries, index.revision));
  for (const page of pages) validate({ format: 1, revision: index.revision, presets: page.presets });
  const library = new Map(entries);
  for (const id of Object.keys(JSON.parse(raw).presets)) assert.ok(library.has(id));
});

test('more than sixteen presets span independently bounded pages', () => {
  const entries = Array.from({ length: 41 }, (_, position) => [`game_${position}`, JSON.parse(raw).presets.training]);
  const { index, pages } = buildPages(entries, 12);
  assert.equal(index.count, 41);
  assert.equal(pages.length, 6);
  assert.deepEqual(pages.flatMap(page => Object.entries(page.presets)), entries);
  assert.throws(() => buildPages([...entries, entries[0]], 13));
});

test('reject code, device actions, saved progress and references outside the scene', () => {
  for (const layer of [{ html: 'code' }, { text: 'score', state: { stars: 1 } }, { text: 'ball', interactions: ['other'] },
    { text: 'note', note: 'personal' }, { text: 'open', action: 'launch' }, { text: 'open', url: 'https://example.org' },
    { text: 'status', sources: { status: 'remote' } }, { text: 'device', provider: 'private' }, { widget: 'clock' }]) {
    const catalog = JSON.parse(raw);
    Object.values(catalog.presets)[0].layers = { demo: layer };
    assert.throws(() => validate(catalog));
  }
});

function collection(folder) {
  const directory = new URL(`./${folder}/`, import.meta.url);
  assert.ok(lstatSync(directory).isDirectory());
  const records = new Map();
  for (const file of readdirSync(directory, { withFileTypes: true })) {
    assert.ok(file.isFile(), file.name);
    if (file.name === 'README.md') continue;
    assert.match(file.name, /^[a-z][a-z0-9_]{0,23}\.json$/);
    const source = readFileSync(new URL(file.name, directory));
    assert.ok(source.length <= 32768);
    records.set(file.name.slice(0, -5), JSON.parse(source.toString('utf8')));
  }
  assert.ok(records.size > 0);
  return records;
}

test('curated scenes expand to the same layers Home receives, without loading external resources', () => {
  const presets = Object.fromEntries(loadLibrary().entries);
  const widgets = collection('widgets');
  const used = new Set();
  for (const [id, scene] of collection('scenes')) {
    assert.ok(Object.hasOwn(presets, id), id);
    for (const [key, placement] of entries(scene.layers, 1, 12)) {
      const { widget, ...layout } = placement;
      assert.ok(widgets.has(widget), `${id}.${key}`);
      used.add(widget);
      for (const field of Object.keys(layout)) assert.ok(['x', 'y', 'w', 'h', 'z', 'interactions'].includes(field));
      const template = widgets.get(widget);
      for (const field of Object.keys(template)) assert.ok(['text', 'sport', 'action', 'state', 'sources'].includes(field));
      scene.layers[key] = { ...template, ...layout };
    }
    assert.deepEqual(scene, presets[id], id);
  }
  assert.deepEqual(used, new Set(widgets.keys()));
});

test('mascot profiles only document built-in characters and existing interactions', () => {
  const scenes = collection('scenes');
  for (const profile of collection('mascots').values()) {
    assert.deepEqual(Object.keys(profile).sort(), ['examples', 'name', 'source', 'target']);
    assert.ok(typeof profile.name === 'string' && profile.name.trim() && profile.name.length <= 40);
    assert.equal(profile.source, 'built-in');
    assert.equal(profile.target, '@mascot');
    assert.ok(Array.isArray(profile.examples) && profile.examples.length > 0);
    for (const id of profile.examples) {
      assert.ok(scenes.has(id));
      assert.ok(Object.values(scenes.get(id).layers).some(layer => layer.interactions?.includes(profile.target)));
    }
  }
});
