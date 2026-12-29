#!/usr/bin/env node
/* =====================================================================
   Data import for the portal backend. Writes server/data/*.json.
     node scripts/import.js seed-colleges                 featured colleges bundled in public/index.html
     node scripts/import.js schools  <file.csv> [as-of]   UDISE+ school list (CSV); also writes public/data/schools.json,
                                                          the compact copy the page itself searches (no server needed)
     node scripts/import.js colleges <file.csv> [as-of]   AISHE college list (CSV), merged with the featured ones
   Column names are matched loosely (see ALIASES) so exports from the India Data Portal,
   UDISE+ or AISHE can be used without editing headers. Restart the server (or `kill -HUP`) afterwards.
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const DATA = process.env.DATA_DIR || path.join(ROOT, 'server', 'data');
const today = () => new Date().toISOString().slice(0, 10);
const HARYANA_DISTRICTS = ['Ambala', 'Bhiwani', 'Charkhi Dadri', 'Faridabad', 'Fatehabad', 'Gurugram', 'Hisar', 'Jhajjar', 'Jind', 'Kaithal',
  'Karnal', 'Kurukshetra', 'Mahendragarh', 'Nuh', 'Palwal', 'Panchkula', 'Panipat', 'Rewari', 'Rohtak', 'Sirsa', 'Sonipat', 'Yamunanagar'];

/* ---------------- CSV ---------------- */
function parseCSV(text) {
  text = text.replace(/^﻿/, '');
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = (rows.shift() || []).map((h) => h.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));
  return rows.filter((r) => r.some((c) => c.trim())).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
}

const ALIASES = {
  udise: ['udise', 'udise_code', 'udise_sch_code', 'udise_school_code', 'school_code', 'pseudocode'],
  name: ['name', 'school_name', 'sch_name', 'college_name', 'name_en', 'institution_name'],
  name_hi: ['name_hi', 'hindi_name'],
  district: ['district', 'district_name', 'dist_name'],
  block: ['block', 'block_name', 'subdistrict_name'],
  village: ['village', 'village_name', 'cluster', 'cluster_name', 'locality'],
  pincode: ['pincode', 'pin_code', 'pin'],
  mgmt: ['mgmt', 'management', 'management_name', 'sch_mgmt', 'school_management'],
  board: ['board', 'board_sec', 'board_hsec', 'aff_board_sec', 'aff_board_h_sec', 'affiliation_board', 'affiliated_board'],
  location: ['location', 'rural_urban', 'area', 'sch_location', 'location_type'],
  class_from: ['class_from', 'lowest_class', 'low_class', 'from_class'],
  class_to: ['class_to', 'highest_class', 'high_class', 'to_class'],
  school_type: ['school_category', 'sch_category', 'school_type', 'category'],
  est: ['est', 'year_of_establishment', 'estd_year', 'established'],
  teachers: ['teachers', 'total_teachers', 'tch_total'],
  students_x: ['students_x', 'class_10_students', 'enrolment_x', 'students_class_10', 'x_students'],
  students_xii: ['students_xii', 'class_12_students', 'enrolment_xii', 'students_class_12', 'xii_students'],
  lat: ['lat', 'latitude'], lon: ['lon', 'lng', 'longitude'],
  city: ['city', 'town', 'city_name'],
  state: ['state', 'state_name'],
  type: ['type', 'portal_type'],
  kind: ['kind', 'college_type', 'institution_type'],
  university: ['university', 'university_name', 'affiliating_university'],
  exam: ['exam', 'admission', 'entrance'],
  aishe_code: ['aishe_code', 'aishe', 'college_code'],
  phone: ['phone', 'contact', 'telephone', 'mobile'],
  address: ['address', 'full_address'],
  url: ['url', 'website', 'web_site'],
};
function pick(r, key) { for (const a of ALIASES[key]) if (r[a] != null && r[a] !== '') return r[a]; return ''; }
const num = (v) => (v === '' || isNaN(+v) ? '' : +v);
const title = (s) => String(s).toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());
const fixDistrict = (d) => { const t = title(d).trim(); return HARYANA_DISTRICTS.find((h) => h.toLowerCase() === t.toLowerCase()) || (t === 'Gurgaon' ? 'Gurugram' : t === 'Mewat' ? 'Nuh' : t === 'Charki Dadri' ? 'Charkhi Dadri' : t); };
const fixLocation = (v) => (/^r/i.test(v) || v === '1' ? 'Rural' : /^u/i.test(v) || v === '2' ? 'Urban' : '');

function write(file, obj) {
  fs.mkdirSync(DATA, { recursive: true });
  fs.writeFileSync(path.join(DATA, file), JSON.stringify(obj, null, 1) + '\n');
  console.log(`wrote ${path.relative(ROOT, path.join(DATA, file))} (${obj.items.length} rows)`);
}

/* ---------------- featured colleges from the page itself ---------------- */
function featuredColleges() {
  const html = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
  const block = (html.match(/<script>([\s\S]*?)<\/script>/g) || []).find((s) => s.indexOf('window.COLLEGES') > -1);
  if (!block) throw new Error('window.COLLEGES not found in public/index.html');
  const win = {};
  vm.runInNewContext(block.replace(/^<script>|<\/script>$/g, ''), { window: win });
  return win.COLLEGES.map((c) => {
    const hry = c.region === 'hry', d = HARYANA_DISTRICTS.includes(c.city.en) ? c.city.en : '';
    return { name_en: c.n.en, name_hi: c.n.hi, city_en: c.city.en, city_hi: c.city.hi, district: hry ? d : '', state: hry ? 'Haryana' : '',
      type: c.type, exam: c.exam, url: c.url, featured: true, source: 'Portal featured list', updated: today() };
  });
}

function schoolsFrom(rows, asOf) {
  const seen = new Set(), items = [];
  rows.forEach((r) => {
    const udise = code(pick(r, 'udise'));
    if (udise.length !== 11 || udise.slice(0, 2) !== '06' || seen.has(udise)) return; /* 06 = Haryana */
    /* the directory lists secondary and senior-secondary schools only */
    const top = num(pick(r, 'class_to'));
    if (top !== '' && top < 9) return;
    seen.add(udise);
    items.push({ udise, name: pick(r, 'name'), district: fixDistrict(pick(r, 'district')), block: title(pick(r, 'block')), village: title(pick(r, 'village')),
      pincode: pick(r, 'pincode'), mgmt: pick(r, 'mgmt'), board: pick(r, 'board'), location: fixLocation(pick(r, 'location')),
      class_from: num(pick(r, 'class_from')), class_to: num(pick(r, 'class_to')), school_type: pick(r, 'school_type'), est: pick(r, 'est'),
      teachers: num(pick(r, 'teachers')), students_x: num(pick(r, 'students_x')), students_xii: num(pick(r, 'students_xii')),
      lat: num(pick(r, 'lat')), lon: num(pick(r, 'lon')), source: 'UDISE+', updated: asOf });
  });
  return items;
}

/* ---------------- the browser's copy of the school list ----------------
   About one map point in ten in the source is wrong: a town-centre point given to a village school, one point given to
   schools of several villages, or a point in another block. "Schools near me" would then send a student to the wrong
   place, so a point is kept only if it can be believed. The schools of ALL levels in the file are the evidence
   (digits 1-9 of the UDISE code are the village or ward). A point is dropped when
     - it has 2 decimals or fewer (about 1 km), or
     - a school of another village is within 20 m (town-centre points differ in the last digits only), or
     - the village has other schools and none of them is within 3 km, or
     - it is more than 25 km from the middle of its block and not within 15 km of the middle of its PIN code.
   The school itself stays in the list, without a map link and without a distance. */
function km(a, b) {
  const r = Math.PI / 180, h = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const median = (v) => { v = v.slice().sort((x, y) => x - y); const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
const code = (v) => { v = String(v).replace(/\D/g, ''); return v.length === 10 ? '0' + v : v; };   // exports that store the code as a number drop the leading zero
function pointCheck(rows) {
  const all = rows.map((r) => ({ udise: code(pick(r, 'udise')), lat: num(pick(r, 'lat')), lon: num(pick(r, 'lon')), pin: pick(r, 'pincode') })).filter((s) => s.udise.length === 11 && s.lat && s.lon);
  const village = new Map(), block = new Map(), pin = new Map(), cell = new Map(), dec = (v) => (String(v).split('.')[1] || '').length;
  const put = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
  all.forEach((s) => { put(village, s.udise.slice(0, 9), s); put(block, s.udise.slice(0, 6), s); if (s.pin) put(pin, s.pin, s); put(cell, Math.floor(s.lat * 1000) + ',' + Math.floor(s.lon * 1000), s); });
  const middle = (l) => [median(l.map((s) => s.lat)), median(l.map((s) => s.lon))];
  block.forEach((l, k) => block.set(k, middle(l))); pin.forEach((l, k) => pin.set(k, l.length >= 4 ? middle(l) : null));
  return (s) => {
    if (!s.lat || !s.lon || dec(s.lat) <= 2 || dec(s.lon) <= 2) return false;
    const v = s.udise.slice(0, 9), here = [s.lat, s.lon], others = (village.get(v) || []).filter((o) => o.udise !== s.udise);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const near = cell.get((Math.floor(s.lat * 1000) + i) + ',' + (Math.floor(s.lon * 1000) + j)) || [];
      if (near.some((o) => o.udise.slice(0, 9) !== v && km([o.lat, o.lon], here) <= 0.02)) return false;
    }
    if (others.length && !others.some((o) => km([o.lat, o.lon], here) <= 3)) return false;
    const p = pin.get(s.pincode);
    return km(block.get(s.udise.slice(0, 6)), here) <= 25 || !!p && km(p, here) <= 15;
  };
}
function publicSchools(items, asOf, good) {
  const lists = { district: [], mgmt: [], board: [], school_type: [] };
  Object.keys(lists).forEach((k) => { lists[k] = Array.from(new Set(items.map((s) => s[k]))).sort(); });
  const rows = items.map((s) => {
    const ok = good(s);
    return [s.udise, s.name, lists.district.indexOf(s.district), s.block, s.village, s.pincode, lists.mgmt.indexOf(s.mgmt), lists.board.indexOf(s.board), s.location,
      s.class_from, s.class_to, lists.school_type.indexOf(s.school_type), s.est, s.teachers, s.students_x, s.students_xii, ok ? +s.lat.toFixed(5) : '', ok ? +s.lon.toFixed(5) : ''];
  });
  return { asOf, source: 'UDISE+', lists, fields: ['udise', 'name', 'district', 'block', 'village', 'pincode', 'mgmt', 'board', 'location', 'class_from', 'class_to', 'school_type', 'est', 'teachers', 'students_x', 'students_xii', 'lat', 'lon'], rows };
}
function writePublicSchools(items, asOf, good) {
  const out = publicSchools(items, asOf, good), head = JSON.stringify({ asOf: out.asOf, source: out.source, lists: out.lists, fields: out.fields });
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'schools.json'), head.slice(0, -1) + ',"rows":[\n' + out.rows.map((r) => JSON.stringify(r)).join(',\n') + '\n]}\n');
  console.log(`wrote public/data/schools.json (${out.rows.length} rows, ${out.rows.filter((r) => r[16] === '').length} without a reliable map point)`);
}

function collegesFrom(rows, asOf) {
  return rows.map((r) => {
    const state = title(pick(r, 'state')) || 'Haryana';
    return { name_en: pick(r, 'name'), name_hi: pick(r, 'name_hi'), city_en: title(pick(r, 'city')), city_hi: '',
      district: state === 'Haryana' ? fixDistrict(pick(r, 'district')) : title(pick(r, 'district')), state,
      type: pick(r, 'type') || 'uni', kind: pick(r, 'kind'), university: pick(r, 'university'), exam: pick(r, 'exam'), aishe_code: pick(r, 'aishe_code'),
      phone: pick(r, 'phone'), address: pick(r, 'address'), url: pick(r, 'url'), featured: false, source: 'AISHE', updated: asOf };
  }).filter((c) => c.name_en);
}

/* ---------------- main ---------------- */
const [cmd, file, asOfArg] = process.argv.slice(2);
const asOf = asOfArg || today();
if (cmd === 'seed-colleges') {
  const old = (() => { try { return JSON.parse(fs.readFileSync(path.join(DATA, 'colleges.json'), 'utf8')); } catch (e) { return { items: [] }; } })();
  write('colleges.json', { asOf: old.asOf || asOf, items: featuredColleges().concat(old.items.filter((c) => !c.featured)) });
} else if (cmd === 'schools' && file) {
  const rows = parseCSV(fs.readFileSync(file, 'utf8')), items = schoolsFrom(rows, asOf);
  write('schools.json', { asOf, items });
  writePublicSchools(items, asOf, pointCheck(rows));
} else if (cmd === 'colleges' && file) {
  const featured = featuredColleges(), names = new Set(featured.map((c) => c.name_en.toLowerCase()));
  write('colleges.json', { asOf, items: featured.concat(collegesFrom(parseCSV(fs.readFileSync(file, 'utf8')), asOf).filter((c) => !names.has(c.name_en.toLowerCase()))) });
} else {
  console.log('usage:\n  node scripts/import.js seed-colleges\n  node scripts/import.js schools <file.csv> [as-of YYYY-MM-DD]\n  node scripts/import.js colleges <file.csv> [as-of YYYY-MM-DD]');
  process.exit(1);
}
