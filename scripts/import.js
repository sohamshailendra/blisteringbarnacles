#!/usr/bin/env node
/* =====================================================================
   Data import for the portal backend. Writes server/data/*.json.
     node scripts/import.js seed-colleges                 featured colleges bundled in public/index.html, plus the Haryana
                                                          institutes of scripts/institutes.tsv; also writes public/data/colleges.json
     node scripts/import.js schools  <file.csv> [as-of]   UDISE+ school list (CSV); also writes public/data/schools.json,
                                                          the compact copy the page itself searches (no server needed)
     node scripts/import.js gis                           puts scripts/gis-schools.tsv and map-schools.tsv into public/data/schools.json
                                                          ("schools" does this too; this needs no CSV)
     node scripts/import.js colleges <file.csv> [as-of]   AISHE college list (CSV), merged with those two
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
  village: ['village', 'village_name', 'cluster', 'cluster_name', 'locality'], cluster: ['cluster_name', 'cluster'],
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

function readData(file) { try { return JSON.parse(fs.readFileSync(path.join(DATA, file), 'utf8')); } catch (e) { return { items: [] }; } }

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
      type: c.type, exam: c.exam, url: c.url, featured: true, source: FEATURED, updated: today() };
  });
}

/* ---------------- colleges and institutes of Haryana (scripts/institutes.tsv) ---------------- */
const FEATURED = 'Portal featured list';
const INST_SOURCES = [['Directorate of Higher Education, Haryana', '2026-12-29'], ['Haryana State Board of Technical Education', '2026-12-29'], ['Skill Development and Industrial Training Department, Haryana', '2019']];
const INST_KIND = { govt: 'Government', state: 'Government', central: 'Central government', aided: 'Government-aided', private: 'Private', deemed: 'Deemed university' };
function readInstitutes() {
  return fs.readFileSync(path.join(__dirname, 'institutes.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => {
    const f = l.split('\t'), src = INST_SOURCES[+f[14]] || [FEATURED, ''];
    if (f.length !== 15 || !INST_KIND[f[2]] || !HARYANA_DISTRICTS.includes(f[3])) throw new Error('institutes.tsv: ' + l);
    return { name_en: f[1], name_hi: '', city_en: f[4], city_hi: '', district: f[3], state: 'Haryana', type: f[0], kind: INST_KIND[f[2]], university: f[9], exam: '', address: f[6], pincode: f[5], url: f[10],
      women: f[7] ? 1 : 0, est: f[8], lat: f[11] ? +f[11] : '', lon: f[12] ? +f[12] : '', approx: f[13] ? +f[13] : 0, featured: false, source: src[0], updated: src[1] };
  });
}
/* the whole college list: featured ones first (with the location the department lists or the TSV give them), then the institutes, then other rows (AISHE) */
function allColleges(others) {
  const inst = readInstitutes(), byName = new Map(inst.map((c) => [c.name_en, c])), used = new Set();
  const old = new Map(readData('colleges.json').items.filter((c) => c.featured).map((c) => [c.name_en, c]));
  const feat = featuredColleges().map((c) => {
    const i = c.state === 'Haryana' && byName.get(c.name_en), o = old.get(c.name_en);
    if (o && ['name_hi', 'city_en', 'type', 'exam', 'url'].every((k) => o[k] === c[k])) c.updated = o.updated;      // unchanged: keep its date
    if (i) { used.add(i); ['kind', 'pincode', 'est', 'lat', 'lon', 'approx'].forEach((k) => { c[k] = i[k]; }); c.district = i.district; }
    return c;
  });
  const rest = inst.filter((c) => !used.has(c)), lost = rest.filter((c) => c.source === FEATURED);
  if (lost.length) throw new Error('institutes.tsv names a featured college that is not on the page: ' + lost.map((c) => c.name_en).join(', '));
  const have = new Set(feat.concat(rest).map((c) => c.district + spell(c.name_en)));
  return feat.concat(rest, others.filter((c) => !have.has(c.district + spell(c.name_en))));
}
function saveColleges(asOf, others) {
  const items = allColleges(others);
  write('colleges.json', { asOf, items });
  /* the compact copy the page searches in the browser */
  const lists = {}, sources = [], keep = ['name_en', 'name_hi', 'city_en', 'city_hi', 'district', 'state', 'type', 'kind', 'university', 'exam', 'address', 'pincode', 'url', 'women', 'est', 'aishe_code', 'phone', 'lat', 'lon', 'approx', 'featured'];
  ['district', 'state', 'type', 'kind', 'university'].forEach((k) => { lists[k] = Array.from(new Set(items.map((c) => c[k]).filter(Boolean))).sort(); });
  const rows = items.map((c) => {
    let n = sources.findIndex((s) => s[0] === c.source && s[1] === c.updated); if (n < 0) n = sources.push([c.source, c.updated]) - 1;
    return keep.map((k) => (lists[k] ? lists[k].indexOf(c[k] || '') : k === 'women' || k === 'featured' || k === 'approx' ? +c[k] || 0 : c[k] == null ? '' : c[k])).concat(n);
  });
  const head = JSON.stringify({ asOf, sources, lists, fields: keep.concat('src') });
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'colleges.json'), head.slice(0, -1) + ',"rows":[\n' + rows.map((r) => JSON.stringify(r)).join(',\n') + '\n]}\n');
  const inst = items.filter((c) => c.state === 'Haryana' && c.district);
  console.log(`wrote public/data/colleges.json (${rows.length} rows; in Haryana ${inst.length}: placed at their village ${inst.filter((c) => c.approx === 1).length}, at their town ${inst.filter((c) => c.approx === 2).length}, at one map listing ${inst.filter((c) => c.approx === 3).length}, not placed ${inst.filter((c) => c.lat === '' || c.lat == null).length})`);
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
   place, so a point is kept only if it can be believed. First, reread() repairs the points that were typed as degrees and
   minutes (29 deg 43.949 min as 29.43949), which moves a school by up to 40 km; whole blocks, such as Nissing, have this error.
   Then the schools of ALL levels in the file are the evidence
   (digits 1-9 of the UDISE code are the village or ward). A point is dropped when
     - it has 2 decimals or fewer (about 1 km), or
     - a school of another village is within 20 m (town-centre points differ in the last digits only), or
     - the village has other schools and none of them is within 3 km, or
     - it is more than 25 km from the middle of its block and not within 15 km of the middle of its PIN code, or
     - GeoNames has its village more than 5 km away, nearer to the other schools of its cluster.
   A school without a good point of its own gets an approximate one, and the page says so (`approx` in the file):
     1 = its village: the middle of the village's other schools when they lie together, else the village of that name
         in the GeoNames list (scripts/places-haryana.tsv) near its block;
     3 = one listing on an open map (scripts/map-schools.tsv);
     2 = its area: the middle of its school cluster (the group of neighbouring schools UDISE puts it in), else its town.
   With neither, the school stays in the list without a map point. `node scripts/import.js check <csv>` hides the
   good points one by one and prints how far off the approximate ones would be. */
function km(a, b) {
  const r = Math.PI / 180, h = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const median = (v) => { v = v.slice().sort((x, y) => x - y); const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };
const code = (v) => { v = String(v).replace(/\D/g, ''); return v.length === 10 ? '0' + v : v; };   // exports that store the code as a number drop the leading zero
const middle = (l) => [median(l.map((s) => s.at[0])), median(l.map((s) => s.at[1]))];
const spread = (l, m) => { const d = l.map((s) => km(m, s.at)).sort((a, b) => a - b); return d.length > 1 ? d[Math.floor(d.length * 0.75)] : 0; };
function group(list, key) { const m = new Map(); list.forEach((s) => { const k = key(s); if (k) { if (!m.has(k)) m.set(k, []); m.get(k).push(s); } }); return m; }
/* one spelling for a village name: Sikri, Seekri and "SEEKRI (12)" are the same */
function spell(n) {
  n = String(n).toLowerCase().replace(/\(.*?\)|[^a-z ]/g, ' ').replace(/\b(village|vill|city|urban|rural|ward|no|town|mc|part)\b/g, ' ').replace(/ /g, '');
  [['aa', 'a'], ['ee', 'i'], ['oo', 'u'], ['ou', 'u'], ['w', 'v'], ['ph', 'f'], ['kh', 'k'], ['gh', 'g'], ['dh', 'd'], ['th', 't'], ['bh', 'b'], ['chh', 'ch'], ['sh', 's'], ['z', 'j'], ['y', 'i']]
    .forEach(([a, b]) => { n = n.split(a).join(b); });
  return n.replace(/(.)\1+/g, '$1').replace(/[ah]+$/, '') || n;
}
/* villages whose UDISE spelling is too far from the GeoNames one to match by rule; each was checked by eye against its block
   and cluster (first 9 digits of the UDISE code: GeoNames name) */
const SAME = {
  '060301096': 'Katgorh', '060302012': 'Jhaguri', '060303025': 'Bhatauli', '060306002': 'Galauri', '060401036': 'Jandheri', '060405050': 'Pahladpur',
  '060503029': 'Bad Sikri', '060505003': 'Bir Bangaran', '060605022': 'Rai Tikhana', '060606003': 'Urdanah', '060801050': 'Malakpur', '060805012': 'Gewana',
  '060805003': 'Bali', '060805020': 'Kasendhi', '060901048': 'Sundarpur', '060904001': 'Amrali Khera', '060904078': 'Muhammad Khera', '061001075': 'Bhoda Hoshnak', '061004076': 'Lodhuwas',
  '061041002': 'Nahla', '061104002': 'Arniwali', '061104046': 'Rindhawa', '061201028': 'Muhabbatpur ki Dhani', '061206041': 'Dhani Raepur', '061305007': 'Kayala',
  '061401007': 'Gharnaoti', '061404017': 'Ghilaur Kalan', '061405018': 'Nayabas', '061501005': 'Bamnaula', '061501056': 'Shaikhupur Jat', '061502005': 'Barsa',
  '061502007': 'Balaur', '061502030': 'Khirman', '061502052': 'Pamala', '061504032': 'Saraula', '061505018': 'Gangtian', '061505031': 'Paltra',
  '061603069': 'Mahendragarh', '061701028': 'Dulehra Khurd', '061701090': 'Sanjarpur', '061701097': 'Sothani', '061704024': 'Kanharwas', '061705019': 'Bathwana',
  '061705076': 'Kaunsiwas', '061705117': 'Tarkiawas', '061801017': 'Dhanwanpur', '061801105': 'Garhi Harsaru', '061802004': 'Husainka', '061802033': 'Langra',
  '061802048': 'Mahaniyawas', '061802059': 'Panchgaon', '061916005': 'Aminpur', '062001006': 'Dudauli', '062004044': 'Kherli Nuh', '062006076': 'Chundhika',
  '062102003': 'Wali Muhammadpur', '062110026': 'Fraserabad Misa', '062201062': 'Mahi Khurd',
  '06120700122': 'Chaudhriwas'   // one school, filed under another village
};
function readPlaces() {
  const m = new Map();
  fs.readFileSync(path.join(__dirname, 'places-haryana.tsv'), 'utf8').split('\n').forEach((l) => {
    const f = l.split('\t'); if (f.length < 4) return;
    new Set([f[0], ...f[1].split(',')].filter(Boolean).map(spell)).forEach((k) => { if (!m.has(k)) m.set(k, []); m.get(k).push([+f[2], +f[3], f[4] === 'town']); });
  });
  return m;
}
/* Repairs points typed as degrees and minutes, or degrees, minutes and seconds, in a field meant for decimal degrees.
   A school's point is re-read only when the plain reading is more than 4 km from every village of its name (or, where the name is not
   in GeoNames, from the points of its own village, cluster or PIN code that did match), and the other reading is within 3 km and at
   least 3 times nearer (8 km and 4 times for those neighbours). Minutes with decimals and minutes with seconds can look alike; when the two readings are more than 300 m
   apart the school keeps the middle of them as an approximate point (`s.loose`). */
function reread(has, places) {
  const min = (v) => { const m = (v % 1) * 100; return m < 60 ? Math.floor(v) + m / 60 : null; };
  const sec = (v) => { const m = (v % 1) * 100, x = (m % 1) * 100; return m < 60 && x < 60 ? Math.floor(v) + Math.floor(m) / 60 + x / 3600 : null; };
  const nearest = (at, l) => l.reduce((d, p) => Math.min(d, km(at, p)), Infinity);
  let n = 0;
  function read(s, refs, reach, times) {
    const raw = nearest(s.at, refs); if (raw <= 4) return true;
    const a = s.at.map(min), b = s.at.map(sec); if (a.includes(null)) return false;
    const two = !b.includes(null), at = two ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : a, d = nearest(at, refs);
    if (d > reach || d * times > raw) return false;
    s.at = at; s.loose = two && km(a, b) > 0.3; s.reread = true; n++;
    return true;
  }
  const rest = has.filter((s) => { const l = places.get(spell(SAME[s.udise] || SAME[s.v] || s.village)); return !(s.sure = !!l && read(s, l, 3, 3)); });
  const sure = has.filter((s) => s.sure), by = [group(sure, (s) => s.v), group(sure, (s) => s.c), group(sure, (s) => s.b + s.pin)];
  rest.forEach((s) => {
    const l = [s.v, s.c, s.b + s.pin].map((k, i) => by[i].get(k)).find((x) => x && x.length > 1);
    if (l) read(s, l.map((o) => o.at), 8, 4);
  });
  return n;
}
function placer(rows) {
  const all = rows.map((r) => ({ udise: code(pick(r, 'udise')), at: [num(pick(r, 'lat')), num(pick(r, 'lon'))], pin: pick(r, 'pincode'), village: pick(r, 'village'), rural: /^rural/i.test(pick(r, 'location')), cluster: pick(r, 'cluster').toLowerCase() }))
    .filter((s) => s.udise.length === 11);
  all.forEach((s) => { s.v = s.udise.slice(0, 9); s.b = s.udise.slice(0, 6); s.c = s.cluster && s.udise.slice(0, 4) + s.cluster; });
  const has = all.filter((s) => s.at[0] && s.at[1]); has.forEach((s) => { s.typed = s.at; });
  const dec = (v) => (String(v).split('.')[1] || '').length, cellOf = (s, i, j) => (Math.floor(s.at[0] * 1000) + i) + ',' + (Math.floor(s.at[1] * 1000) + j);
  const places = readPlaces(), fixed = reread(has, places);
  const village = group(has, (s) => s.v), block = group(has, (s) => s.b), pin = group(has, (s) => s.pin), cell = group(has, (s) => cellOf(s, 0, 0));
  block.forEach((l, k) => block.set(k, middle(l))); pin.forEach((l, k) => pin.set(k, l.length >= 4 ? middle(l) : null));
  has.forEach((s) => {
    if (dec(s.typed[0]) <= 2 || dec(s.typed[1]) <= 2) return;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if ((cell.get(cellOf(s, i, j)) || []).some((o) => o.v !== s.v && km(o.at, s.at) <= 0.02)) return;
    const others = village.get(s.v).filter((o) => o !== s);
    if (others.length && !others.some((o) => km(o.at, s.at) <= 3)) return;
    const p = pin.get(s.pin);
    s.good = km(block.get(s.b), s.at) <= 25 || !!p && km(p, s.at) <= 15;
  });
  /* a village school whose point is in another place, often the nearest town: GeoNames has its village elsewhere, and the schools of its cluster are nearer to that */
  const near = group(has.filter((s) => s.good), (s) => s.c);
  const away = has.filter((s) => {
    if (!s.good || !s.rural) return false;
    const c = (near.get(s.c) || []).filter((o) => o.v !== s.v); if (c.length < 2) return false;
    const m = middle(c), l = (places.get(spell(SAME[s.udise] || SAME[s.v] || s.village)) || []).filter((p) => km(p, m) <= 10);
    return spread(c, m) <= 6 && l.length > 0 && l.every((p) => km(p, s.at) > 5 && km(p, m) * 1.5 < km(s.at, m));
  });
  away.forEach((s) => { s.good = false; });
  const good = has.filter((s) => s.good);
  const gv = group(good, (s) => s.v), gn = group(good, (s) => s.b + spell(s.village)), gc = group(good, (s) => s.c), gb = group(good, (s) => s.b);
  gb.forEach((l, k) => gb.set(k, l.length >= 3 ? middle(l) : null));
  const gd = group(good, (s) => s.udise.slice(0, 4)); gd.forEach((l, k) => gd.set(k, middle(l)));
  const but = (m, k, s, n) => { const l = (m.get(k) || []).filter((o) => o !== s); return l.length >= n ? l : null; };
  function guess(s) {
    const same = SAME[s.udise] || SAME[s.v]; let town = null;
    const near = but(gc, s.c, s, 2), nearAt = near && middle(near), together = near && spread(near, nearAt) <= 5;
    const mates = but(gv, s.v, s, 1) || but(gn, s.b + spell(s.village), s, 1);
    if (mates && !SAME[s.udise]) {
      const m = middle(mates);
      if (mates.length > 1 ? spread(mates, m) <= 2.5 : !near || km(nearAt, m) <= 10) return [m, 1];
    }
    const from = gb.get(s.b) || (together ? nearAt : null) || gd.get(s.udise.slice(0, 4));
    if (from) {
      let l = (places.get(spell(same || s.village)) || []).filter((p) => km(from, p) <= (same ? 25 : 22));
      if (l.length > 1 && l.some((p) => km(l[0], p) > 1.5)) {      // two villages of this name near the block: only the cluster can tell which
        l = near ? l.sort((a, b) => km(nearAt, a) - km(nearAt, b)) : [];
        if (l.length && km(nearAt, l[1]) < 2 * km(nearAt, l[0]) + 3) l = [];
      }
      if (l.length && !l[0][2]) return [l[0], 1];
      town = l[0];      // a large town is too wide to call it the school's village
    }
    return together && (!gb.get(s.b) || km(gb.get(s.b), nearAt) <= 25) ? [nearAt, 2] : town ? [town, 2] : null;
  }
  const by = new Map(all.map((s) => [s.udise, s]));
  const place = (udise) => { const s = by.get(udise); if (!s) return null; if (s.good) return [s.at, s.loose ? 1 : 0]; return guess(s); };
  place.fixed = fixed; place.away = away; place.good = good;
  place.check = () => { const e = { 1: [], 2: [] }; good.filter((s) => !s.loose).forEach((s) => { const g = guess(s); if (g) e[g[1]].push(km(g[0], s.at)); }); return e; };
  return place;
}
/* government schools the UDISE file lacks (scripts/schools-extra.tsv); one that a newer UDISE file has is left out here */
const EXTRA_ASOF = '2018-08-14';
function extraSchools(items) {
  const have = new Set(items.map((s) => s.district + spell(s.name)));
  return fs.readFileSync(path.join(__dirname, 'schools-extra.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => {
    const f = l.split('\t');
    return { name: f[1], district: f[2], block: f[3], village: f[4], pincode: f[5], location: f[6], class_to: +f[7], at: [+f[8], +f[9]] };
  }).filter((s) => !have.has(s.district + spell(s.name)));
}
function publicSchools(items, asOf, place) {
  const lists = { district: [], mgmt: [], board: [], school_type: [] };
  Object.keys(lists).forEach((k) => { lists[k] = Array.from(new Set(items.map((s) => s[k]))).sort(); });
  const rows = items.map((s) => {
    const p = place(s.udise);
    return [s.udise, s.name, lists.district.indexOf(s.district), s.block, s.village, s.pincode, lists.mgmt.indexOf(s.mgmt), lists.board.indexOf(s.board), s.location,
      s.class_from, s.class_to, lists.school_type.indexOf(s.school_type), s.est, s.teachers, s.students_x, s.students_xii, p ? +p[0][0].toFixed(5) : '', p ? +p[0][1].toFixed(5) : '', p ? p[1] : 0, 0];
  });
  extraSchools(items).forEach((s) => rows.push(['', s.name, lists.district.indexOf(s.district), s.block, s.village, s.pincode, lists.mgmt.indexOf('Department of Education'), -1, s.location,
    '', s.class_to, -1, '', '', '', '', s.at[0], s.at[1], 1, 1]));      // -1 = not known
  return { asOf, source: 'UDISE+', sources: [['UDISE+', asOf], ['Haryana School Education Department', EXTRA_ASOF]], lists, fields: ['udise', 'name', 'district', 'block', 'village', 'pincode', 'mgmt', 'board', 'location', 'class_from', 'class_to', 'school_type', 'est', 'teachers', 'students_x', 'students_xii', 'lat', 'lon', 'approx', 'src'], rows };
}
/* locations and missing government schools from the Haryana GIS portal (scripts/gis-schools.tsv explains which are taken).
   Only an approximate location is replaced, so a better point in a newer UDISE file wins. Safe to run twice. */
const GIS = ['Haryana GIS portal', '2026-12-30'];
function applyGis(out) {
  const at = Object.fromEntries(out.fields.map((k, i) => [k, i])), L = out.lists;
  out.sources = out.sources.slice(0, 2).concat([GIS]);
  out.rows = out.rows.filter((r) => r[at.src] !== 2);
  const by = new Map(out.rows.map((r) => [r[at.udise] || L.district[r[at.district]] + '/' + r[at.name], r]));
  let moved = 0, added = 0;
  fs.readFileSync(path.join(__dirname, 'gis-schools.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').forEach((l) => {
    const f = l.split('\t'), r = by.get(f[1]);
    if (f[0] === 'point') {
      if (r && r[at.approx]) { r[at.lat] = +f[2]; r[at.lon] = +f[3]; r[at.approx] = 0; moved++; }
    } else if (f[0] === 'new') {
      if (r) return;
      const d = L.district.indexOf(f[5]); if (d < 0 || f.length !== 10) throw new Error('gis-schools.tsv: ' + l);
      const row = out.fields.map(() => '');
      Object.entries({ udise: f[1], name: f[4], district: d, block: f[6], mgmt: L.mgmt.indexOf('Department of Education'), board: -1, location: f[7], class_from: +f[8], class_to: +f[9], school_type: -1, lat: +f[2], lon: +f[3], approx: 0, src: 2 }).forEach(([k, v]) => { row[at[k]] = v; });
      out.rows.push(row); added++;
    } else throw new Error('gis-schools.tsv: ' + l);
  });
  /* then the open maps (scripts/map-schools.tsv), again only where the location is not exact */
  let exact = 0, about = 0;
  fs.readFileSync(path.join(__dirname, 'map-schools.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').forEach((l) => {
    const f = l.split('\t'), r = by.get(f[0]);
    if (f.length !== 6 || !['0', '3'].includes(f[3])) throw new Error('map-schools.tsv: ' + l);
    if (!r || (r[at.lat] !== '' && !r[at.approx])) return;
    r[at.lat] = +f[1]; r[at.lon] = +f[2]; r[at.approx] = +f[3]; if (+f[3]) about++; else exact++;
  });
  console.log(`open maps: ${exact} schools placed exactly, ${about} near their spot`);
  console.log(`Haryana GIS portal: ${moved} approximate locations made exact, ${added} schools added`);
  return out;
}
function writePublicSchools(items, asOf, place) { savePublicSchools(applyGis(publicSchools(items, asOf, place))); }
function savePublicSchools(out) {
  const head = JSON.stringify({ asOf: out.asOf, source: out.source, sources: out.sources, lists: out.lists, fields: out.fields });
  fs.writeFileSync(path.join(ROOT, 'public', 'data', 'schools.json'), head.slice(0, -1) + ',"rows":[\n' + out.rows.map((r) => JSON.stringify(r)).join(',\n') + '\n]}\n');
  console.log(`wrote public/data/schools.json (${out.rows.length} rows, ${out.rows.filter((r) => r[19] === 1).length} of them from the department's list; placed at their village ${out.rows.filter((r) => r[18] === 1).length}, at their area ${out.rows.filter((r) => r[18] === 2).length}, at one map listing ${out.rows.filter((r) => r[18] === 3).length}, not placed ${out.rows.filter((r) => r[16] === '').length})`);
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
  saveColleges(asOf, readData('colleges.json').items.filter((c) => !c.featured && c.source === 'AISHE'));
} else if (cmd === 'schools' && file) {
  const rows = parseCSV(fs.readFileSync(file, 'utf8')), items = schoolsFrom(rows, asOf);
  write('schools.json', { asOf, items });
  writePublicSchools(items, asOf, placer(rows));
} else if (cmd === 'gis') {
  savePublicSchools(applyGis(JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'data', 'schools.json'), 'utf8'))));
} else if (cmd === 'check' && file) {
  const place = placer(parseCSV(fs.readFileSync(file, 'utf8'))), e = place.check();
  console.log(`${place.fixed} points typed as degrees and minutes repaired; ${place.away.length} village schools with a point somewhere else dropped`);
  [[1, 'village'], [2, 'area']].forEach(([k, name]) => {
    const d = e[k].sort((a, b) => a - b), at = (q) => d[Math.floor(d.length * q)].toFixed(1);
    if (d.length) console.log(`${name}: ${d.length} known schools hidden and placed again; half within ${at(0.5)} km, 90% within ${at(0.9)} km, 95% within ${at(0.95)} km`);
  });
} else if (cmd === 'colleges' && file) {
  saveColleges(asOf, collegesFrom(parseCSV(fs.readFileSync(file, 'utf8')), asOf));
} else {
  console.log('usage:\n  node scripts/import.js seed-colleges\n  node scripts/import.js schools <file.csv> [as-of YYYY-MM-DD]\n  node scripts/import.js gis\n  node scripts/import.js check <file.csv>\n  node scripts/import.js colleges <file.csv> [as-of YYYY-MM-DD]');
  process.exit(1);
}
