/* Checks public/data/schools.json, the school list the page searches in the browser:
   Haryana codes, valid list numbers, map points inside Haryana, and the same schools as the server's copy. */
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const read = (p) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', p), 'utf8'));

const pub = read('public/data/schools.json'), srv = read('server/data/schools.json');
assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(pub.asOf) && pub.asOf === srv.asOf, 'both copies carry the same date');
const items = pub.rows.map((r) => {
  assert.strictEqual(r.length, pub.fields.length, 'row length: ' + r[0]);
  return Object.fromEntries(pub.fields.map((k, i) => {
    if (pub.lists[k] && r[i] !== -1) assert.ok(pub.lists[k][r[i]] !== undefined, r[0] + ': unknown ' + k);
    return [k, pub.lists[k] ? pub.lists[k][r[i]] || '' : r[i]];
  }));
});
const extra = items.filter((s) => s.src === 1), gis = items.filter((s) => s.src === 2), udise = items.filter((s) => s.src === 0);      // extra: from the department's list, no UDISE code
assert.deepStrictEqual(udise.map((s) => s.udise), srv.items.map((s) => s.udise), 'both copies list the same schools');
assert.strictEqual(new Set(udise.map((s) => s.udise)).size, udise.length, 'no school twice');
assert.strictEqual(pub.lists.district.length, 22, '22 districts');
let blank = 0, approx = 0;
items.forEach((s) => {
  if (s.src === 0) assert.ok(/^06\d{9}$/.test(s.udise), 'Haryana UDISE code: ' + s.udise);
  assert.ok(s.name && s.class_to >= 9, s.udise + ': name and class 9 or above');
  assert.strictEqual(s.lat === '', s.lon === '', s.udise + ': half a map point');
  assert.ok([0, 1, 2, 3].includes(s.approx), s.udise + ': approx is 0 (exact), 1 (village), 2 (area) or 3 (one map listing)');
  if (s.lat === '') { blank++; assert.strictEqual(s.approx, 0, s.udise + ': approx without a point'); return; }
  if (s.approx) approx++;
  assert.ok(s.lat > 27.6 && s.lat < 31 && s.lon > 74.4 && s.lon < 77.7, s.udise + ': map point outside Haryana');
});
assert.ok(approx < items.length * 0.2, 'too many approximate map points: ' + approx);
assert.ok(blank < items.length * 0.01, 'too many schools without a map point: ' + blank);
assert.ok(extra.length === items.length - udise.length - gis.length && pub.sources.length === 3 && extra.length < 100, 'sources');
assert.strictEqual(new Set(extra.map((s) => s.district + s.name)).size, extra.length, 'no department school twice');
extra.forEach((s) => assert.ok(s.lat !== '' && s.approx <= 1 && s.district && s.mgmt === 'Department of Education', s.name + ': district and a location'));
/* schools from the Haryana GIS portal: new codes only, each at a point of its own near other schools of its block */
assert.strictEqual(new Set(items.filter((s) => s.udise).map((s) => s.udise)).size, udise.length + gis.length, 'no portal school is in UDISE already');
gis.forEach((s) => {
  assert.ok(/^06\d{9}$/.test(s.udise) && s.lat !== '' && s.approx === 0 && s.district && s.mgmt === 'Department of Education', s.name + ': code, district and exact location');
  assert.ok(udise.some((o) => o.udise.slice(0, 6) === s.udise.slice(0, 6) && o.lat !== '' && Math.hypot((o.lat - s.lat) * 111, (o.lon - s.lon) * 97) < 12), s.name + ': not in its block');
});
/* UDISE has whole blocks typed as degrees and minutes (29 deg 43.949 min as 29.43949), up to 40 km off; the importer repairs them */
const places = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'places-haryana.tsv'), 'utf8').split('\n').map((l) => l.split('\t'));
const away = (s, p) => Math.hypot((s.lat - p[2]) * 111, (s.lon - p[3]) * 97);
[['Nissing', 'Bastli', 'Bastali'], ['Pataudi', 'Pataudi', 'Pataudi'], ['Gohana', 'Anwali', 'Anwali'], ['Narnaul', 'Balaha Kalan', 'Balaha Kalan']].forEach(([block, village, name]) => {
  const l = items.filter((s) => s.block === block && s.village === village && s.lat !== ''), at = places.filter((p) => p[0] === name);
  assert.ok(l.length && at.length, village + ': schools and a GeoNames point');
  l.forEach((s) => assert.ok(at.some((p) => away(s, p) < 5), s.name + ': not at ' + village));
});
const page = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
assert.ok(page.includes(extra.length + ' government schools missing there') && page.includes('वहाँ न मिले ' + extra.length + ' सरकारी') && page.includes(gis.length + ' more government schools') && page.includes(gis.length + ' और सरकारी स्कूल'), 'the source note gives the right number');
console.log(`schools ok — ${items.length} schools (${extra.length} from the department's list, ${gis.length} from the GIS portal), ${approx} placed by village or area, ${blank} without a location, data of ${pub.asOf}`);
