# Mera Bhavishya – Mera Nirnay • Career Guidance Portal

Bilingual (English / हिन्दी) career guidance for Class 10 and 12 students.

- `public/index.html`: the complete site (works offline on its own)
- `server/server.js`: zero-dependency Node backend that switches the site to **online mode**
- `public/manifest.webmanifest`, `public/sw.js`, `public/icon*.png|svg`: install-as-app and offline support (works on any static host; after one visit the site opens without internet)
- `public/img/*.webp`: the site's pictures; each has a `.json` sidecar saying where it came from. The home page uses `hero-students.webp` (the photograph from the December 2026 design preview; only a 509×339 copy was supplied, so replace it with the full-size original or a department photograph when available). Everything else is a flat illustration on white, 4:3, in two sizes (`ill-*-800.webp` and `ill-*-400.webp`): four from the design preview (`ill-tree`, `ill-careers`, `ill-school`, `ill-scholarship`) eighteen made with Figma AI as two sheets of nine and cut apart (page headers, stream cards, career groups), and three more from a sheet of three (`ill-class10`, `ill-class12`: portrait 300/600 for the home class cards; `ill-assess`: the assessment page header). Which picture goes on which inner page is set in one place, the `PICS` list in `public/index.html`: a page or card whose picture is missing from that list simply shows no picture. The older photo-style pictures (`cycle`, `nursing`, `road`, `students-*` and so on) are no longer used by the page and are kept only as alternatives. Without this folder the site still works; the pictures are simply missing.
- Class session (`#/class`): a counsellor runs the assessment for a whole class on one device and prints every report card (certificate + career profile, one A4 sheet double-sided per student). Names and answers stay in that browser.
- Fonts: Inter (English) and Noto Sans Devanagari (Hindi) from Google Fonts; the printed certificate keeps Khand and Anek Devanagari, loaded after the page. Offline or on a NIC server without internet the site falls back to the system font.
- Government-website basics (GIGW 3.0): every page has the government strip (skip link, text size, listen), one header, a search page and a footer with Privacy policy, Terms and policies (copyright, hyperlinking, content review), Accessibility statement, Help, Contact and feedback, Sitemap and the last-updated date. The owning department, contact details and Web Information Manager are filled in one place, `window.SITE` in `public/index.html`; empty fields show “To be notified”. Set `policiesApproved: true` there once the department has approved the privacy policy and terms (this removes the “working draft” notice), and update `updated` when content is reviewed. The site is designed to follow GIGW 3.0 and WCAG 2.1 AA; it has not been audited or certified.

```bash
npm start      # → http://localhost:8080
npm test
```

See [BACKEND-GUIDE.md](BACKEND-GUIDE.md) for configuration, data import and uploads.
