import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = new URL('./catalog/v2/', import.meta.url);
const sources = new URL('./presets/', import.meta.url);
const read = location => JSON.parse(readFileSync(location, 'utf8'));
const pageSize = 8;

export function buildPages(entries, revision) {
  assert.ok(Number.isSafeInteger(revision) && revision > 0 && revision <= 999999999);
  assert.ok(entries.length && new Set(entries.map(([id]) => id)).size === entries.length);
  const pages = [];
  for (let offset = 0; offset < entries.length; offset += pageSize) {
    const presets = Object.fromEntries(entries.slice(offset, offset + pageSize));
    const page = { format: 2, page: pages.length + 1, presets };
    assert.ok(Buffer.byteLength(JSON.stringify(page)) < 32768);
    pages.push(page);
  }
  return { index: { format: 2, revision, count: entries.length, pageSize }, pages };
}

export function loadLibrary() {
  const index = read(new URL('index.json', root));
  const names = readdirSync(root, { withFileTypes: true });
  assert.ok(names.every(file => file.isFile() && /^(index|[1-9][0-9]*)\.json$/.test(file.name)));
  const pages = Array.from({ length: names.length - 1 }, (_, position) => {
    const location = new URL(`${position + 1}.json`, root);
    assert.ok(readFileSync(location).length <= 32768);
    return read(location);
  });
  const records = new Map();
  for (const file of readdirSync(sources, { withFileTypes: true })) {
    assert.ok(file.isFile() && /^[a-z][a-z0-9_]{0,23}\.json$/.test(file.name));
    const preset = read(new URL(file.name, sources));
    assert.ok(Buffer.byteLength(JSON.stringify(preset)) <= 3900);
    records.set(file.name.slice(0, -5), preset);
  }
  const ids = pages.flatMap(page => Object.keys(page.presets));
  assert.ok(ids.every(id => records.has(id)), 'Published IDs must not disappear');
  const published = new Set(ids);
  ids.push(...[...records.keys()].filter(id => !published.has(id)).sort());
  const entries = ids.map(id => [id, records.get(id)]);
  return { index, pages, entries };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { index, pages, entries } = loadLibrary();
  const next = buildPages(entries, index.revision + 1);
  assert.notDeepEqual(next.pages, pages, 'No preset changes');
  const save = (name, data) => writeFileSync(new URL(name, root), JSON.stringify(data) + '\n');
  for (const page of next.pages) save(`${page.page}.json`, page);
  save('index.json', next.index);
}
