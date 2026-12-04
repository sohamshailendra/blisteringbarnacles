---
target: whole website (public/index.html)
total_score: 26
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 4
target_identity: "file:/home/user/blisteringbarnacles/public/index.html"
target_fingerprint: "sha256:30c7d347ce66e7ff4d1994a066c9478d1df51999e1749a5195e3091e3ba5857f"
target_path: /home/user/blisteringbarnacles/public/index.html
timestamp: 2026-12-04T06-40-47Z
slug: public-index-html
---
Method: dual-agent (A: design review · B: detector + browser evidence)

## Design Health Score
| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 3 | Assessment progress excellent (section ticks, question n/54, minutes left); new question not announced to screen readers; results page title still says "Assessment" |
| 2 | Match System / Real World | 3 | Warm plain Hindi, school-wall world fits; Latin R/I/A/S/E/C tiles on 45 career cards with no key; academic citations block on assessment intro |
| 3 | User Control and Freedom | 2 | "Start again" on #/assess wipes finished results with no confirmation (a_start sets A.ans = {}) |
| 4 | Consistency and Standards | 3 | Painted components consistent; filters collapsed on careers but open on colleges; printed fit labels differ from screen; 3px vs 6–8px corners |
| 5 | Error Prevention | 2 | Unconfirmed restart; profile's one required field not marked, error only after scrolling 11 fieldsets |
| 6 | Recognition Rather Than Recall | 2 | Practical list depends on situation answers given ~50 questions earlier, not shown beside it |
| 7 | Flexibility and Efficiency | 3 | Results code, text size, read-aloud, class mode, search |
| 8 | Aesthetic and Minimalist Design | 2 | Home tight; app pages long (careers 12,537px on phone, results 7,475px) |
| 9 | Error Recovery | 3 | Plain, specific messages (profile, restore code, careless-answer notices) |
| 10 | Help and Documentation | 3 | Print how-to, class steps, disclaimers in context |
| **Total** | | **26/40** | **Acceptable** |

## Design Specificity Verdict
LLM: Home is authored (painted name with inline illustration, dado class signs, vertical number line, blackboard of dates, counsellors' green wall). App screens are ~two-thirds authored: painted chrome over a generic stack of identical white cards. CSS carries an older pill/shadow layer under a later "governs" layer; leftovers: 6–8px tiles (.cdot, .tdot, .code-line b), toast shadow, blue-grey radar grid, navy/slate certificate palette.
Detector: exit 2, 60 findings. design-system-color 26 (~20 are the certificate's own navy/gold print palette, undocumented), font-size 20 (real: 26 distinct computed sizes, 12–13px text in use), radius 12 (mostly overridden or mm print radii; real: .cdot 6px, .board 4px), font 1 (Menlo fallback, false positive), repeating-stripes 1 (assessment progress ticks, false positive). Browser: 0 contrast failures, 0 overflow, all focus styles visible; tap targets <44px (footer links 21px tall, breadcrumbs, college card links 29px, chips 38px); 13px text 252 elements on #/careers; skipped headings h1→h3 (#/assess, #/colleges), h2→h4 (#/calendar); /api/meta 404 on every load; "।." rendered 45× on #/careers Hindi (lines 4314, 4697 append '.' to Hindi text). No user-visible overlay (headless).

## Priority Issues
1. [P1] Results bury the answer: hero + 6 equal buttons + 8 analysis cards before dream/practical lists (~3,800px down on phone); aptitude "0/8" shown before careers. Fix: top careers / Class 10 stream in hero, one geru Print, other actions ghost, analysis in <details> below. layout, distill.
2. [P1] "Start again" destroys finished results with no confirm (ac.a_start). Fix: when step==='done', primary = "See my results"; confirm or keep old result until new run finishes. harden.
3. [P1] Profile step = 11 fieldsets / 39 chips incl. caste, disability, income on one screen; required field unmarked. Fix: split into required (class/stream) and optional family-situation screen (DEF defaults exist), 44px chips. onboard, clarify.
4. [P1] Focus lost on every re-render (body gets focus after chip/answer/advance); no live region for new question; role=radio without arrow keys. Fix: restore focus by data-act/data-v, focus h2.q (tabindex -1), aria-live on .q-meta, or aria-pressed buttons. harden, audit.
5. [P2] Practical-list reasoning invisible and print disagrees with screen (printed card merges lists, averages fit). Fix: situation strip with "change" link above practical grid, one "why" line per card, same labels on paper. clarify.

## Persona Red Flags
Jordan: RIASEC tiles unexplained; phone menu is bare hamburger (label hidden ≤640px); "खोजें"/"ढूँढें" group names synonyms; tree rows have two targets; assess start button below 9-step ledger.
Casey: 290KB gzip first load + 1MB fonts; tap targets 21–38px; results actions at top.
Sam: focus loss; h1→h3; questions set in condensed Khand; Likert labels 13px.
Village girl (Class 10, shared phone, Hindi): sensitive questions first; restart/erase next to results; returning-user panel shows her careers to the next user, "not you?" link is a 26px text button; Latin tokens in Hindi UI.
Counsellor (40 students): intro + profile cost period time; one student's restart can wipe a classmate's result before batch print.

## Minor Observations
"।." on 45 career cards (Hindi); /api/meta 404 console error on static site; results document.title; middle-dot spacing; intro "15 min" vs "12–15 min"; emoji in painted heading on calendar; past notices not marked past; career page facts ("at a glance") ~2,700px down, protective tips at bottom; brand wraps "मेरा भविष्य – मेरा / निर्णय"; certificate leads with English; 26 font sizes vs ~8-step ramp; footer (~600px) under every question; PRODUCT.md says "no analytics" while an aggregate visit counter now runs (update the doc).

## Questions to Consider
- If a student reads only the first screen of results, what should they leave with?
- Why does the printed card drop the dream/practical split that is the product's positioning?
- Should caste, disability and income come before the student has invested anything?
- Do Hindi-medium Class 10 students need R/I/A/S/E/C letters at all?
- Could the Likert scale itself be a painted number line?
