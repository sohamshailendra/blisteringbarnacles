# Backend guide — running the portal in online mode

`public/index.html` is the whole site. Opened on its own (file://, plain static hosting) it runs in
**offline mode**: the assessment, career tree, courses, scholarships, links, certificate and (on any web hosting)
the school directory all work, but School Corner shows "needs the portal server".

`server/server.js` is that server. When the page finds `GET api/meta` it switches to **online mode**:

| Feature | Offline | Online |
|---|---|---|
| Colleges directory, Colleges near me | Search / filter the list in the browser | Same |
| Schools directory, Schools near me | Search / filter the UDISE+ list in the browser | Same, plus "Use in School Corner" |
| School Corner (photo upload) | — | Coordinators submit school details + up to 5 photos, get a reference ID |
| Certificate | School name suggestions | School name suggestions |
| Scholarships / links | Bundled | Bundled, or overridden from `server/data/*.json` |

No dependencies — needs only Node 18 or newer.

## Run it

```bash
npm start                      # http://localhost:8080
PORT=80 npm start              # another port
docker build -t portal . && docker run -p 8080:8080 -v portal-data:/data portal
```

| Variable | Default | Meaning |
|---|---|---|
| `PORT` / `HOST` | `8080` / `0.0.0.0` | Where to listen |
| `STORAGE_DIR` | `server/storage` | Where uploads are saved (back this folder up) |
| `DATA_DIR` | `server/data` | Directory and list data |
| `UPLOAD_PIN` | *(none)* | If set, School Corner asks for this PIN before uploading |
| `MAX_PHOTOS` | `5` | Photos per submission |
| `MAX_UPLOAD_MB` | `30` | Max size of one submission |
| `ADMIN_TOKEN` | *(none)* | Turns on the admin downloads below |

Put it behind HTTPS (nginx / Apache / the NIC load balancer) for public use; the camera upload on
phones needs HTTPS anyway. Keep it running with `pm2`, `systemd` or similar.

## Data

```bash
npm run import:schools  -- path/to/udise_haryana.csv 2025-09-30   # UDISE+ secondary/senior-secondary schools
npm run import:colleges -- path/to/aishe_haryana.csv 2025-09-30   # adds AISHE colleges to the list below
npm run seed                                                       # featured colleges (index.html) + scripts/institutes.tsv
```

Column names are matched loosely (`udise_code`, `school_name`, `district_name`, `management`,
`rural_urban`, `lowest_class`, `highest_class`, `latitude` …; see `ALIASES` in `scripts/import.js`).
Restart the server, or send it `kill -HUP <pid>`, to load new data.

The college list is the 39 featured colleges of `index.html` plus `scripts/institutes.tsv`, a reviewed list of Haryana universities,
degree colleges, polytechnics, pharmacy colleges and ITIs. The sources, their dates and how each location was found are at the top of
that file; edit it by hand and run `npm run seed`. It writes `server/data/colleges.json` (for the API) and the compact
`public/data/colleges.json` that the page downloads; commit both. The ITIs come from a 2019 list, and most engineering, medical,
nursing and B.Ed. colleges are in none of the sources. Do not add the principals' names or phone numbers the sources print.

Map points: some UDISE+ points are degrees and minutes typed as decimals (all of Nissing block, much of Pataudi), up to 40 km off. The
importer repairs them; `node scripts/import.js check <file.csv>` prints how many, and how accurate the approximate points are. The
Haryana Space Applications Centre (hsac.org.in) has official village boundaries, but its terms forbid copying them without written
permission, so nothing in this repository comes from there.

The repository ships with 8,365 Haryana schools that teach class 9 or above.
The schools come from the India Data Portal's [UDISE "Basic Details of Schools"](https://ckandev.indiadataportal.com/dataset/udise/resource/457fddf1-982f-4c85-855d-5095578accc1)
file (Ministry of Education data, Open Data Commons Attribution License). The portal retrieved it on
12 January 2022, so newer schools and later changes are missing. To refresh the list, import a newer CSV:
the importer keeps Haryana schools (code 06) that teach class 9 or above and restores a dropped leading zero
in the UDISE code. School Corner still accepts manually typed school details.

The import writes two copies: `server/data/schools.json` for the API (School Corner lookup) and the compact
`public/data/schools.json` that the page downloads (about 260 KB compressed) when someone opens the school list.
Commit both. About one map point in seven in the source cannot be believed (a town centre, another village). The
importer replaces those in the public copy with an approximate point: the school's village (from its other schools, or
from the GeoNames list in `scripts/places-haryana.tsv`, CC BY 4.0), else its school cluster or town. The page writes
"about" beside those distances. The rules and the reviewed village spellings are in `scripts/import.js`;
`node scripts/import.js check <file.csv>` hides the good points and measures how far off the approximate ones are.
The public copy also carries the 29 government schools of `scripts/schools-extra.tsv`, which the UDISE file lacks. They come from the
department's August 2018 lists, have no UDISE code (so School Corner cannot look them up) and stand at their village. The importer
leaves one out once a newer UDISE file has a school of the same name in that district; delete the line if the name differs.
`scripts/gis-schools.tsv` holds locations from the Haryana GIS portal (gis.haryana.gov.in, read 30 December 2026) for schools that had only
an approximate one, and government schools the other two lists lack. The import applies it; `node scripts/import.js gis` applies it without a CSV.
`scripts/map-schools.tsv` does the same with OpenStreetMap and Overture Maps locations; its header gives the rules, licences and measured accuracy.
College campuses from the same portal are in `scripts/institutes.tsv` (approx 0); run `npm run seed` after editing that file.
"Schools near me" and "Colleges near me" need HTTPS, because browsers give a location only to secure pages.

`server/data/scholarships.json` and `links.json` may hold flat rows that replace the bundled lists
(`[]` = keep the bundled ones):

```json
[{ "id": "nsp", "from": 9, "tags": "all,income", "url": "https://scholarships.gov.in", "site": "scholarships.gov.in",
   "name_en": "National Scholarship Portal", "name_hi": "राष्ट्रीय छात्रवृत्ति पोर्टल", "who_en": "…", "who_hi": "…" }]
[{ "group": "exam", "ico": "📝", "name_en": "NTA", "name_hi": "NTA", "url": "https://nta.ac.in" }]
```

## School Corner uploads

Each submission is saved as `STORAGE_DIR/submissions/<ID>/photo1.jpg …` plus `submission.json`, and one
row is appended to `STORAGE_DIR/submissions.csv` (opens in Excel). Nothing about students is received.
Uploads are limited to 20 per hour per connection; photos must be JPEG (the page converts them).

With `ADMIN_TOKEN` set:

```
GET  /api/admin/submissions.csv?token=…              all submissions as CSV
GET  /api/admin/photo/<ID>/photo1.jpg?token=…        one photo
POST /api/admin/reload   (Authorization: Bearer …)   reload data files
```

## API (used by the page)

```
GET  api/meta                     counts, filter lists, maxPhotos, uploadPin
GET  api/public/scholarships      []  → page keeps its bundled list
GET  api/public/links             []
GET  api/schools?q&district&mgmt&board&location&cls&page&limit   { total, page, pages, items }
GET  api/schools/<udise>          one school, 404 if unknown
GET  api/colleges?q&district&type&region&page
POST api/submissions              multipart form → { ok, id } or { ok:false, error }
GET  api/health
```

`npm test` starts the server on a spare port and exercises every endpoint.
