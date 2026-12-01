# Weekly check: latest official notifications

This is the standing instruction for the scheduled task that runs once a week and keeps
`public/data/notices.json` up to date. The site shows that file on the Exam Calendar page as
"Latest official notifications". Students act on these dates, so a wrong date is worse than a
missing one.

## What to do each run

1. Start from the latest `master` (`git fetch origin master`, then branch from `origin/master`).
   Read `public/data/notices.json` and `test/notices.js`.
2. Open each official source below and read what it says today. Fetch pages with `curl -L` and a
   browser user-agent; read PDFs with `pdftotext`, or as images (`pdftoppm`) when they are scans.
3. Work out what changed since the file was last updated:
   - a new notification, exam date, application window, admit card or result date
   - a date that was changed or extended
   - an item that has passed and should go
4. Edit **only** `public/data/notices.json`. Set `checked` to today's date.
5. Run `npm test`. It must pass.
6. Commit on the branch your session was told to develop on. If it was not given one, use
   `notices/update-<today's date>`. Push, and open a pull request against `master` (see "The pull
   request"). Do not merge it.
   If only `checked` changed, still open the pull request, with the title
   "Notifications: no changes, re-checked <date>". The site shows a warning when `checked` is more
   than 10 days old, so the owner needs this one too.
7. If an official site could not be read, do not guess. Leave its items as they are, keep their
   old `verified` date, and list the site in the pull request under "Could not check".

## Rules

- **Official sources only.** A fact goes in only if you read it yourself on the official site or
  in its PDF, in this run. Never take a date from a news site, a coaching site, a "sarkari result"
  site, a search-result summary or your own memory. Use web search only to find where an official
  notice lives.
- **Link to the notice itself** (the PDF or the page that states the fact), not to a home page,
  unless the fact is on the home page.
- **Exact dates.** Copy day, month and year exactly. If the official page says "to be announced",
  do not put a date.
- **Both languages.** `exam` and `text` need English and Hindi that say the same thing, with the
  same numbers. Plain, short sentences a Class 10 student can follow. At most 320 characters.
- **Scope:** exams, admissions and scholarships relevant to Class 10 and 12 students in Haryana —
  the ones on the site's exam calendar and scholarship pages. Skip recruitment notices that need a
  degree, results of individual posts, and tenders.
- **Nothing expired.** Remove an item once its `until` date has passed.
- **At most 30 items**, soonest first matters most.
- "Not announced yet" items (`kind: "awaited"`) are worth keeping for big exams when other
  websites are publishing guessed dates. Remove them once the official notice appears.
- Do not edit `public/index.html`, the tests or this file. If the format needs to change, say so
  in the pull request instead.

## The file

```json
{
  "checked": "2026-12-01",
  "items": [
    {
      "id": "jee-main-2027-s1",
      "exam": { "en": "JEE (Main) 2027 — Session 1", "hi": "JEE (Main) 2027 — सत्र 1" },
      "text": { "en": "Admit card from 13 January 2027. …", "hi": "प्रवेश-पत्र 13 जनवरी 2027 से। …" },
      "kind": "exam",
      "date": "2026-12-30",
      "until": "2027-01-28",
      "source": "NTA public notice dated 24 October 2026",
      "url": "https://…official…/notice.pdf",
      "verified": "2026-12-01"
    }
  ]
}
```

- `id`: lower-case words joined by hyphens; keep it stable while the item lives.
- `kind`: `exam`, `apply`, `admit`, `result`, `notice` or `awaited`.
- `date`: the next date the student must act on or know (YYYY-MM-DD), or `null`. Move it forward
  as stages pass (application deadline → admit card → exam).
- `until`: the last day the item is still useful. The site hides it after that.
- `source`: who published it and the notice date, in English.
- `verified`: the date you last read this fact on the official source.

## Official sources

| What | Where |
|---|---|
| JEE (Main) | https://jeemain.nta.nic.in/ (notices are PDFs on cdnbbsr.s3waas.gov.in) |
| NEET (UG) | https://neet.nta.nic.in/ |
| CUET (UG) | https://cuet.nta.nic.in/ |
| JEE (Advanced) | https://jeeadv.ac.in/ |
| NDA, CDS | https://www.upsc.gov.in/examination-calendar/ |
| CLAT | https://consortiumofnlus.ac.in/ |
| CBSE boards | https://www.cbse.gov.in/cbsenew/cbse.html |
| Haryana board (HBSE) | https://bseh.org.in/ |
| Haryana CET and HSSC | https://hssc.gov.in/ |
| National scholarships | https://scholarships.gov.in/ |
| CA Foundation | https://www.icai.org/ |
| SSC | https://ssc.gov.in/ |

Known to refuse automated visits from this environment (as of December 2026): `nta.ac.in`,
`josaa.nic.in`, `uceed.iitb.ac.in`. `nid.edu` redirects to a host that is not allowed. Try them,
and report them under "Could not check" if they still fail.

A site outside the environment's allowed hosts fails with "no rule or network setting allows this
host". Do not work around that. Name the host in the pull request so the owner can decide whether
to allow it.

## The pull request

- Title: `Notifications: <short summary of what changed>`.
- Body, in plain language for a non-programmer:
  - **Changed:** one line per item added, changed or removed, with the official link.
  - **Checked, no change:** the sources that were read and had nothing new.
  - **Could not check:** sources that failed, and why.
- Open it with `gh api repos/<owner>/<repo>/pulls` (the `gh pr` commands do not work here).
- If an earlier pull request from this weekly check is still open (its title starts with
  "Notifications:"), say in the new one that it replaces that number, then close the earlier one
  with a one-line comment pointing to the new one. Close nothing else.
- Never merge it yourself. The owner reviews and merges.
