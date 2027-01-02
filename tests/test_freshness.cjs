// Exercise the actual pure JavaScript functions embedded in BarWidget.qml.
// This source-level test does not require the desktop shell or network access.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const qml = fs.readFileSync(path.join(root, 'BarWidget.qml'), 'utf8');
const ctx = vm.createContext({maxCacheBytes: 2 * 1024 * 1024, maxLocations: 32, forecast: {}, cacheReadFailed: false, nowSeconds: 0});
for (const name of ['validTimestamp', 'cacheFreshness', 'applyCacheResult', 'isRecord', 'validNumber', 'validText', 'parse']) {
  const match = qml.match(new RegExp(`^  function ${name}\\([^\\n]*\\) \\{[\\s\\S]*?^  \\}`, 'm'));
  assert.ok(match, `${name} must exist in widget`);
  vm.runInContext(match[0], ctx);
}
const now = 1798876800; // 2027-01-02 UTC, no dependence on the test clock.
const cached = {updated: now - 60, local: {temp: -3, wind: 4, precip: 0, icon: '☀'}, locations: [{home: true, ok: true, name: 'Kuusankoski', current: {temp: -3, label: 'Clear sky', code: 0}}]};
function parse(data) {
  const raw = JSON.stringify(data);
  return ctx.parse(raw, Buffer.byteLength(raw));
}
function freshness(data, failed = false) { return ctx.cacheFreshness(data, now, failed, 1800); }
assert.equal(freshness(parse(cached)), 'fresh');
assert.equal(freshness(parse({...cached, updated: now - 1799})), 'fresh');
assert.equal(freshness(parse({...cached, updated: now - 1800})), 'stale');
assert.equal(freshness(parse({...cached, updated: now - 86400})), 'stale');
assert.equal(freshness(parse({...cached, updated: now + 1})), 'unknown');
for (const value of [undefined, null, now * 1000, String(now), now - 0.1, -1, 4102444801]) {
  const parsed = parse({...cached, updated: value});
  assert.equal(parsed.updated, null);
  assert.equal(freshness(parsed), 'unknown');
  assert.ok(parsed.local, 'legacy weather remains visible but not fresh');
}
assert.equal(freshness({}, true), 'missing');
assert.equal(freshness(parse(cached), true), 'unavailable');
ctx.applyCacheResult(parse(cached));
assert.equal(ctx.forecast.updated, cached.updated);
assert.equal(ctx.cacheReadFailed, false);
ctx.applyCacheResult(ctx.parse('{invalid', 8));
assert.equal(ctx.cacheReadFailed, true);
assert.equal(ctx.forecast.updated, cached.updated, 'failed reads retain last good data');
ctx.applyCacheResult(parse({...cached, updated: now}));
assert.equal(ctx.cacheReadFailed, false);
assert.equal(ctx.forecast.updated, now);
assert.equal(parse({...cached, local: {...cached.local, icon: '<img>'}}).local, undefined);
assert.equal(parse({...cached, locations: [{...cached.locations[0], name: '<img>'}]}).local, undefined);
assert.equal(ctx.parse(JSON.stringify(cached), 2 * 1024 * 1024 + 1).local, undefined);
assert.equal(parse({...cached, locations: Array(33).fill(cached.locations[0])}).local, undefined);
const newKeys = ['Old data', 'No forecast', 'No forecast yet. Right-click to refresh.', 'Updated %1', 'Update time unknown', 'Forecast file unavailable; showing last good data.', 'Forecast may be outdated. Right-click to refresh.'];
for (const lang of ['en', 'fi', 'de']) {
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'i18n', `${lang}.json`), 'utf8'));
  for (const key of newKeys) assert.ok(catalog[key] && !/[<>]/.test(catalog[key]), `${lang}: ${key}`);
  assert.match(catalog['Updated %1'], /%1/);
}
JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
assert.equal((qml.match(/repeat: true/g) || []).length, 1, 'no extra repeating network or cache timer');
assert.match(qml, /if \(b === Qt.RightButton\) refresher.running = true/);
console.log('PASS: freshness, bounds, stale/missing cache, last-good recovery, locales and unchanged manual refresh');
