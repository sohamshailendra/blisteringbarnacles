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
    if (pub.lists[k]) assert.ok(pub.lists[k][r[i]] !== undefined, r[0] + ': unknown ' + k);
    return [k, pub.lists[k] ? pub.lists[k][r[i]] : r[i]];
  }));
});
assert.deepStrictEqual(items.map((s) => s.udise), srv.items.map((s) => s.udise), 'both copies list the same schools');
assert.strictEqual(new Set(items.map((s) => s.udise)).size, items.length, 'no school twice');
assert.strictEqual(pub.lists.district.length, 22, '22 districts');
let blank = 0, approx = 0;
items.forEach((s) => {
  assert.ok(/^06\d{9}$/.test(s.udise), 'Haryana UDISE code: ' + s.udise);
  assert.ok(s.name && s.class_to >= 9, s.udise + ': name and class 9 or above');
  assert.strictEqual(s.lat === '', s.lon === '', s.udise + ': half a map point');
  assert.ok([0, 1, 2].includes(s.approx), s.udise + ': approx is 0 (exact), 1 (village) or 2 (area)');
  if (s.lat === '') { blank++; assert.strictEqual(s.approx, 0, s.udise + ': approx without a point'); return; }
  if (s.approx) approx++;
  assert.ok(s.lat > 27.6 && s.lat < 31 && s.lon > 74.4 && s.lon < 77.7, s.udise + ': map point outside Haryana');
});
assert.ok(approx < items.length * 0.2, 'too many approximate map points: ' + approx);
assert.ok(blank < items.length * 0.01, 'too many schools without a map point: ' + blank);
console.log(`schools ok — ${items.length} schools, ${approx} placed by village or area, ${blank} without a location, data of ${pub.asOf}`);
