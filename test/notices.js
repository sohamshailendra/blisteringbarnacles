/* Checks public/data/notices.json — the "Latest official notifications" shown on the exam calendar page.
   The scheduled daily check edits only that file; this test is the guard on what it may publish:
   official websites only, real dates, both languages, nothing expired. */
'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'public', 'data', 'notices.json'), 'utf8'));
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (s) => ISO.test(s) && !isNaN(new Date(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
const KINDS = ['exam', 'apply', 'admit', 'result', 'notice', 'awaited'];
/* official sources only: government / academic domains, plus the few exam bodies that use other domains.
   A new source must be added here on purpose — never a news, coaching or "sarkari result" site. */
const OFFICIAL_SUFFIX = ['.gov.in', '.nic.in', '.ac.in', '.res.in', '.edu.in'];
const OFFICIAL_HOST = ['www.icai.org', 'icai.org', 'www.icsi.edu', 'icmai.in', 'nid.edu', 'admissions.nid.edu', 'bseh.org.in', 'hstes.org.in', 'www.nata.in', 'www.nift.ac.in'];
const official = (host) => OFFICIAL_HOST.includes(host) || OFFICIAL_SUFFIX.some((s) => host.endsWith(s));
const nums = (s) => (s.match(/\d+/g) || []).sort();

assert.ok(isDate(data.checked), 'checked must be a real date (YYYY-MM-DD)');
const tomorrow = new Date(Date.now() + 36 * 3600e3).toISOString().slice(0, 10);
assert.ok(data.checked <= tomorrow, 'checked is in the future: ' + data.checked);
assert.ok(Array.isArray(data.items) && data.items.length <= 30, 'items: an array of at most 30');

const ids = new Set();
data.items.forEach((x) => {
  const at = 'item ' + x.id + ': ';
  assert.ok(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(x.id || ''), at + 'id must be lower-case words joined by hyphens');
  assert.ok(!ids.has(x.id), at + 'duplicate id'); ids.add(x.id);
  ['exam', 'text'].forEach((f) => {
    assert.ok(x[f] && typeof x[f].en === 'string' && x[f].en.trim() && typeof x[f].hi === 'string' && x[f].hi.trim(), at + f + ' needs English and Hindi');
    assert.ok(/[ऀ-ॿ]/.test(x[f].hi) || f === 'exam', at + f + '.hi must be in Hindi');
    assert.ok(!/[<>]/.test(x[f].en + x[f].hi), at + f + ' must be plain text');
    assert.deepStrictEqual(nums(x[f].hi), nums(x[f].en), at + f + ': the numbers differ between English and Hindi');
  });
  assert.ok(x.text.en.length <= 320 && x.text.hi.length <= 320, at + 'text is too long (320 characters at most)');
  assert.ok(KINDS.includes(x.kind), at + 'kind must be one of ' + KINDS.join(', '));
  assert.ok(x.date === null || isDate(x.date), at + 'date must be null or YYYY-MM-DD');
  assert.ok(isDate(x.until), at + 'until (the day after which it is hidden) is required');
  assert.ok(x.until >= data.checked, at + 'has expired (until ' + x.until + ') — remove it');
  if (x.date) assert.ok(x.until >= x.date, at + 'until is before date');
  assert.ok(isDate(x.verified) && x.verified <= data.checked, at + 'verified must be a date, not after checked');
  assert.ok(typeof x.source === 'string' && x.source.trim() && !/[<>]/.test(x.source), at + 'source (who published it) is required');
  let u; try { u = new URL(x.url); } catch (e) { assert.fail(at + 'url is not valid'); }
  assert.strictEqual(u.protocol, 'https:', at + 'url must be https');
  assert.ok(official(u.hostname), at + 'not an official source: ' + u.hostname);
});
console.log('notices ok — ' + data.items.length + ' items, checked ' + data.checked);
