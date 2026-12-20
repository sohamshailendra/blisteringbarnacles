/* Checks the assessment engine inside public/index.html by running it on a few thousand made-up students.
   The page's own scripts are loaded into a stand-in browser, so this tests the real code, not a copy.
   For every student it checks that:
     - the result is three different careers, best first, with every score between 0 and 100;
     - the same answers give the same three careers in Hindi and in English;
     - a Class 12 student is never shown a career their stream does not open, and a career page marks such
       a career as "not open from your stream" instead of showing a fit percentage;
     - for Class 10, the stream advised first keeps open the best career shown that needs Classes 11–12;
     - liking an interest type more never lowers a career led by that type;
     - a higher family income never lowers any career;
     - better marks in a subject never lower any career.
   Then a fixed strong would-be doctor (PCB, high marks and aptitude, investigative + social) must get Medicine
   first in each of several family situations, and the same student with weak marks must get a clearly lower Medicine
   score, the "marks need strengthening" warning, and no promise of a government seat. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
const blocks = (html.match(/<script>([\s\S]*?)<\/script>/g) || []).map((s) => s.replace(/^<script>|<\/script>$/g, ''));

/* stand-in browser: every DOM object accepts any call and returns another stand-in */
const stub = () => { const f = function () {}; return new Proxy(f, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === 'then' ? undefined : (k in t ? t[k] : (t[k] = stub()))),
  set: (t, k, v) => { t[k] = v; return true; }, apply: () => stub(), construct: () => stub() }); };
const store = {};
const win = {
  localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
  location: { hash: '#/', href: 'http://x/', search: '', pathname: '/', origin: 'http://x', protocol: 'http:', host: 'x', hostname: 'x', replace() {}, reload() {} },
  navigator: { userAgent: 'node', language: 'en', onLine: true }, document: stub(), history: stub(), Image: function () {},
  screen: { width: 390, height: 844 }, innerWidth: 390, innerHeight: 844, addEventListener() {}, removeEventListener() {},
  setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, scrollTo() {},
  matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), fetch: () => new Promise(() => {}),
  console, btoa: (s) => Buffer.from(s, 'binary').toString('base64'), atob: (s) => Buffer.from(s, 'base64').toString('binary') };
win.window = win; win.self = win;
const ctx = vm.createContext(win);
blocks.forEach((b, i) => vm.runInContext(b, ctx, { filename: 'index.html script ' + (i + 1) }));

/* the checks run inside the page's own world, so they can see its data tables */
const out = vm.runInContext('(' + function (N) {
  var INT_ASK = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 21, 24, 27];
  var rng = function (seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  var student = function (rnd, track) {
    var int = function (n) { return Math.floor(rnd() * n); }, pick = function (arr) { return arr[int(arr.length)]; };
    var shuffle = function (arr) { for (var j = arr.length - 1; j > 0; j--) { var k = int(j + 1), tmp = arr[j]; arr[j] = arr[k]; arr[k] = tmp; } return arr; };
    var profile = { cls: track === '10' ? '10' : '12' }; if (track !== '10') profile.stream = track;
    PROFILE_FIELDS.forEach(function (f) { if (f.id === 'cls' || f.id === 'stream') return; if (rnd() > 0.3) profile[f.id] = pick(f.o)[0]; });
    var ans = {}, seed = int(APT_BANK.seedMax);
    SUBJECT_SETS[track].forEach(function (s) { ans['sub:' + s[0] + ':m'] = int(5); });
    var typed = rnd() < 0.6, liked = shuffle('RIASEC'.split('')).slice(0, 2);
    INT_ASK.forEach(function (i) { var ty = INTEREST_ITEMS[i][0]; ans['int:' + i] = typed ? Math.max(1, Math.min(5, (liked.indexOf(ty) > -1 ? 4 : 2) + int(3) - 1 + (liked[0] === ty ? 1 : 0))) : 1 + int(5); });
    ans.valpick = shuffle(VALUES_ITEMS.map(function (x) { return x[0]; })).slice(0, 3);
    ORIENT_ITEMS.forEach(function (it) { ans['ori:' + it.k] = int(it.o.length); });
    PERSONALITY_ITEMS.forEach(function (_, i) { ans['per:' + i] = 1 + int(5); });
    WORK_CONTEXT_ITEMS.forEach(function (it) { ans['ctx:' + it.k] = int(3); });
    var ability = rnd();
    APT_BANK.build(seed).forEach(function (it, i) { ans['apt:' + i] = rnd() < 0.1 ? -1 : rnd() < ability ? it.a : (it.a + 1 + int(3)) % 4; });
    [0, 3].forEach(function (i) { ans['lrn:' + i] = int(LEARN_ITEMS[i].o.length); });
    [0, 2].forEach(function (i) { ans['rd:' + i] = int(READINESS_ITEMS[i].o.length); });
    return { profile: profile, ans: ans, seed: seed, track: track };
  };
  var load = function (s) { App.loadA({ v: App.A.v, step: 'done', i: 0, profile: JSON.parse(JSON.stringify(s.profile)), ans: JSON.parse(JSON.stringify(s.ans)), aptSeed: s.seed, ts: 1 }); };
  var scores = function (s) { load(s); var o = {}; App.report().sc.forEach(function (x) { o[x.c.id] = [x.prac, x.dream]; }); return o; };
  var ids = function (list) { return list.map(function (x) { return x.c.id; }).join(','); };
  var fails = [], n = 0, fail = function (what, s, detail) { if (fails.length < 5) fails.push(what + ' | ' + s.track + ' | ' + detail + ' | ' + JSON.stringify(s)); };
  ['10', 'pcm', 'pcb', 'commerce', 'arts'].forEach(function (track, ti) {
    var rnd = rng(4200 + ti);
    for (var k = 0; k < N; k++) {
      var s = student(rnd, track); n++;
      App.lang = 'en'; load(s); var R = App.report(), en = ids(R.top), enAll = [ids(R.directOnly), ids(R.dreamOnly), ids(R.more)].join(' / ');
      if (R.top.length !== 3 || new Set(R.top.map(function (x) { return x.c.id; })).size !== 3) fail('top is not three different careers', s, en);
      if (R.top[0].prac < R.top[1].prac || R.top[1].prac < R.top[2].prac) fail('top is not best first', s, en);
      R.sc.forEach(function (x) { ['prac', 'dream', 'i', 'a', 'rd', 'v', 'f', 'p'].forEach(function (key) { if (!(x[key] >= 0 && x[key] <= 100)) fail('score out of range', s, x.c.id + ' ' + key + ' ' + x[key]); }); });
      R.top.forEach(function (x) { var f = App.fitFor(x.c); if (f.closed || f.prac !== Math.round(x.prac)) fail('career page disagrees with results', s, x.c.id); });
      if (track === '10') {
        var lead = R.top.filter(function (x) { return x.c.lv.indexOf('12') > -1; })[0], first = R.streams[0];
        if (!first) fail('no stream advised', s, '');
        if (lead && lead.c.st.indexOf('any') < 0 && lead.c.st.indexOf(first) < 0) fail('advised stream closes the best career shown', s, first + ' vs ' + lead.c.id);
      } else {
        var inPool = {}; R.sc.forEach(function (x) { inPool[x.c.id] = 1; });
        R.top.concat(R.dreamOnly, R.more).forEach(function (x) { if (x.c.st.indexOf('any') < 0 && x.c.st.indexOf(track) < 0) fail('career shown that the stream does not open', s, x.c.id); });
        CAREERS.forEach(function (c) { if (c.lv.indexOf('12') < 0) return; if (!!App.fitFor(c).closed !== !inPool[c.id]) fail('"not open from your stream" mark is wrong', s, c.id); });
      }
      App.lang = 'hi'; var Rh = App.report(); App.lang = 'en';
      if (ids(Rh.top) !== en) fail('top three differ between Hindi and English', s, en + ' vs ' + ids(Rh.top));
      if ([ids(Rh.directOnly), ids(Rh.dreamOnly), ids(Rh.more)].join(' / ') !== enAll) fail('other lists differ between Hindi and English', s, enAll);
      if (k % 4) continue;                                  // the paired checks on every fourth student
      var base = scores(s), ii = INT_ASK[Math.floor(rnd() * INT_ASK.length)], ty = INTEREST_ITEMS[ii][0];
      if (s.ans['int:' + ii] < 5) { var s2 = JSON.parse(JSON.stringify(s)); s2.ans['int:' + ii]++; var after = scores(s2);
        CAREERS.forEach(function (c) { if (!base[c.id] || c.ri[0] !== ty) return; [0, 1].forEach(function (j) { if (after[c.id][j] < base[c.id][j] - 1e-9) fail('liking ' + ty + ' more lowered a career led by ' + ty, s, c.id + ' ' + base[c.id][j] + ' → ' + after[c.id][j] + ' (statement ' + ii + ')'); }); }); }
      if (s.profile.income && s.profile.income !== '4') { var s3 = JSON.parse(JSON.stringify(s)); s3.profile.income = String(+s.profile.income + 1); var rich = scores(s3);
        Object.keys(base).forEach(function (id) { if (rich[id][0] < base[id][0] - 1e-9) fail('higher income lowered a career', s, id); }); }
      var sk = SUBJECT_SETS[track][Math.floor(rnd() * 4)][0], mb = s.ans['sub:' + sk + ':m'];
      if (mb < 3) { var s4 = JSON.parse(JSON.stringify(s)); s4.ans['sub:' + sk + ':m'] = mb + 1; var better = scores(s4);
        Object.keys(base).forEach(function (id) { [0, 1].forEach(function (j) { if (better[id][j] < base[id][j] - 1e-9) fail('better marks lowered a career', s, id + ' (' + sk + ')'); }); }); }
    }
  });

  /* a strong would-be doctor; band 3 = above 80 %, band 0 = below 40 % */
  var doctor = function (situation, band) {
    var profile = { cls: '12', stream: 'pcb', gender: 'f', cat: 'gen', dis: 'n', fam: 'health', net: 'phone' }, ans = {}, seed = 3;
    Object.keys(situation).forEach(function (k) { profile[k] = situation[k]; });
    SUBJECT_SETS.pcb.forEach(function (x) { ans['sub:' + x[0] + ':m'] = band; ans['sub:' + x[0] + ':c'] = band === 3 ? 5 : 2; });
    var like = { I: 5, S: 5, R: 2, A: 2, E: 2, C: 3 };
    INT_ASK.forEach(function (i) { ans['int:' + i] = like[INTEREST_ITEMS[i][0]]; });
    ans.valpick = ['help', 'status', 'inc']; ans['ori:risk'] = 0; ans['ori:stay'] = 0;
    var per = { O: 4, C: 5, E: 3, A: 5, S: 4 };
    PERSONALITY_ITEMS.forEach(function (it, i) { ans['per:' + i] = it.r ? 6 - per[it.k] : per[it.k]; });
    WORK_CONTEXT_ITEMS.forEach(function (it) { ans['ctx:' + it.k] = it.k === 'blood' || it.k === 'shift' ? 0 : 1; });
    APT_BANK.build(seed).forEach(function (it, i) { ans['apt:' + i] = band === 3 ? it.a : (it.a + 1) % 4; });
    [0, 3].forEach(function (i) { ans['lrn:' + i] = 0; });
    [0, 1, 2].forEach(function (i) { ans['rd:' + i] = READINESS_ITEMS[i].o.length - 1; });
    return { profile: profile, ans: ans, seed: seed, track: 'pcb' };
  };
  [['1', 'long', 'state', 'no'], ['1', 'mid', 'state', 'maybe'], ['2', 'long', 'state', 'maybe'], ['2', 'long', 'no', 'maybe'], ['2', 'mid', 'yes', 'yes'], ['3', 'long', 'yes', 'yes'], ['4', 'long', 'yes', 'yes']].forEach(function (p) {
    var sit = { income: p[0], earn: p[1], away: p[2], loan: p[3] }, s;
    var med = function (R) { return R.sc.filter(function (x) { return x.c.id === 'medicine'; })[0]; };
    s = doctor(sit, 3); load(s); var R = App.report(), strong = med(R); n++;
    if (R.top[0].c.id !== 'medicine') fail('strong would-be doctor does not get Medicine first', s, ids(R.top));
    if (R.top[0].prac > 98 + 1e-9) fail('the entry bonus lifted a score past 98', s, R.top[0].prac);
    s = doctor(sit, 0); load(s); R = App.report(); var weak = med(R); n++;
    if (weak.prac > strong.prac - 15) fail('weak marks barely lower Medicine', s, strong.prac + ' → ' + weak.prac);
    if (weak.why.indexOf('marks') < 0 || weak.seat) fail('weak marks: Medicine lacks the marks warning or promises a government seat', s, weak.why.join(','));
  });
  return { n: n, fails: fails };
} + ')(' + (+process.argv[2] || 400) + ')', ctx);

assert.strictEqual(out.fails.length, 0, 'engine check failed:\n' + out.fails.join('\n'));
console.log('engine ok — ' + out.n + ' students, 5 tracks, both languages');
