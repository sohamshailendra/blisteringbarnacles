---
version: 1
slug: "public-index-html"
primary_target: "public/index.html"
related_targets: []
---

# Surface: Mera Bhavishya portal (whole site, public/index.html)

Scope: every view of the single-file portal, the counsellor class session and the printed report card set.
Mode: home is a service start page; everything else is Operate/Read. One government-service look covers both, chrome included.
Audience and job: a Class 10/12 student on a low-end Android phone, Hindi first, often offline, finding a stream and next step; secondary, a school counsellor running a class on one shared device and printing every report card.
Constraints: user-supplied design preview (Figma export, desktop 1440 and phone 390, December 2026) and the user's instruction to follow GIGW 3.0. This replaces the earlier "school wall paint" world. Haryana emblem kept; bilingual; offline; WCAG 2.1 AA; certificate prints in black and white and stays exactly two pages.
Imagery: home hero photograph and four flat illustrations taken from the preview (origin to be confirmed by the owner, noted in public/img/*.json); inner pages, stream cards and career groups use eighteen flat illustrations in the same style, made with Figma AI as two sheets of nine.

## Direction contract

THESIS: A plain, trustworthy government service page: white ground, one navy, clear type in both scripts, and the standard furniture of an Indian government website (government strip, policies, accessibility statement, contact, sitemap, last updated). Follows the user's preview; where the preview and GIGW differ, GIGW and accessibility win.

OWN-WORLD: White #ffffff pages, pale band #f4f7fb for page headers and alternating home sections, navy #173b69 for headings, primary buttons, selected states and the footer, link blue #14509b, ink #16202e, muted #4d5b6c, hairlines #e3e8ef. Small tinted chips: blue #ecf1ff, amber #fff7e6, green #e6f4f2. Inter for English, Noto Sans Devanagari for Hindi (root size +6.25% in Hindi). 12px card corners, 8px controls, pill chips; flat, hairline borders, no decorative shadows.

STORY: The student lands on a hero with one sentence, two actions and the six roads after Class 10 (or twelve after Class 12); picks their class; reads the four steps; opens one of the four explore cards or a tool; sees the next exam months; counsellors find the class session and School Corner in the last band. Policies, help and contact are one tap away in the footer on every page.

FIRST VIEWPORT: Government strip (हरियाणा सरकार | Government of Haryana, skip link, A− A A+, listen), then the header (emblem, name, five links, language switch, search, menu). Hero: h1, lead, "Start the free assessment" and "Explore the Career Tree", photograph, and the roads card with a Class 10 / Class 12 switch.

FORM: User-pinned from their own preview. Signature: the numbered four-step row with arrow connectors, and the month-chip exam list.

FINISH: checked with axe (WCAG 2.1 A/AA rules) on every view in both languages at 320, 390 and 1280 px, the page sweep, and the print tests (certificate 2 pages, class session set); documented in DESIGN.md. Not independently audited or certified.
