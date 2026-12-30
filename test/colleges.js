/* Checks public/data/colleges.json, the college list the page searches in the browser:
   valid list numbers and types, locations inside Haryana, no personal contact details, and the same colleges as the server's copy. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const file = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

const pub = JSON.parse(file('public/data/colleges.json')), srv = JSON.parse(file('server/data/colleges.json'));
const block = file('public/index.html').match(/<script>([\s\S]*?)<\/script>/g).find((s) => s.includes('window.COLLEGES'));
const win = {}; vm.runInNewContext(block.replace(/^<script>|<\/script>$/g, ''), { window: win });

const items = pub.rows.map((r) => {
  assert.strictEqual(r.length, pub.fields.length, 'row length: ' + r[0]);
  return Object.fromEntries(pub.fields.map((k, i) => {
    if (pub.lists[k] && r[i] !== -1) assert.ok(pub.lists[k][r[i]] !== undefined, r[0] + ': unknown ' + k);
    return [k, pub.lists[k] ? pub.lists[k][r[i]] || '' : r[i]];
  }));
});
assert.strictEqual(pub.asOf, srv.asOf, 'both copies carry the same date');
assert.deepStrictEqual(items.map((c) => c.name_en), srv.items.map((c) => c.name_en), 'both copies list the same colleges');
assert.deepStrictEqual(items.filter((c) => c.featured).map((c) => c.name_en), Array.from(win.COLLEGES, (c) => c.n.en), 'the featured colleges are those of the page (run npm run seed)');
assert.strictEqual(pub.lists.district.length, 22, '22 districts');
pub.sources.forEach((s) => assert.ok(s[0] && /^\d{4}(-\d{2}-\d{2})?$/.test(s[1]), 'source and date: ' + s));

const hry = items.filter((c) => c.state === 'Haryana' && c.district), seen = new Set();
let blank = 0;
items.forEach((c) => {
  assert.ok(win.COLLEGE_TYPES[c.type], c.name_en + ': type ' + c.type);
  assert.ok(pub.sources[c.src], c.name_en + ': source');
  assert.ok(!c.url || /^https?:\/\/[\w.-]+\.\w{2,}/.test(c.url), c.name_en + ': website ' + c.url);
  assert.ok(!/@|\b[6-9]\d{9}\b/.test(c.name_en + ' ' + c.address), c.name_en + ': an email or mobile number does not belong here');
  assert.strictEqual(c.lat === '', c.lon === '', c.name_en + ': half a map point');
  assert.ok([0, 1, 2, 3].includes(c.approx) && !(c.lat === '' && c.approx), c.name_en + ': approx is 0 (campus), 1 (village), 2 (town) or 3 (one map listing), and 0 without a location');
  if (c.lat !== '') assert.ok(c.lat > 27.6 && c.lat < 31 && c.lon > 74.4 && c.lon < 77.7, c.name_en + ': map point outside Haryana');
});
hry.forEach((c) => {
  if (c.lat === '') blank++;
  const k = [c.name_en.toLowerCase(), c.district, c.city_en, c.address].join('|'); assert.ok(!seen.has(k), 'listed twice: ' + k); seen.add(k);
});
assert.ok(hry.length > 1000 && blank < hry.length * 0.03, 'too many colleges without a location: ' + blank);

/* a college must lie near the listed schools of its own district */
const S = JSON.parse(file('public/data/schools.json')), at = (k) => S.fields.indexOf(k), by = {};
S.rows.forEach((r) => { if (r[at('lat')] !== '') (by[S.lists.district[r[at('district')]]] = by[S.lists.district[r[at('district')]]] || []).push([r[at('lat')], r[at('lon')]]); });
hry.filter((c) => c.lat !== '').forEach((c) => {
  const near = by[c.district].some((p) => Math.hypot((p[0] - c.lat) * 111, (p[1] - c.lon) * 97) < 8);
  assert.ok(near, c.name_en + ': location is not in ' + c.district);
});
const exact = hry.filter((c) => c.lat !== '' && !c.approx).length;
assert.ok(exact > 400, 'campus locations from the GIS portal: ' + exact);
console.log(`colleges ok — ${items.length} colleges (${hry.length} in Haryana), ${exact} at their campus, ${hry.filter((c) => c.approx === 1).length} placed by village, ${hry.filter((c) => c.approx === 2).length} by town, ${hry.filter((c) => c.approx === 3).length} by one map listing, ${blank} without a location`);
