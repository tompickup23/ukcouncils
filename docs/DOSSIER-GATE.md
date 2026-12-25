# Dossier completion gate

Definition agreed for implementation in Tom's task of 15 November 2026. Applies to the 296 English billing profiles in the pinned 2026/27 council tax table. The denominator is not the 361-body UK Places registry. Completion is due by mid January 2027 and is a necessary gate for the May to June 2027 reversal. Passing this gate does not authorise the reversal, a merge or a deployment; Search Console evidence before and after remains a separate condition.

Read with [the dossier audit](DOSSIER-STATE-2026-11-14.md), [the source decisions](DOSSIER-SOURCES-2026-11.md) and [the two-site plan, section 10](https://github.com/tompickup23/ukcounciltax/blob/docs/plan-lookahead-2026-11-15/docs/PLAN-2026-11-13-ASSESSMENT-AND-NEXT.md#10-look-ahead-from-15-november-2026-late-evening). The branch link is the planning version requested for this work.

## What complete means

Every required part of D1, D3 and C1 to C9 on every billing profile must have exactly one state:

1. **Built from a pinned source (`built`).** The expected content is present in the built HTML, with its existing source lines. The build report records the committed input paths and SHA-256 hashes. Existing source integrity, figure, citation and held-data checks still apply. A marker without content, a missing source pin or an unexplained missing section fails.
2. **Absent with a stated reason (`absent`).** The content is absent and exactly one visible explanation appears in the profile's coverage section. Reason kinds are `no-source`, `not-published` or `held`. No source means no usable source in this site's pinned holdings; it does not assert that the council has published nothing. `not-published` requires specific publisher evidence and is not used for any current gap. Held means an unresolved source, identity, reuse or scope decision. A blank, hidden, duplicated or missing explanation fails.
3. **Out of the January scope by Tom's decision (`out-of-scope`).** The content remains absent, the same visible explanation remains, and the report records the authority and effective date of the scope decision. The task of 15 November 2026 authorised five defaults. Three are still encoded (audit, additional body types and contracts), in effect since 16 December 2026. A different decision requires a reviewed change to the state rules and, where applicable, pinned data. No live research is read by the build.

An item with several parts is `absent` if any part is absent, otherwise `out-of-scope` if any part is excluded, otherwise `built`. This conservative roll-up does not hide built parts: their individual states and counts are reported separately. For example, C3 is built on only three profiles because most profiles have no row on the MHCLG audit lists, no EFS entry or no inspected notice, although their budgets are built. Completion means every part is accounted for in one of the three states, not that every possible figure exists.

The build must fail if any expected profile or item is missing, any part has conflicting states, a built part is missing or unpinned, or an absent or excluded part has no visible reason. The current absence wording describes the site's holdings only. It does not name people, infer a financial status or turn an EFS omission into a negative claim.

## Item boundaries and measured counts

Measured on 25 December 2026 at commit `32c3fa7` (PR 89), which is main `7fbe621` plus the `/llms.txt` text file and changes no page: 329 HTML pages, 296 billing profiles and 0 failures, on Node 22.23.4. The hosted checks then built main and `a60f1b4`, the PR head at the time, from fresh checkouts and printed the same counts ([run 51709366730](https://github.com/tompickup23/ukcouncils/actions/runs/51709366730)). The scheduled refresh of 21 December 2026 on main `7fbe621` ([run 50807404553](https://github.com/tompickup23/ukcouncils/actions/runs/50807404553)) printed the same item counts.

The school calendar counts were measured again later that day, after the snapshot of 25 December 2026 was pinned and the lookup repaired: they rise from 287 to 289, and nothing else moves. Every built, absent and out of scope count below is read from the local build's report, `.ops/dossier-coverage.json`. These figures are not in that report: the causes of the 97 absent election schedules, counted from the UK Elections register at commit `62c9b99`; the pay and bin links, from `data/links/local-links.json`; the inspected notices, from the section 114 register; and the county budget sections, counted by `npm run test:dist`.

Four items have moved since the measurement of 3 December 2026, which was taken on the service links branch (PR 83) cut from main `09f3e37`. C2 rises from 70 built to 80, because the election schedules repinned on 15 December (PR 87) print on 199 profiles, up from 174. C3 stays at three built, and two profiles, Barnet and Thurrock, move from absent to out of scope because the audit line is their only missing part. C7 and C9 move from absent to out of scope on all 296. Among the parts, the 216 audit absences are now out of scope. C6 is unchanged at 269 from that branch, and main itself went from 272 to 269 when PR 83 merged on 15 December: 263 pay links and 217 bin links, from the GOV.UK export of 2 December checked by UK Places on 3 December. Every other item and part count is unchanged. The tables record states checked against the built content and visible explanations.

| Item | Required parts | Built | Absent with reason | Out of scope |
|---|---|---:|---:|---:|
| D1 | Band D first, summary, type and tier, actions, population where held, sourced budget headline; election, collection and EFS facts are also checked under C2, C3 and C8 | 285 | 11 | 0 |
| D3 | Processed source citations and bibliography, including summary first use | 296 | 0 | 0 |
| C1 | Dossier shell, register and nearby and alike on each English billing profile | 296 | 0 | 0 |
| C2 | Verified election schedule, seats by party and control as separate parts | 80 | 216 | 0 |
| C3 | Budget and reserves, EFS, published payments, audit status and original statutory financial notices | 3 | 291 | 2 |
| C4 | Independently sourced programme panel where held | 184 | 112 | 0 |
| C5 | School calendar and reviewed council responsibilities | 289 | 7 | 0 |
| C6 | Checked official service links | 269 | 27 | 0 |
| C7 | Extension to additional body types, assessed as a dependency for each existing profile | 0 | 0 | 296 |
| C8 | Official collection observations and same-class Band D comparison | 296 | 0 | 0 |
| C9 | Sourced contracts and verified public referral | 0 | 0 | 296 |

D1's eleven partial profiles are the nine without a budget return plus Barnsley and Sheffield without matching population observations. C5's two responsibilities exceptions are City of London and Isles of Scilly, both already among the seven missing calendars.

| Part | Built | Absent with reason | Out of scope | Reason or boundary |
|---|---:|---:|---:|---|
| Summary, actions, register and nearby and alike | 296 | 0 | 0 | Existing structural checks retained |
| Population | 294 | 2 | 0 | No matching observation held |
| Budget summary and budget section | 287 | 9 | 0 | No return or non-zero headline in the pinned release |
| Election schedule | 199 | 97 | 0 | No printable schedule in the pinned register. 38 are verified there, but the quoted text does not state the year; 48 are unverified; 11 have no next election there (register status `abolished`, which their records date to 1 April 2027) |
| Seats by party | 294 | 2 | 0 | City of London chamber review; Isles of Scilly has no row |
| Control | 129 | 167 | 0 | Unsupported compiler labels held; no inference from totals |
| EFS | 51 | 245 | 0 | Not in the pinned list; no negative inference |
| Published payments | 234 | 62 | 0 | No dated summary held |
| Audit status | 80 | 0 | 216 | No row on the MHCLG lists 215; pension fund row only, Merton 1. North Yorkshire is attached under its printed former name by decision H2. PSAA per body data is out of the January scope and stays held |
| Section 114 original notices | 8 | 288 | 0 | Eleven inspected originals; non-exhaustive register, no negative inference |
| Independent programme panels | 184 | 112 | 0 | No independently sourced panel held |
| School holidays | 289 | 7 | 0 | No publishable calendar in the pinned snapshot. Barnsley and Sheffield are in it under their former codes, E08000016 and E08000019, which the lookup now tries |
| Responsibilities | 294 | 2 | 0 | Special authorities have no reviewed generic mapping |
| Official service links | 269 | 27 | 0 | No checked link held; 263 pay links and 217 bin links; GOV.UK export of 2 December 2026 |
| Additional body types | 0 | 0 | 296 | Out of the January scope; no suitable registry is held |
| Collection and Band D comparison | 296 | 0 | 0 | Observed collection is not a composite quality score |
| Contracts | 0 | 0 | 296 | Out of the January scope; no pinned source is held. UK Public Contracts is live, with pages for 14 of the 296, and is not linked |

The nine missing budget returns are Castle Point, Coventry, Cumberland, Dudley, Epping Forest, Greenwich, Guildford, South Gloucestershire and Warwick. Whole-county budget sections remain separately sourced on 160 profiles. A county budget is not apportioned to a district. C7 does not add county, combined authority, Scottish, Welsh or Northern Irish routes to the denominator. The existing 296 English profiles are already built under C1. C8 adds no new indicator, composite score or payments ranking.

The registry reorganisation field remains held everywhere under `CLAUDE.md`; it is not an input to C4's panel assessment. Restoring it still requires the corrected UK Places source, Tom's decision and two supporting sources. No private sister referral is introduced. Contracts are distinct from payments, including any future same-buyer or supplier link.

## Scope decisions and their defaults

Three of the five decisions still had **15 December 2026** as their decide-by date when it passed. Tom took C7 and C9 out of the January scope on 19 November 2026 (UK Council Tax `docs/DECISIONS-2026-11-19.md`) and confirmed on 3 December that all three defaults should apply (T3 in `docs/CODEX-SESSIONS-2026-12-03.md`). They took effect on 16 December 2026, Europe/London: the named part is **out of the January gate**, with its absence explanation retained on every affected page. That is not a claim that Tom has selected a source, and no data hold is lifted. The build uses the London calendar date and the tests cover both sides of the boundary. No public page text changed when the defaults took effect. Composition and the original notice register were decided on 16 November and have no automatic scope expiry; their unresolved profiles keep their specific reasons.

For most parts the gate checks that the expected reason is visible, not that it fits its cause. Audit, seats and control are the exception: each printed reason is chosen by cause, and all are tested but the two for City of London and Isles of Scilly. On 25 December 2026 three printed reasons are known not to fit: the election line on 38 profiles, and the two lines on all 296 that say a scope decision is awaited. New wording for them waits on Tom. The school holidays line no longer prints on Barnsley and Sheffield, whose calendars are now found.

| Decision | Default in effect since 16 December 2026 | What would bring it back into scope |
|---|---|---|
| PSAA audit data reuse | The 216 audit absences are out of the January scope with the same reasons; the 80 built lines are unaffected | Tom's decision that per body PSAA audit delivery data is needed, with its reuse terms cleared |
| C7 scope | Additional body types are out of the January scope; existing English billing profiles remain the denominator | Tom's decision on which body types need profiles, with a suitable registry, routes and sources |
| C9 scope | Contracts are out of the January scope; the contracts absence remains | Tom's decision that contracts are required, with a pinned figure, scope and date and verified live UK Public Contracts destinations |

Accepting a source or scope does not itself make a section built. The implementation must pin the approved evidence, update the expected parts and remove the corresponding reason only when the content actually renders. The reorganisation hold remains a separate standing decision and has no automatic expiry.

## School holiday source search

Retrieved or attempted **15 November 2026**, Europe/London. These are research links only. No calendar is built, imported, inferred or corrected. A date shown by a source is separate from the retrieval date. A missing publication date is recorded as such; search crawl dates and URL upload folders are not publication dates. School-specific dates are not promoted to authority-wide dates.

| Profile | Council's own page or publication | Date shown and scope | Retrieval date and outcome |
|---|---|---|---|
| Barnsley | [School terms and holidays](https://www.barnsley.gov.uk/services/schools-and-education/school-terms-and-holidays/) | 2026 to 2027 heading; autumn starts 1 September 2026 and summer term ends 21 July 2027. No publication or update date shown. Community and voluntary controlled schools. | 15 November 2026; council calendar verified |
| Blackpool | [School dates](https://www.blackpool.gov.uk/Residents/Education-and-schools/Blackpool-schools/School-dates.aspx) | Last modified 4 September 2023. No 2026/27 calendar on this page; it directs families to each school's own dates and INSET days. | 15 November 2026; council referral verified, no council-wide dated calendar located |
| City of London | [City of London schools](https://www.cityoflondon.gov.uk/services/education-and-learning/schools) | Updated 15 January 2026. School directory, including the maintained Aldgate School; no 2026/27 term dates on this page. | 15 November 2026; council directory verified, no council-wide term dates publication located |
| Enfield | [School term dates](https://www.enfield.gov.uk/services/children-and-education/term-dates) | Academic year 2026 to 2027; autumn starts 2 September 2026 and summer ends 22 July 2027. No publication or update date shown. The linked calendar PDF still labels its dates proposed. | 15 November 2026; council table verified, PDF status caveat retained |
| Halton | [School Term Dates](https://www.halton.gov.uk/education-and-families/schools/school-term-dates), [2026/27 PDF](https://www.halton.gov.uk/sites/default/files/2026-07/Halton%20LA%202026-27%20Term%20Dates.pdf) | Page says dates for 2026/27 are determined; PDF heading says proposed term dates, academic year 2026/27. No publication or update date shown. Community and voluntary controlled schools. | 15 November 2026; council publication verified, page/PDF status discrepancy retained |
| Isles of Scilly | [Schools and Colleges](https://www.scilly.gov.uk/childrens-services/schools-colleges) | Page update 6 May 2025 concerns transport policy. Council directs term date enquiries to Five Islands Academy, its one all-through school. No council calendar printed. | 15 November 2026; council referral verified, academy publication separately checked below |
| Newham | [School Term and Holiday Dates](https://www.newham.gov.uk/downloads/download/2922/school-term-and-holiday-dates-20262027), [2026/27 PDF](https://www.newham.gov.uk/downloads/file/8985/school-term-and-holiday-dates-calendar-2026-2027) | Academic year 2026/2027; autumn starts 2 September 2026 and summer ends 22 July 2027. No publication or update date shown. The PDF describes a framework for governing bodies, with individual school dates potentially different. | 15 November 2026; council publication verified |
| Sheffield | [School holidays and term dates](https://www.sheffield.gov.uk/schools-childcare/school-information-term-dates) | 2026/27 calendar approved 7 May 2025; autumn starts 1 September 2026 and final term ends 21 July 2027. Approval date, not a page update date. Community, voluntary controlled and special schools. | 15 November 2026; council calendar verified |
| South Tyneside | [Find a school and school holiday dates](https://www.southtyneside.gov.uk/article/1098/Find-a-school-and-school-holiday-dates), [Mortimer Primary School council entry](https://www.southtyneside.gov.uk/article/11269/Mortimer-Primary-School-and-Nursery-Unit) | No date verified: both council URLs returned HTTP 403. The school entry is a retrieval lead, not evidence for a borough calendar. | 15 November 2026; retrieval attempted in the web reader and direct HTTP, blocked; original date verification remains outstanding |

The council-linked [Five Islands Academy term dates page](https://fiveislands.scilly.sch.uk/term-dates/) links its [2026/27 academic calendar](https://fiveislands.scilly.sch.uk/wp-content/uploads/2026/04/Term-dates-2026_27.pdf). The PDF shows autumn 1 September to 18 December 2026, spring 4 January to 25 March 2027 and summer 12 April to 23 July 2027, with school closure days separately identified. Neither page nor PDF shows a publication or update date. Retrieved 15 November 2026. This is an academy source reached through the council, not a council-published authority calendar.

Five council calendar publications are verified. Scilly provides a verified council referral and a separate academy calendar. Blackpool and City of London provide council referral or directory evidence, not an authority calendar. South Tyneside remains blocked. Those limits explain why this research cannot honestly supply nine council-published calendars. Tom decides whether and how any of these sources enters the calendar pipeline. Seven of the nine profile calendars remain absent. Barnsley and Sheffield are built from the snapshot of 25 December 2026, which has a calendar for each, taken from the same two pages as in the table above.

### Held dates corrected on 25 December 2026

A built calendar is not a checked one. These 2026/27 dates in the snapshot of 27 September 2026 differed from the council's page. Each page was read on 25 December 2026, the dates were corrected at UK School Holiday Dates, and the snapshot was pinned again. `scripts/test-school-holidays.mjs` holds the corrected dates, and `tests/school-holidays.test.ts` runs it in the hosted checks, which nothing did before.

| Calendar | Was | Now, from the council's own page | Profiles that use it |
|---|---|---|---:|
| Gloucestershire | Christmas holiday ends 28 December 2026 | [Ends 3 January 2027; Term 3 opens on 4 January](https://www.gloucestershire.gov.uk/education-and-learning/term-dates/) | 6 |
| Sheffield | Christmas holiday ends 28 December 2026 | [Ends 1 January 2027; term starts on 4 January](https://www.sheffield.gov.uk/schools-childcare/school-information-term-dates) | 1 |
| Barnsley | No February half term; Easter holiday from 30 March 2027 | [Half term 15 to 19 February; Easter holiday 26 March to 9 April 2027](https://www.barnsley.gov.uk/services/schools-and-education/school-terms-and-holidays/) | 1 |
| Staffordshire | No February half term | [Half term 15 to 19 February 2027](https://www.staffordshire.gov.uk/schools-and-learning/school-term-dates) | 8 |
| Solihull | No February or May half term | [Half terms 15 to 19 February and 31 May to 4 June 2027](https://www.solihull.gov.uk/schools-and-learning/school-term-dates) | 1 |
| Salford | Easter holiday 26 March to 2 April 2027 | [Easter holiday 3 to 18 April; schools close on 2 April and open on 19 April 2027](https://www.salford.gov.uk/schools-and-learning/school-holidays/) | 1 |
| Tameside | Easter holiday from 29 March 2027 | [Easter holiday 26 March to 9 April 2027](https://www.tameside.gov.uk/education/governors/pupil-days-holidays-and-term-times-for-primary-s) | 1 |
| Cumberland | May half term from 1 June 2027 | [31 May to 4 June 2027](https://www.cumberland.gov.uk/schools-and-education/school-term-and-holiday-dates) | 1 |
| Harrow | May half term from 1 June 2027 | [31 May to 4 June 2027](https://www.harrow.gov.uk/schools-learning/school-term-dates) | 1 |
| Shropshire | May half term from 1 June 2027 | [31 May to 4 June 2027](https://next.shropshire.gov.uk/schools-and-education/term-time-and-holiday-dates/) | 1 |

Tameside's May half term, 31 May to 11 June 2027, is for primary schools. Its page gives secondary schools 31 May to 4 June. UK School Holiday Dates says so beside the calendar; this site links there and does not yet print the note. UK School Holiday Dates now refuses to publish a calendar with a school day that no term, holiday, staff day or bank holiday accounts for. Fourteen councils' pages refused the script that day and were not compared: Lancashire, Hampshire, Norfolk, Middlesbrough, Stockton-on-Tees, North Lincolnshire, West Berkshire, Southampton, Isle of Wight, Wiltshire, Manchester, Sunderland, Gateshead and Barnet.

## Original notice register

The decision of 16 November 2026 approves a non-exhaustive register of original notices. Each admitted record requires an original notice or report opened and read on the council's own site, including its committee system. It must carry an issue date and cite the Local Government Finance Act 1988 and the exact section 114 subsection as printed. Each record retains council, explicitly reviewed and assigned GSS identity, issue date, provision, original URL, page or paragraph locator, retrieval date and SHA-256 where original bytes are obtainable. A blocked binary has a null hash, never the hash of an error page. A supplementary notice is a separate record. No signatures, personal names, amounts, causes or explanations are retained. No current restriction or cessation is inferred from a historical document.

Three records need a note on what the printed provision means. Northumberland, 23 May 2022: the document is headed as a report under sections 114 and 114A, with one element under section 114(2) and another under section 114A(2). This register is of section 114 reports, so the page prints the section 114(2) element only and does not print the section 114A element. Thurrock, 19 December 2022, and Slough, 2 July 2021: each heading cites section 114 without a subsection, and subsection (3) is recorded from the place where the document quotes the statute, which is the page or paragraph the locator gives.

Tom's sessions maintain the register, on request. Refresh requires original inspection and explicit council identity review, a reviewed register diff, a new manifest pin and the same mutation, build and distribution checks. The source commit precedes page work. The build reads `data/budget/section-114-manifest.json` and its single pinned register file, never the research log or a live feed. The loader rejects unexpected fields and any unpinned file.

The [dry run](dossier-sources-2026-11/dry-run-section-114.json) records 11 admissions on Barnet, Birmingham, Croydon, Northumberland, Nottingham, Slough, Thurrock and Woking. All nine original retrieval leads are resolved; none remains unadmitted. All 11 originals have hashes. Birmingham 5 September 2023, Birmingham 21 September 2023 and Slough 2 July 2021 were first read through the web reader after direct requests returned HTTP 403; on 18 November 2026 each downloaded as a PDF with a browser user agent and was hashed. No hash is null. The [search log](dossier-sources-2026-11/section-114-register-search.json) records each attempt and the successful council library or committee copy where located. No news report, government letter, Commons Library table, EFS entry or council announcement admits a notice.

All other profiles have the same reason because the same fact holds for each: no entry in this site's inspected register. That wording does not assert that a council issued no notice. No profile is labelled as having a blocked original merely because another council's retrieval was blocked. The state rules kept a default for the notice register until PR 68 merged on 18 November 2026. It has no scope expiry now and stays in the gate.

## Page text exceptions and verification

Decision H2 of 19 November 2026 attaches the North Yorkshire County Council row on the 13 December 2024 table to the continuing North Yorkshire profile. The page prints the name as held, the four original questions and answers, one sentence explaining the name before 1 April 2023, and The North Yorkshire (Structural Changes) Order 2022, SI 2022/328, articles 2 and 3, in a source line. The new dated crosswalk and values are regenerated from the unchanged research table. Audit parts increase from 79 to 80 and absences fall from 217 to 216. The 2024 table reaches 51 profiles; the 2025 and 2026 tables remain at 32 and 19. Cumberland retains its own two rows; Merton and the 215 no-row profiles retain their exact reasons.

In the 20 November audit PR, only the North Yorkshire profile and the sources catalogue changed. The catalogue coverage became 80 and its identity wording admitted a reviewed continuing council under a former name. That comparison permitted only `councils/north-yorkshire/index.html` and `sources/index.html`.

For the service links rerun (session C1, PR 83) measured on 3 December, the numerical comparison permits `councils/*/index.html` and `sources/index.html`: service-link source dates and coverage counts change. Council tax, budgets, seats, control, collection and other existing observations remain unchanged.

The measurement of 25 December changes no page: its PR adds `/llms.txt` with its test, one distribution check, one licence constant in each of `src/lib/spending.ts` and `src/lib/school-holidays.ts`, and documents, so the numerical comparison allows none.

The [composition implementation record](COMPOSITION-SNAPSHOT-2026-11-16.md) remains the source of its decision and counts. The original notice checks compare actual dates, provisions, links, locators, citations and bibliography entries with the pinned records. They reject missing, additional, altered or hidden records, false absence explanations and any notice claim outside those checked rendering paths, including metadata.

### Refreshing composition

With Node 22.23.4 first on PATH and `UKELECTIONS_ROOT` set to the read-only checkout, run `node scripts/snapshot-composition.mjs --write`. Retrieve the actual linked identity pages again, preserve the printed control field and website licence, and repeat both control checks. A changed source column or join count stops the run. Review every difference between snapshots; a difference triggers review, never a reconstructed total. Update the loader's pinned date and manifest paths only after review. Commit the source before page work, then repeat the full build, unit, type, distribution, browser, actual CSP and number checks. The existing snapshot cannot be overwritten by the refresh command.


The build runs `scripts/check-dossier.mjs` after citation processing and writes the full per-profile, per-part state, reason, decision and input-hash report to ignored `.ops/dossier-coverage.json`. `npm run test:dist` also calls the coverage validator through the existing dossier gate. On a fresh checkout run `node scripts/import-ra-budget.mjs` first, as the hosted jobs do: `data/raw/` is not in git and two budget tests read it. To reproduce:

```sh
npm test
npm run check
npm run build
npm run test:dist
node scripts/diff-numbers.mjs .ops/baseline-dist dist
```

The baseline is a full build at the base commit before these edits. Keep it outside `dist` before building the candidate. The appendix is a frozen measurement, not the build's input. The current report must be regenerated for the January decision. No network research or document appendix is used to decide what renders.

Verification for the composition snapshot is recorded in PR 64. The build and distribution checks compare each rendered composition cell and admitted control line against the pinned snapshot. Mutation tests cover forbidden fields, unpinned values, unreconciled totals, unsupported and empty control, council disagreement and control on held or missing profiles. The withdrawn-registry guards remain unchanged.

## Every profile

`B` means built from a pinned source. `A` means at least one absent part, with each reason on the page. `O` means out of January scope under the recorded decision. Partial items use the conservative roll-up above; the full generated report lists their built and absent parts. All rows below come from the same build report as the tables above, measured on 25 December 2026.

| Profile | D1 | D3 | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| adur | B | B | B | A | A | B | B | B | O | B | O |
| amber-valley | B | B | B | A | A | B | B | B | O | B | O |
| arun | B | B | B | A | A | B | B | B | O | B | O |
| ashfield | B | B | B | A | A | B | B | B | O | B | O |
| ashford | B | B | B | A | A | B | B | B | O | B | O |
| babergh | B | B | B | A | A | B | B | B | O | B | O |
| barking-and-dagenham | B | B | B | A | A | A | B | B | O | B | O |
| barnet | B | B | B | A | O | A | B | B | O | B | O |
| barnsley | A | B | B | B | A | A | B | B | O | B | O |
| basildon | B | B | B | A | A | B | B | A | O | B | O |
| basingstoke-and-deane | B | B | B | A | A | B | B | B | O | B | O |
| bassetlaw | B | B | B | B | A | B | B | B | O | B | O |
| bath-and-north-east-somerset | B | B | B | B | A | A | B | B | O | B | O |
| bedford | B | B | B | A | A | A | B | B | O | B | O |
| bexley | B | B | B | B | A | A | B | B | O | B | O |
| birmingham | B | B | B | A | A | A | B | B | O | B | O |
| blaby | B | B | B | A | A | B | B | B | O | B | O |
| blackburn-with-darwen | B | B | B | A | A | B | B | B | O | B | O |
| blackpool | B | B | B | B | A | B | A | B | O | B | O |
| bolsover | B | B | B | A | A | B | B | B | O | B | O |
| bolton | B | B | B | A | A | A | B | B | O | B | O |
| boston | B | B | B | A | A | B | B | A | O | B | O |
| bournemouth-christchurch-and-poole | B | B | B | A | A | A | B | B | O | B | O |
| bracknell-forest | B | B | B | A | A | A | B | B | O | B | O |
| bradford | B | B | B | A | A | A | B | B | O | B | O |
| braintree | B | B | B | A | A | B | B | B | O | B | O |
| breckland | B | B | B | B | A | B | B | B | O | B | O |
| brent | B | B | B | A | A | A | B | B | O | B | O |
| brentwood | B | B | B | A | A | B | B | B | O | B | O |
| brighton-and-hove | B | B | B | B | A | B | B | B | O | B | O |
| bristol-city-of | B | B | B | A | A | A | B | B | O | B | O |
| broadland | B | B | B | A | A | B | B | B | O | B | O |
| bromley | B | B | B | B | A | A | B | B | O | B | O |
| bromsgrove | B | B | B | A | A | B | B | B | O | B | O |
| broxbourne | B | B | B | A | A | B | B | B | O | B | O |
| broxtowe | B | B | B | A | A | B | B | B | O | B | O |
| buckinghamshire | B | B | B | B | A | A | B | B | O | B | O |
| burnley | B | B | B | A | A | B | B | B | O | B | O |
| bury | B | B | B | A | A | A | B | B | O | B | O |
| calderdale | B | B | B | B | A | A | B | B | O | B | O |
| cambridge | B | B | B | A | A | B | B | B | O | B | O |
| camden | B | B | B | A | A | A | B | B | O | B | O |
| cannock-chase | B | B | B | A | A | B | B | B | O | B | O |
| canterbury | B | B | B | A | A | B | B | B | O | B | O |
| castle-point | A | B | B | A | A | B | B | B | O | B | O |
| central-bedfordshire | B | B | B | A | A | A | B | B | O | B | O |
| charnwood | B | B | B | A | A | B | B | B | O | B | O |
| chelmsford | B | B | B | B | A | B | B | B | O | B | O |
| cheltenham | B | B | B | B | A | B | B | B | O | B | O |
| cherwell | B | B | B | A | A | B | B | B | O | B | O |
| cheshire-east | B | B | B | A | A | A | B | B | O | B | O |
| cheshire-west-and-chester | B | B | B | A | A | A | B | B | O | B | O |
| chesterfield | B | B | B | B | A | B | B | B | O | B | O |
| chichester | B | B | B | B | A | B | B | A | O | B | O |
| chorley | B | B | B | B | A | B | B | B | O | B | O |
| city-of-london | B | B | B | A | A | A | A | B | O | B | O |
| colchester | B | B | B | A | A | B | B | B | O | B | O |
| cornwall | B | B | B | A | A | A | B | B | O | B | O |
| cotswold | B | B | B | B | A | B | B | B | O | B | O |
| county-durham | B | B | B | A | A | A | B | B | O | B | O |
| coventry | A | B | B | A | A | A | B | B | O | B | O |
| crawley | B | B | B | A | A | B | B | B | O | B | O |
| croydon | B | B | B | A | B | A | B | B | O | B | O |
| cumberland | A | B | B | B | A | A | B | A | O | B | O |
| dacorum | B | B | B | A | A | B | B | B | O | B | O |
| darlington | B | B | B | A | A | A | B | B | O | B | O |
| dartford | B | B | B | B | A | B | B | B | O | B | O |
| derby | B | B | B | A | A | B | B | B | O | B | O |
| derbyshire-dales | B | B | B | A | A | B | B | B | O | B | O |
| doncaster | B | B | B | A | A | A | B | B | O | B | O |
| dorset | B | B | B | A | A | A | B | B | O | B | O |
| dover | B | B | B | A | A | B | B | B | O | B | O |
| dudley | A | B | B | A | A | A | B | B | O | B | O |
| ealing | B | B | B | A | A | A | B | B | O | B | O |
| east-cambridgeshire | B | B | B | B | A | B | B | B | O | B | O |
| east-devon | B | B | B | A | A | B | B | B | O | B | O |
| east-hampshire | B | B | B | A | A | B | B | B | O | B | O |
| east-hertfordshire | B | B | B | A | A | B | B | B | O | B | O |
| east-lindsey | B | B | B | A | A | B | B | B | O | B | O |
| east-riding-of-yorkshire | B | B | B | A | A | A | B | B | O | B | O |
| east-staffordshire | B | B | B | A | A | B | B | B | O | B | O |
| east-suffolk | B | B | B | A | A | B | B | B | O | B | O |
| eastbourne | B | B | B | B | A | B | B | A | O | B | O |
| eastleigh | B | B | B | A | A | B | B | A | O | B | O |
| elmbridge | B | B | B | A | A | B | B | B | O | B | O |
| enfield | B | B | B | A | A | A | A | A | O | B | O |
| epping-forest | A | B | B | A | A | B | B | B | O | B | O |
| epsom-and-ewell | B | B | B | A | A | B | B | B | O | B | O |
| erewash | B | B | B | A | A | B | B | B | O | B | O |
| exeter | B | B | B | A | A | B | B | B | O | B | O |
| fareham | B | B | B | B | A | B | B | B | O | B | O |
| fenland | B | B | B | B | A | B | B | A | O | B | O |
| forest-of-dean | B | B | B | A | A | B | B | B | O | B | O |
| fylde | B | B | B | A | A | B | B | B | O | B | O |
| gateshead | B | B | B | B | A | A | B | A | O | B | O |
| gedling | B | B | B | B | A | B | B | B | O | B | O |
| gloucester | B | B | B | A | A | B | B | B | O | B | O |
| gosport | B | B | B | A | A | B | B | B | O | B | O |
| gravesham | B | B | B | B | A | B | B | B | O | B | O |
| great-yarmouth | B | B | B | A | A | B | B | B | O | B | O |
| greenwich | A | B | B | A | A | A | B | B | O | B | O |
| guildford | A | B | B | A | A | B | B | A | O | B | O |
| hackney | B | B | B | A | A | A | B | B | O | B | O |
| halton | B | B | B | A | A | A | A | B | O | B | O |
| hammersmith-and-fulham | B | B | B | A | A | A | B | A | O | B | O |
| harborough | B | B | B | A | A | B | B | B | O | B | O |
| haringey | B | B | B | A | A | A | B | B | O | B | O |
| harlow | B | B | B | B | A | B | B | B | O | B | O |
| harrow | B | B | B | A | A | A | B | B | O | B | O |
| hart | B | B | B | A | A | B | B | B | O | B | O |
| hartlepool | B | B | B | A | A | A | B | B | O | B | O |
| hastings | B | B | B | A | A | B | B | B | O | B | O |
| havant | B | B | B | A | A | B | B | B | O | B | O |
| havering | B | B | B | A | A | A | B | B | O | B | O |
| herefordshire-county-of | B | B | B | A | A | A | B | B | O | B | O |
| hertsmere | B | B | B | A | A | B | B | B | O | B | O |
| high-peak | B | B | B | B | A | B | B | B | O | B | O |
| hillingdon | B | B | B | A | A | A | B | B | O | B | O |
| hinckley-and-bosworth | B | B | B | B | A | B | B | B | O | B | O |
| horsham | B | B | B | B | A | B | B | B | O | B | O |
| hounslow | B | B | B | A | A | A | B | B | O | B | O |
| huntingdonshire | B | B | B | A | A | B | B | B | O | B | O |
| hyndburn | B | B | B | A | A | B | B | B | O | B | O |
| ipswich | B | B | B | B | A | B | B | B | O | B | O |
| isle-of-wight | B | B | B | A | A | B | B | B | O | B | O |
| isles-of-scilly | B | B | B | A | A | A | A | B | O | B | O |
| islington | B | B | B | A | A | A | B | B | O | B | O |
| kensington-and-chelsea | B | B | B | A | A | A | B | B | O | B | O |
| king-s-lynn-and-west-norfolk | B | B | B | A | A | B | B | B | O | B | O |
| kingston-upon-hull-city-of | B | B | B | A | A | A | B | B | O | B | O |
| kingston-upon-thames | B | B | B | A | A | A | B | B | O | B | O |
| kirklees | B | B | B | A | A | A | B | B | O | B | O |
| knowsley | B | B | B | A | A | A | B | B | O | B | O |
| lambeth | B | B | B | A | A | A | B | B | O | B | O |
| lancaster | B | B | B | A | A | B | B | B | O | B | O |
| leeds | B | B | B | A | A | A | B | B | O | B | O |
| leicester | B | B | B | A | A | B | B | B | O | B | O |
| lewes | B | B | B | A | A | B | B | A | O | B | O |
| lewisham | B | B | B | A | A | A | B | B | O | B | O |
| lichfield | B | B | B | A | A | B | B | B | O | B | O |
| lincoln | B | B | B | B | A | B | B | B | O | B | O |
| liverpool | B | B | B | A | A | A | B | B | O | B | O |
| luton | B | B | B | A | A | A | B | B | O | B | O |
| maidstone | B | B | B | A | A | B | B | A | O | B | O |
| maldon | B | B | B | A | A | B | B | B | O | B | O |
| malvern-hills | B | B | B | A | A | B | B | B | O | B | O |
| manchester | B | B | B | B | A | A | B | A | O | B | O |
| mansfield | B | B | B | A | A | B | B | B | O | B | O |
| medway | B | B | B | B | A | B | B | B | O | B | O |
| melton | B | B | B | A | A | B | B | B | O | B | O |
| merton | B | B | B | A | A | A | B | B | O | B | O |
| mid-devon | B | B | B | A | A | B | B | B | O | B | O |
| mid-suffolk | B | B | B | B | A | B | B | B | O | B | O |
| mid-sussex | B | B | B | A | A | B | B | B | O | B | O |
| middlesbrough | B | B | B | A | A | A | B | A | O | B | O |
| milton-keynes | B | B | B | A | A | A | B | B | O | B | O |
| mole-valley | B | B | B | A | A | B | B | B | O | B | O |
| new-forest | B | B | B | B | A | B | B | B | O | B | O |
| newark-and-sherwood | B | B | B | A | A | B | B | B | O | B | O |
| newcastle-under-lyme | B | B | B | A | A | B | B | B | O | B | O |
| newcastle-upon-tyne | B | B | B | A | A | A | B | B | O | B | O |
| newham | B | B | B | A | A | A | A | B | O | B | O |
| north-devon | B | B | B | B | A | B | B | B | O | B | O |
| north-east-derbyshire | B | B | B | A | A | B | B | A | O | B | O |
| north-east-lincolnshire | B | B | B | A | A | B | B | B | O | B | O |
| north-hertfordshire | B | B | B | A | A | B | B | B | O | B | O |
| north-kesteven | B | B | B | B | A | B | B | B | O | B | O |
| north-lincolnshire | B | B | B | B | A | B | B | B | O | B | O |
| north-norfolk | B | B | B | B | A | B | B | B | O | B | O |
| north-northamptonshire | B | B | B | B | A | A | B | B | O | B | O |
| north-somerset | B | B | B | A | A | A | B | B | O | B | O |
| north-tyneside | B | B | B | A | A | A | B | A | O | B | O |
| north-warwickshire | B | B | B | A | A | B | B | B | O | B | O |
| north-west-leicestershire | B | B | B | A | A | B | B | B | O | B | O |
| north-yorkshire | B | B | B | A | A | A | B | A | O | B | O |
| northumberland | B | B | B | A | A | A | B | B | O | B | O |
| norwich | B | B | B | A | A | B | B | B | O | B | O |
| nottingham | B | B | B | B | B | B | B | B | O | B | O |
| nuneaton-and-bedworth | B | B | B | A | A | B | B | B | O | B | O |
| oadby-and-wigston | B | B | B | A | A | B | B | B | O | B | O |
| oldham | B | B | B | A | A | A | B | B | O | B | O |
| oxford | B | B | B | A | A | B | B | B | O | B | O |
| pendle | B | B | B | A | A | B | B | B | O | B | O |
| peterborough | B | B | B | A | A | B | B | B | O | B | O |
| plymouth | B | B | B | B | A | B | B | B | O | B | O |
| portsmouth | B | B | B | A | A | B | B | B | O | B | O |
| preston | B | B | B | A | A | B | B | B | O | B | O |
| reading | B | B | B | A | A | A | B | B | O | B | O |
| redbridge | B | B | B | A | A | A | B | B | O | B | O |
| redcar-and-cleveland | B | B | B | A | A | A | B | B | O | B | O |
| redditch | B | B | B | A | A | B | B | B | O | B | O |
| reigate-and-banstead | B | B | B | A | A | B | B | B | O | B | O |
| ribble-valley | B | B | B | A | A | B | B | B | O | B | O |
| richmond-upon-thames | B | B | B | A | A | A | B | B | O | B | O |
| rochdale | B | B | B | B | A | A | B | B | O | B | O |
| rochford | B | B | B | A | A | B | B | B | O | B | O |
| rossendale | B | B | B | B | A | B | B | B | O | B | O |
| rother | B | B | B | A | A | B | B | B | O | B | O |
| rotherham | B | B | B | B | A | A | B | B | O | B | O |
| rugby | B | B | B | A | A | B | B | B | O | B | O |
| runnymede | B | B | B | A | A | B | B | B | O | B | O |
| rushcliffe | B | B | B | B | A | B | B | B | O | B | O |
| rushmoor | B | B | B | A | A | B | B | B | O | B | O |
| rutland | B | B | B | A | A | B | B | B | O | B | O |
| salford | B | B | B | A | A | A | B | B | O | B | O |
| sandwell | B | B | B | B | A | A | B | B | O | B | O |
| sefton | B | B | B | B | A | A | B | B | O | B | O |
| sevenoaks | B | B | B | A | A | B | B | B | O | B | O |
| sheffield | A | B | B | A | A | A | B | B | O | B | O |
| shepway | B | B | B | A | A | B | B | B | O | B | O |
| shropshire | B | B | B | B | A | A | B | B | O | B | O |
| slough | B | B | B | A | A | A | B | B | O | B | O |
| solihull | B | B | B | A | A | A | B | B | O | B | O |
| somerset | B | B | B | B | A | A | B | A | O | B | O |
| south-cambridgeshire | B | B | B | A | A | B | B | B | O | B | O |
| south-derbyshire | B | B | B | B | A | B | B | B | O | B | O |
| south-gloucestershire | A | B | B | A | A | A | B | B | O | B | O |
| south-hams | B | B | B | A | A | B | B | B | O | B | O |
| south-holland | B | B | B | B | A | B | B | B | O | B | O |
| south-kesteven | B | B | B | A | A | B | B | B | O | B | O |
| south-norfolk | B | B | B | A | A | B | B | B | O | B | O |
| south-oxfordshire | B | B | B | B | A | B | B | B | O | B | O |
| south-ribble | B | B | B | B | A | B | B | B | O | B | O |
| south-staffordshire | B | B | B | B | A | B | B | B | O | B | O |
| south-tyneside | B | B | B | B | A | A | A | A | O | B | O |
| southampton | B | B | B | A | A | B | B | B | O | B | O |
| southend-on-sea | B | B | B | A | A | B | B | B | O | B | O |
| southwark | B | B | B | A | A | A | B | B | O | B | O |
| spelthorne | B | B | B | A | A | B | B | B | O | B | O |
| st-albans | B | B | B | B | A | B | B | B | O | B | O |
| st-helens | B | B | B | A | A | A | B | B | O | B | O |
| stafford | B | B | B | A | A | B | B | B | O | B | O |
| staffordshire-moorlands | B | B | B | A | A | B | B | A | O | B | O |
| stevenage | B | B | B | B | A | B | B | B | O | B | O |
| stockport | B | B | B | B | A | A | B | A | O | B | O |
| stockton-on-tees | B | B | B | A | A | A | B | B | O | B | O |
| stoke-on-trent | B | B | B | B | A | B | B | B | O | B | O |
| stratford-on-avon | B | B | B | A | A | B | B | B | O | B | O |
| stroud | B | B | B | A | A | B | B | B | O | B | O |
| sunderland | B | B | B | B | A | A | B | B | O | B | O |
| surrey-heath | B | B | B | A | A | B | B | B | O | B | O |
| sutton | B | B | B | A | A | A | B | B | O | B | O |
| swale | B | B | B | A | A | B | B | A | O | B | O |
| swindon | B | B | B | A | A | A | B | B | O | B | O |
| tameside | B | B | B | A | A | A | B | B | O | B | O |
| tamworth | B | B | B | A | A | B | B | B | O | B | O |
| tandridge | B | B | B | A | A | B | B | B | O | B | O |
| teignbridge | B | B | B | B | A | B | B | B | O | B | O |
| telford-and-wrekin | B | B | B | B | A | A | B | B | O | B | O |
| tendring | B | B | B | A | A | B | B | B | O | B | O |
| test-valley | B | B | B | B | A | B | B | B | O | B | O |
| tewkesbury | B | B | B | A | A | B | B | B | O | B | O |
| thanet | B | B | B | A | A | B | B | B | O | B | O |
| three-rivers | B | B | B | A | A | B | B | B | O | B | O |
| thurrock | B | B | B | B | O | B | B | B | O | B | O |
| tonbridge-and-malling | B | B | B | A | A | B | B | B | O | B | O |
| torbay | B | B | B | A | A | B | B | B | O | B | O |
| torridge | B | B | B | A | A | B | B | B | O | B | O |
| tower-hamlets | B | B | B | A | A | A | B | B | O | B | O |
| trafford | B | B | B | B | A | A | B | A | O | B | O |
| tunbridge-wells | B | B | B | B | A | B | B | A | O | B | O |
| uttlesford | B | B | B | A | A | B | B | B | O | B | O |
| vale-of-white-horse | B | B | B | B | A | B | B | B | O | B | O |
| wakefield | B | B | B | B | A | A | B | B | O | B | O |
| walsall | B | B | B | B | A | A | B | B | O | B | O |
| waltham-forest | B | B | B | A | A | A | B | B | O | B | O |
| wandsworth | B | B | B | A | A | A | B | B | O | B | O |
| warrington | B | B | B | B | A | A | B | B | O | B | O |
| warwick | A | B | B | A | A | B | B | B | O | B | O |
| watford | B | B | B | A | A | B | B | B | O | B | O |
| waverley | B | B | B | A | A | B | B | B | O | B | O |
| wealden | B | B | B | A | A | B | B | B | O | B | O |
| welwyn-hatfield | B | B | B | A | A | B | B | B | O | B | O |
| west-berkshire | B | B | B | B | A | B | B | B | O | B | O |
| west-devon | B | B | B | A | A | B | B | B | O | B | O |
| west-lancashire | B | B | B | A | A | B | B | B | O | B | O |
| west-lindsey | B | B | B | A | A | B | B | B | O | B | O |
| west-northamptonshire | B | B | B | B | A | A | B | B | O | B | O |
| west-oxfordshire | B | B | B | A | A | B | B | B | O | B | O |
| west-suffolk | B | B | B | A | A | B | B | B | O | B | O |
| westminster | B | B | B | A | A | A | B | B | O | B | O |
| westmorland-and-furness | B | B | B | B | A | A | B | A | O | B | O |
| wigan | B | B | B | B | A | A | B | B | O | B | O |
| wiltshire | B | B | B | A | A | A | B | B | O | B | O |
| winchester | B | B | B | B | A | B | B | B | O | B | O |
| windsor-and-maidenhead | B | B | B | A | A | A | B | B | O | B | O |
| wirral | B | B | B | A | A | A | B | B | O | B | O |
| woking | B | B | B | A | B | B | B | B | O | B | O |
| wokingham | B | B | B | B | A | A | B | B | O | B | O |
| wolverhampton | B | B | B | B | A | A | B | B | O | B | O |
| worcester | B | B | B | A | A | B | B | B | O | B | O |
| worthing | B | B | B | A | A | B | B | B | O | B | O |
| wychavon | B | B | B | A | A | B | B | A | O | B | O |
| wyre | B | B | B | A | A | B | B | B | O | B | O |
| wyre-forest | B | B | B | B | A | B | B | B | O | B | O |
| york | B | B | B | B | A | A | B | B | O | B | O |
