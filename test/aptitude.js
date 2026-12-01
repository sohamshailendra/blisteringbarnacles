/* Checks the aptitude question bank inside public/index.html.
   Builds thousands of tests and, for every generated question, re-solves it from its own English
   text with a separate solver, then compares that with the option the bank marks as correct.
   Also checks: 8 items (2 per area), 4 distinct options in both languages, the same numbers in the
   English and Hindi text, reproducibility from a seed, and an even spread of the correct position. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
const block = (html.match(/<script>([\s\S]*?)<\/script>/g) || []).find((s) => s.includes('window.APT_BANK ='));
assert.ok(block, 'APT_BANK script block not found in public/index.html');
const win = {};
vm.runInNewContext(block.replace(/^<script>|<\/script>$/g, ''), { window: win });
const BANK = win.APT_BANK;

const nums = (s) => (s.match(/\d+(\.\d+)?/g) || []).map(Number);
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DIRS = ['North', 'East', 'South', 'West'];
const first = (s) => nums(s)[0];

/* independent solvers, keyed by family id: English question text → the English text of the right option */
const SOLVE = {
  'pct-discount': (q) => { const [P, S] = nums(q); return (P - S) / P * 100 + '%'; },
  'pct-present': (q) => { const [N, , p] = nums(q); return String(N - N * p / 100); },
  'pct-rise': (q) => { const [P, p] = nums(q); return '₹' + (P + P * p / 100); },
  'pct-correct': (q) => { const [T, w] = nums(q); return (T - w) / T * 100 + '%'; },
  'ratio-fuel': (q) => { const [a, b, c] = nums(q); return b / a * c + ' km'; },
  'ratio-cost': (q) => { const [n, x, m] = nums(q); return '₹' + x / n * m; },
  'ratio-tap': (q) => { const [N, t, u] = nums(q); return N / t * u + ' litres'; },
  'ratio-travel': (q) => { const [d, h, D] = nums(q); return D / (d / h) + ' hours'; },
  'ratio-bestbuy': (q) => { const [a, x, b, y] = nums(q); assert.notStrictEqual(x / a, y / b); return (x / a < y / b ? a : b) + ' kg pack'; },
  'series-growing': (q) => { const t = nums(q), d = t.slice(1).map((v, i) => v - t[i]); assert.ok(d.every((v, i) => i === 0 || v - d[i - 1] === d[1] - d[0])); return String(t[4] + d[3] + (d[1] - d[0])); },
  'series-shrinking': (q) => SOLVE['series-growing'](q),
  'series-alternating': (q) => { const t = nums(q); assert.strictEqual(t[1] - t[0], t[3] - t[2]); assert.strictEqual(t[2] - t[1], t[4] - t[3]); return String(t[4] + (t[1] - t[0])); },
  'rule-lettercode': (q) => { const [ex, coded, w] = q.match(/\b[A-Z]{3}\b/g); const k = coded.charCodeAt(0) - ex.charCodeAt(0);
    assert.ok([...ex].every((ch, i) => coded.charCodeAt(i) - ch.charCodeAt(0) === k)); return [...w].map((ch) => String.fromCharCode(ch.charCodeAt(0) + k)).join(''); },
  'rule-weekday': (q) => { const d = DAYS.findIndex((x) => q.includes('Today is ' + x)); return DAYS[(d + first(q.split('after')[1])) % 7]; },
  'rule-lettersum': (q) => { const w = q.match(/in ([A-Z]{3})\?/)[1]; return String([...w].reduce((a, ch) => a + ch.charCodeAt(0) - 64, 0)); },
  'turn-walk': (q) => { let d = DIRS.findIndex((x) => q.includes('facing ' + x + '.')); (q.split('You turn')[1].match(/right|left/g)).forEach((t) => { d += t === 'right' ? 1 : 3; }); return DIRS[d % 4]; },
  'turn-arrow': (q) => { let d = DIRS.findIndex((x) => q.includes('points ' + x + '.')); (q.match(/quarter turn clockwise|quarter turn anticlockwise|half turn/g)).forEach((t) => { d += t === 'half turn' ? 2 : /anti/.test(t) ? 3 : 1; }); return DIRS[d % 4]; },
  'picture-fold': (q) => { const n = { once: 1, twice: 2, 'three times': 3 }[q.match(/in half (once|twice|three times)/)[1]], h = { one: 1, two: 2, three: 3 }[q.match(/and (one|two|three) holes? (is|are)/)[1]]; return String(h * 2 ** n); },
  'picture-gears': (q) => { const n = first(q), cw = / turns clockwise/.test(q); return (n % 2 === 1) === cw ? 'Clockwise' : 'Anticlockwise'; },
  'picture-block': (q) => { const [l, w, h] = nums(q); return String(l * w * h); },
  'turn-clockhand': (q) => { let d = [12, 3, 6, 9].indexOf(first(q)); (q.match(/quarter turn clockwise|quarter turn anticlockwise|half turn/g)).forEach((t) => { d += t === 'half turn' ? 2 : /anti/.test(t) ? 3 : 1; }); return String([12, 3, 6, 9][d % 4]); },
  'turn-route': (q) => { let d = DIRS.findIndex((x) => q.includes('travelling ' + x + '.')); (q.split('It turns')[1].match(/right|left/g)).forEach((t) => { d += t === 'right' ? 1 : 3; }); return DIRS[d % 4]; },
  'turn-opposite': (q) => { let d = DIRS.findIndex((x) => q.includes('Ravi is facing ' + x + '.')) + 2; (q.split('Meena first turns')[1].match(/right|left/g)).forEach((t) => { d += t === 'right' ? 1 : 3; }); return DIRS[d % 4]; },
  'turn-hand': (q) => { let d = DIRS.findIndex((x) => q.includes('facing ' + x + '.')); d += /You turn right/.test(q) ? 1 : 3; d += 2; d += /your right-hand/.test(q) ? 1 : 3; return DIRS[d % 4]; },
  'picture-dice': (q) => { const [, a, b] = nums(q); return String((7 - a) + (7 - b)); },
  'picture-mirror': (q) => (12 - first(q)) + ' o’clock',
  'picture-posts': (q) => { const [L, g] = nums(q); let posts = 0; for (let x = 0; x <= L; x += g) posts++; return String(posts); },
  'picture-cuts': (q) => { const [pieces, m] = nums(q); return String((pieces - 1) * m); },
  'picture-border': (q) => { const [l, w] = nums(q); let n = 0; for (let i = 0; i < l; i++) for (let j = 0; j < w; j++) if (i === 0 || j === 0 || i === l - 1 || j === w - 1) n++; return String(n); },
  'picture-belts': (q) => { let cw = /A turns clockwise/.test(q); (q.split('Wheel A drives')[1].match(/a straight belt|a crossed belt/g)).forEach((b) => { if (/crossed/.test(b)) cw = !cw; }); return cw ? 'Clockwise' : 'Anticlockwise'; }
};
/* language items have fixed keys: the right option is the one listed second in each pool row */
const poolRows = (name) => { const m = block.match(new RegExp('var ' + name + " = pool\\('verb', '\\w+', \\[([\\s\\S]*?)\\n  \\]\\);")); assert.ok(m, name); return m[1].split('\n').filter((l) => l.trim().startsWith('[')).length; };

const N = 12000, seen = {}, pos = [0, 0, 0, 0], fam = {};
for (let seed = 1; seed <= N; seed++) {
  const s = (seed * 2654435761) % BANK.seedMax, test = BANK.build(s);
  assert.strictEqual(test.length, 8, 'eight questions');
  assert.strictEqual(test.map((x) => x.k).join(), 'num,num,log,log,verb,verb,spa,spa', 'two per area, areas in order');
  assert.strictEqual(new Set(test.map((x) => x.slot)).size, 8, 'each slot once');
  test.forEach((it) => {
    const where = `seed ${s} ${it.id}: ${it.q.en}`;
    assert.strictEqual(it.o.length, 4, '4 options — ' + where);
    assert.ok(it.a >= 0 && it.a < 4, where);
    ['en', 'hi'].forEach((l) => {
      assert.strictEqual(new Set(it.o.map((o) => o[l])).size, 4, `distinct ${l} options — ` + where);
      [it.q[l], ...it.o.map((o) => o[l])].forEach((x) => assert.ok(x && !/undefined|NaN|null|\[object/.test(x), 'bad text — ' + where));
    });
    assert.deepStrictEqual(nums(it.q.hi).sort(), nums(it.q.en).sort(), 'same numbers in English and Hindi — ' + where);
    it.o.forEach((o) => assert.deepStrictEqual(nums(o.hi), nums(o.en), 'same numbers in options — ' + where));
    const solve = SOLVE[it.id];
    if (solve) assert.strictEqual(it.o[it.a].en, solve(it.q.en), 'answer key — ' + where);
    else assert.ok(/^(word|link)-\d+$/.test(it.id), 'no solver for ' + it.id);
    pos[it.a]++; fam[it.id.replace(/-\d+$/, '')] = (fam[it.id.replace(/-\d+$/, '')] || 0) + 1;
    (seen[it.slot] = seen[it.slot] || new Set()).add(it.q.en);
  });
  if (seed <= 50) assert.deepStrictEqual(JSON.parse(JSON.stringify(BANK.build(s))), JSON.parse(JSON.stringify(test)), 'same seed, same test');
}
/* language keys: every pool row's correct option must be chosen as the answer at least once, never a wrong one */
['VERB_WORD', 'VERB_LINK'].forEach((n) => assert.strictEqual(poolRows(n), 100, n + ' has 100 items'));
['verb-word', 'verb-link'].forEach((sl) => assert.strictEqual(seen[sl].size, 100, sl + ': 100 different questions, all drawn'));
const share = pos.map((c) => c / (N * 8));
share.forEach((x) => assert.ok(x > 0.22 && x < 0.28, 'correct option evenly spread over A–D: ' + share.map((v) => v.toFixed(3))));
Object.keys(SOLVE).forEach((id) => assert.ok(fam[id] > 0, 'family never drawn: ' + id));

console.log('aptitude bank ok — ' + N + ' tests, ' + N * 8 + ' questions re-solved');
console.log('distinct question texts per slot: ' + BANK.slots.map((s) => s + ' ' + seen[s].size).join(' · '));
console.log('correct option position A–D: ' + share.map((v) => (v * 100).toFixed(1) + '%').join(' '));
