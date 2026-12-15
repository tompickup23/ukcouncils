# UK Councils: status against plan and Codex sessions | 3 December 2026

Read from `origin/main` of ukcouncils (`b5c6a29`), ukcounciltax (`2ddcd67`), ukplaces and ukelections on 3 December 2026; UK Council Tax `docs/PLAN-CURRENT.md` (18 and 19 November); ukcouncils `docs/STATE.md` and `docs/DOSSIER-GATE.md`; Reports `Website_Audits/estate_streamlining_plan_2026-12-02.md`, its wave 2 briefs and survey (Reports PR 1006, merged 3 December); `Website_Audits/ideas.csv` and `roadmap.csv`. Nothing here authorises a merge or a deployment.

## 1. Where UK Councils stands

- **Live since the plan was last revised (18 November):** PR 72 (state note), PR 73 (North Yorkshire's printed audit row, decision H2), PR 79 (council pages link the UK Demographics pyramid and change pages; estate wave 1 job 3), PR 81 (UK Elections links matched by GSS and ward codes; fixes Surrey Heath; estate brief E).
- **Open:** PR 80 kit 0.6.1 to 0.6.5, charts part, no visible change (merged as `09f3e37` on 3 December after T1). PR 74 contact address, draft. Four Dependabot PRs (75 to 78; jsdom 31 is a major).
- **Stale documents:** `docs/STATE.md` still describes PR 70 as a draft on 18 November. The clawd plan's progress log stops at 18 November.
- **Dossier gate (due mid January 2027, six weeks):** the parts with the largest reach still to gain are the election schedule (174 of 296 built, 122 to gain), published payments (234, 62 to gain), official service links (272, 24 to gain), school holidays (287, 9 to gain). On 16 December the defaults move PSAA audit data, C7 and C9 out of the January scope with their reasons kept.
- **UK Councils lane in the plan (U1 kit token route, UK Councils palette round, U3 network band):** not started. Its gate (the dossier PRs merging) cleared on 18 November.
- **Dated:** UK Council Tax council payment links expire on 4 January 2027 (`src/lib/council-links.ts`, checked 5 October plus 91 days); every UKCT build fails after that. UK Councils' own local links were checked on 11 November and carry no expiry, but the same rerun lifts its C6 row. Composition refresh before 20 March and again after 6 May 2027.

## 2. What the estate pack and the ideas register change

1. **U3 network band folds into estate brief D (family footer).** Building a UK Councils network band while kit PR 35 builds one footer for ten sites would be built twice. U3 waits for the tier ruling and kit PR 35, then takes the kit `FamilyFooter`.
2. **U1 is smaller than planned.** Kit 0.6.4 already carries `sites.ukcouncils` tokens and a record skin (tinted paper, desk). After PR 80, U1 is the adoption of those parts with a design review, not a token route from scratch. It stays a Claude session with Tom's yes (design work).
3. **Link generation moves to the kit (briefs A and B).** No new link work goes into `scripts/build-registry.mjs` beyond fixes. When brief A is tagged, one Codex session switches UK Councils, keeping `data/registry/councils.json` byte identical (it is pinned in `data/audit/manifest.json`).
4. **Reuse UK Councils already offers but nobody takes:** composition, section 114, audit and EFS data are GSS keyed; UK Places has no `ukcouncils` key yet (ukplaces PR 57 adds it). UK Council Tax has an `llms.txt`; UK Councils has none (roadmap R327). Small, Codex, no data change.
5. **Review queue is the bottleneck, not building** (estate plan, section 1). One writer in this repository at a time; every Codex PR carries its own `STATE.md` lines; decisions go to Tom as one batch.
6. **One copy of each dataset (brief H)** settles whether the mid-2025 population editions on UK Councils (1 October) and UK Demographics (29 July) are one ONS product or two. No UK Councils change until that note lands.
7. **Ideas that fit work already proposed:** I013 (a generated sentence scoped to what is held) is the form for the one line profile summary proposed on 18 November (control and next scheduled election). I031 and I033 (chart footer; sentence, list and table under every chart) are kit jobs, not UK Councils jobs. I451 (decision day card) needs a dated meeting feed and stays out. I047 (seat ladder) stays held.
8. **Already done from the 18 November proposals:** the weekly composition hash line (PR 71). The coverage page and the summary line still need Tom's yes.

## 3. Decisions for Tom, one list

**Decided 3 December 2026: all six as recommended (Tom, "All as recommended").** T1 done the same day: PR 80 merged as `09f3e37`.

| Ref | Decision | Recommendation | Default on silence |
|---|---|---|---|
| T1 | Merge PR 80 (kit 0.6.5, no visible change) | Yes, before U1 | Stays open |
| T2 | Let a Codex session verify next election years in ukelections for the English billing councils without a verified record, from legislation.gov.uk orders and council pages quoted verbatim, then repin in UK Councils | Yes: the largest gate gain (up to 122 profiles) and the part that dates fastest around 6 May 2027 | Session C2 does not start |
| T3 | 15 December dossier defaults | Let them apply | They apply on 16 December |
| T4 | The one line profile summary (I013 form) and the public coverage page | Yes, after C2 lands | Neither is built |
| T5 | U3 network band replaced by the kit family footer (brief D) | Yes | U3 stays in the plan, unbuilt |
| T6 | Adopt the kit's UK Councils skin (U1) with a design review | Yes, as a Claude session after T1 | Not started |

Food hygiene links stay held under D7 of 19 November; the tier ruling and the constituency page of record are estate decisions and are not repeated here.

## 4. Codex sessions, in order

One UK Councils writer at a time. Claude reviews every Codex PR (rule 8 of the plan for data PRs). Tom merges.

| # | Session | Repositories | Gate | Target |
|---|---|---|---|---|
| C1 | Council links rerun from a fresh GOV.UK Local Links Manager export, refreshed into both sites through the existing importers; UK Councils PR also replaces `docs/STATE.md` and commits this file | ukplaces, ukcounciltax, ukcouncils | None | UKCT PR merged by 18 December (its own warning starts 15 days before expiry) |
| C2 | Election schedule: verify next election years in ukelections, then repin `data/elections/next-elections.json` in UK Councils; report the C2 gate counts before and after | ukelections, ukcouncils | T2 decided; the UK Councils step waits for C1's UK Councils PR to merge | Merged by 10 January |
| C3 | Upkeep: `llms.txt` on the UKCT pattern, local Dependabot checks with a comment on each PR, the dossier gate re-measured after 16 December with the fallback states | ukcouncils | After C1 merges; gate count on or after 16 December | Before Christmas |
| C4 | One line profile summary (control and next scheduled election, only where both are built) and the coverage page from the gate report | ukcouncils | T4 and C2 merged | Mid January |
| C5 | Switch to the kit link generator (estate brief B) | ukcouncils | Brief A tagged by Tom | When gated |
| C6 | Composition snapshot refresh one, both control checks rerun | ukcouncils | Prompt written in February | Before 20 March |

Claude sessions, not Codex: review of each Codex PR; U1 skin adoption (T6); the whole-site audit due on or after 15 December (roadmap R334); composition refresh two after 6 May 2027.
