---
name: Mera Bhavishya – Mera Nirnay
description: The Government of Haryana's free, bilingual career guidance portal for Class 10 and 12 students, in a plain government-service look that follows GIGW 3.0.
colors:
  navy: "#173b69"
  navy-deep: "#0f2a4d"
  navy-tint: "#ecf1ff"
  link: "#14509b"
  ink: "#16202e"
  muted: "#4d5b6c"
  soft: "#647182"
  white: "#ffffff"
  band: "#f4f7fb"
  band-deep: "#e4eaf2"
  line: "#e3e8ef"
  line-strong: "#7d8ba0"
  amber: "#8a5a00"
  amber-tint: "#fff7e6"
  amber-line: "#f0d9a0"
  green: "#0b6b53"
  green-tint: "#e6f4f2"
  red: "#c5221f"
  focus: "#0b57d0"
  footer-rule: "#456287"
  print-ink: "#111111"
  interest-r: "#b42318"
  interest-i: "#1d4f91"
  interest-a: "#7a3e9d"
  interest-s: "#0f766e"
  interest-e: "#b45309"
  interest-c: "#475569"
  status-ok: "#137333"
  status-ok-tint: "#e6f4ea"
  status-warn: "#8a5a00"
  status-warn-tint: "#fdf3dc"
  status-err: "#c5221f"
  status-err-tint: "#fce8e6"
typography:
  display:
    fontFamily: "Inter, 'Noto Sans Devanagari', 'Noto Sans', system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 1.3rem + 3.3vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "0"
  headline:
    fontFamily: "Inter, 'Noto Sans Devanagari', 'Noto Sans', system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1.35rem + 1.5vw, 2.5rem)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0"
  section:
    fontFamily: "Inter, 'Noto Sans Devanagari', 'Noto Sans', system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 1.2rem + 0.7vw, 1.75rem)"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0"
  title:
    fontFamily: "Inter, 'Noto Sans Devanagari', 'Noto Sans', system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.2
  lead:
    fontFamily: "Inter, 'Noto Sans Devanagari', 'Noto Sans', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Inter, 'Noto Sans Devanagari', 'Noto Sans', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Inter, 'Noto Sans Devanagari', 'Noto Sans', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.4
  certificate:
    fontFamily: "Khand, MidDot, 'Anek Devanagari', 'Noto Sans Devanagari', 'Noto Sans', system-ui, sans-serif"
    fontSize: "pt and mm units on the A4 sheet"
    fontWeight: 600
    lineHeight: 1.02
rounded:
  card: "12px"
  control: "8px"
  pill: "999px"
spacing:
  page: "min(1200px, 100% - 3rem)"
  gutter-phone: "16px"
  strip: "44px"
  header: "72px"
  section: "clamp(2.75rem, 6vw, 4.5rem)"
  tap: "44px"
components:
  button-primary:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1.25rem"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.navy-deep}"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy}"
    rounded: "{rounded.control}"
    padding: "0.5rem 1.25rem"
    height: "44px"
  card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  page-header:
    backgroundColor: "{colors.band}"
    textColor: "{colors.ink}"
  chip:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "44px"
  chip-selected:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
  text-input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "44px"
  government-strip:
    backgroundColor: "{colors.band}"
    textColor: "{colors.ink}"
    height: "{spacing.strip}"
  header:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    height: "{spacing.header}"
  menu-sheet:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
  footer:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
  month-chip:
    backgroundColor: "{colors.navy-tint}"
    textColor: "{colors.navy}"
    rounded: "{rounded.control}"
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
---

# Design System: Mera Bhavishya – Mera Nirnay

## Overview

**Creative North Star: "A government service a student can trust at a glance"**

The portal looks like what it is: a free public service of the Government of Haryana. White pages, one navy, clear type in Hindi and English, hairline borders and the standard furniture of an Indian government website. The direction comes from the site owner's own design preview (Figma, December 2026) and their instruction to follow the Guidelines for Indian Government Websites (GIGW 3.0). It replaces the earlier "painted school wall" look.

Where the preview and the guidelines pull apart, the guidelines and accessibility win. The preview's slide dots became a plain Class 10 / Class 12 switch, nothing moves on its own, and every colour pair in the interface is held to 4.5 : 1.

Product truth stays in charge. The Haryana Government emblem stays in the header and footer. The page says "designed to follow" GIGW and WCAG, never "certified", because it has not been audited. Contact details that the department has not supplied are shown as "To be notified", never invented. The printed report card still has to survive an ordinary black-and-white school printer and stay exactly two pages.

**Key Characteristics:**
- White ground; a pale blue-grey band for page headers and alternating home sections.
- Navy for headings, the primary action, selected states and the footer. Nothing else competes with it.
- Inter and Noto Sans Devanagari; Hindi is set 6.25% larger so the two scripts look the same size.
- 12px cards, 8px controls, pill chips; flat, 1px hairlines, no decorative shadows.
- One header and one footer on every page; the government strip scrolls away, the header stays.
- GIGW furniture everywhere: skip link, text size, language, search, policies, accessibility statement, help, contact, sitemap, last updated.

## Colors

### Primary
- **Navy** (`navy` #173b69, `--pri`): headings, primary buttons, selected chips and tabs, number squares, progress bars, the footer ground. Hover and pressed: `navy-deep` #0f2a4d. Tint for icon tiles, month chips and selected rows: `navy-tint` #ecf1ff.

### Secondary
- **Link blue** (`link` #14509b): text links, always underlined in running text.
- **Focus blue** (`focus` #0b57d0): the 3px keyboard focus ring (white on the navy footer and other dark bars).

### Tertiary
- **Amber** (`amber` #8a5a00 on `amber-tint` #fff7e6, line `amber-line` #f0d9a0): "check this" notices and the second road tile.
- **Green** (`green` #0b6b53 on `green-tint` #e6f4f2): eligibility ticks and the third road tile.
- **Red** (`red` #c5221f): required marks and error text only.

### Neutral
- **Ink** #16202e for text, **muted** #4d5b6c for supporting text, **soft** #647182 for meta lines (never below 4.5 : 1 on white or on the band).
- **White** #ffffff pages and cards; **band** #f4f7fb page headers, alternate sections, the government strip; **band-deep** #e4eaf2 hover and tags.
- **Line** #e3e8ef hairlines; **line-strong** #7d8ba0 for input borders (3 : 1 against white).

### Interest colours (RIASEC)
R #b42318, I #1d4f91, A #7a3e9d, S #0f766e, E #b45309, C #475569. Always shown with the letter and the name, never colour alone.

### Status
ok #137333 on #e6f4ea, warn #8a5a00 on #fdf3dc, error #c5221f on #fce8e6.

### Named Rules
- **The One Navy Rule.** Navy is the only brand colour. Amber, green and red are signals, not decoration.
- **The 4.5 Rule.** Text and its background meet 4.5 : 1; borders that carry meaning meet 3 : 1. New colours are checked before they ship.
- **Never Colour Alone.** State is always also a word, an icon or a shape (selected chips are filled and `aria-pressed`, required fields say "required").

## Typography

Inter carries English; Noto Sans Devanagari carries Hindi and is listed right after Inter so mixed lines fall through cleanly. Both come from Google Fonts with a system fallback for offline and NIC-hosted copies. `html[lang=hi]` raises the root size to 106.25% because Devanagari reads smaller at the same size.

### Hierarchy
- **Display** (home h1): 800 (700 in Hindi), clamp(2.1rem, 1.3rem + 3.3vw, 3.5rem).
- **Headline** (page h1): 700, clamp(1.75rem, 1.35rem + 1.5vw, 2.5rem), navy.
- **Section** (h2): 700, clamp(1.375rem, 1.2rem + 0.7vw, 1.75rem).
- **Title** (h3/h4, card titles): 700, 1.125rem / 1.0625rem.
- **Body**: 1rem, line-height 1.55. **Lead**: 1.0625rem, muted.
- **Label** (breadcrumbs, table heads, meta): 0.8125rem, 600.

### Named Rules
- **No tracking tricks.** No negative letter-spacing in either script; Devanagari breaks under it.
- **Certificate type stays.** The printed sheets keep Khand and Anek Devanagari (`--cert-head`, `--cert-body`), loaded after the page, so the tested two-page layout does not move.
- **Text size is the user's.** A−/A/A+ scale the root; nothing is set in px that should scale.

## Layout

Content sits in a 1200px column with 1.5rem side margins (16px on phones). The home page alternates white and band sections: hero with the "Where are you right now?" roads card, four steps, explore cards and tools, upcoming exams, schools band. Inner pages start with a band header (breadcrumb, h1, one sentence, optional picture) and continue on white with cards.

Breakpoints: top navigation links show from 1248px (below that the menu button carries navigation); grids drop to two columns at 960px and one at 640px; tested down to 320px with no sideways scrolling.

Short pages keep the footer at the bottom of the window.

## Elevation & Depth

Flat. Cards are white with a 1px line; hover darkens the border. The only shadows are under things that float above the page: the toast and the certificate preview sheet.

### Named Rules
- **Borders, not shadows.** Separation comes from the band colour and hairlines.

## Shapes

12px for cards and pictures, 8px for buttons, inputs, tiles and month chips, full pills for filter chips and tags. Number markers are navy rounded squares.

### Named Rules
- **44px targets.** Every button, chip, link row and form control is at least 44px tall on touch screens (the strip's text-size, listen and language buttons too).

## Components

### Buttons
Primary: navy, white text, 8px, 44px (48px large). Secondary: white, navy text and 1.5px navy border. One primary action per view. Pressed: scale .97, off under reduced motion.

### Government strip and header
Strip: "हरियाणा सरकार | Government of Haryana", a visible "Skip to main content", A− A A+, listen. Header: emblem and name (link to home), five main links with a navy underline on the current one, हिन्दी / English switch, search, menu. The menu is a full-width sheet with every page in groups, the policies group and the text-size tools; Escape closes it and returns focus to the button. On phones the strip keeps the identity and a short "सुनें" listen button (text size is in the menu), and the header shows one language button (the other language), search and menu.

### Footer
Navy. Brand and one-line purpose; three link columns (Portal, For schools, Policies and access, including the language switch); useful government portals; disclaimer and picture note; © line, last-updated date and the "Designed to follow GIGW 3.0 and WCAG 2.1 (Level AA)" line.

### Cards / Containers
White, 1px line, 12px. Home explore cards are whole-card links with one illustration, a title, one sentence and a text action. Notices are band-coloured with a navy left rule; warnings are amber.

### Inputs / Fields
44px, 8px corners, `line-strong` border, visible label above, hint below, error text in red with the word, not colour alone.

### Chips and option buttons
Pill chips for single and multiple choice; selected is navy with white text and `aria-pressed`. Assessment answers are full-width option rows with a lettered marker.

### Four steps
Numbered navy squares 01–04 in a row with arrow connectors; stacked on phones.

### Exam list
Two columns of rows, each with a month chip (navy tint) and the exam name; the current month is marked "now" in words.

### Data
Fit bars and aptitude bars are navy on a band track; the interest radar is navy with the same scores as text beside it; tables scroll inside their own frame on phones.

### Pictures
One illustration style everywhere: flat shapes in navy, teal and yellow on a pale-blue blob, white ground, 4:3. Four come from the owner's preview; eighteen were made with Figma AI as two sheets of nine and cut apart, so they share one hand. Three more (Class 10 student, Class 12 student, assessment) were made the same way as one sheet of three in December 2026; the two class pictures are portrait (3:4, `ill-class10/12-300|600.webp`) for the home "Where are you right now?" cards. They sit whole (never cropped) in a white bordered slot: page headers (the assessment page now has one), stream cards, career-group headings, home class cards. The home hero is the one photograph. Every picture has a `.json` sidecar with its origin. Decorative pictures have empty `alt`; the hero has a description.

### Phone layouts
- Page headers: the picture sits small (5.25rem) beside the breadcrumb and page name, so content starts in the first screen.
- Career page: quick facts ("एक नज़र में") open the page at every width; below 960px the student's fit follows them, then a row of jump links (overview, courses, roadmap, colleges, official sites), and "Add to my plan" / "Compare" sit in a bar fixed to the bottom of the screen.
- Tables: the first cell is the row's name and carries no label; two-column tables show one line per row; tables over 8 rows show 6 and a "Show all N" button.
- Career tree: a closed road is one tap target; its detail page is the first row inside the opened road.
- Careers list: with no search or filter, each group folds to one row (tap to open; opened groups stay open). A student who has finished the assessment sees "Your top 3 matches" first. Search or any filter shows every group open.
- Results page: one main button (Print / Save as PDF) full width, the other three side by side.

### Home "Where are you right now?" card
One block: the question, a Class 10 / Class 12 switch, that class's roads (each a link to its branch page) and a link to the career tree for that class. It sits beside the hero; for a returning student, whose results take the hero's side, it moves to the band below the hero. (The portrait class pictures `ill-class10/12` are no longer used on home.)

### Assessment start page
Page header with picture and the one primary action. The nine steps are numbered (small navy-tint squares). "The research behind it" is folded (`details.faq`) so the page ends soon after the restore-code box.

### Schools near me and Colleges near me
A card above the filters (`#/near` for schools, `#/near/colleges` for colleges, and both tabs of `#/colleges`; the location is shared by both): one primary button with a pin icon and one line saying the location stays on the device. The browser's permission prompt appears only after that tap, never on page load. When it is on, the card says the distances are straight-line, warns when the location is rough or outside Haryana, and offers "Update my location" and "Show all schools" as secondary buttons. Under the button, a box takes a village, town or PIN code, so the page works without any permission; a name shared by several places offers up to eight choices. If permission is refused, fails, or the browser gives no answer in 9 seconds (Safari can do both without asking), the message says so, and Apple devices get the steps to switch location on. Each school card then shows its distance beside a pin icon. A school known only by its village or area shows "About 3 km" (whole km), one line saying what was measured, and "Find on Google Maps" (a search for its name) instead of "Open in Google Maps" (a pin at its point). Colleges are known only by village or town, so all of them say "About".

### Back to top
A 44px round white button with a navy arrow, bottom right, shown after two screens of scrolling; it returns to the top and moves focus to the page content.

### Policy and help pages
Privacy policy, Terms and policies (terms of use, copyright, hyperlinking, content review, disclaimer), Accessibility statement, Help and FAQ, Contact and feedback, Sitemap, Search. One reading column (`.prose`), plain headings, a "last updated" line. Privacy and Terms carry a "working draft" notice until `SITE.policiesApproved` is true. Contact fields come from `window.SITE`; empty ones read "To be notified".

### Report card sheets (print)
Two A4 portrait sheets per student: participation certificate and career profile. Ink frame, navy accents, Khand and Anek Devanagari, pt/mm units; legible in black and white.

## Do's and Don'ts

### Do:
- **Do** keep one navy primary action per screen and let everything else be white, band and hairline.
- **Do** write Hindi first and check every new string in both languages at 320px.
- **Do** run the axe check and the page sweep after any visual change, and the print tests after any change near the certificate.
- **Do** keep the footer policies, contact and last-updated date on every page.
- **Do** fill `window.SITE` from the department; show "To be notified" until then.
- **Do** mark links that leave the portal and open them in a new tab with a label that says so.

### Don't:
- **Don't** claim certification, audit or compliance the portal does not have. "Designed to follow" is the wording.
- **Don't** invent contact names, emails or phone numbers.
- **Don't** add carousels, auto-moving banners, pop-ups or anything that moves without the user asking.
- **Don't** add a second brand colour, gradients, glass or drop shadows.
- **Don't** use colour alone to show state, or text below 4.5 : 1.
- **Don't** change the certificate fonts or sheet sizes without re-running the print tests.
- **Don't** use photographs of identifiable children without the school's and parents' consent on record.
