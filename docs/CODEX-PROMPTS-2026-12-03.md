# UK Councils: Codex prompts after C1 and C2 | 3 December 2026

Plan and decisions: `docs/CODEX-SESSIONS-2026-12-03.md` (committed by session C1; until it merges, read it at `/Users/tompickup/ukcouncils/docs/` or on the C1 branch `data/local-links-2026-12`). Tom decided T1 to T6 as recommended on 3 December 2026. C1 (council links rerun) and C2 (election schedule) were started that day.

Each prompt below is pasted into Codex after the standing preamble. Paste the preamble first, then one prompt. Check the gate line before starting a prompt; if its gate is not met, do not start it.

## Order

| Prompt | Gate | Target |
|---|---|---|
| R. Repin after merges | The UK Places PR from C1 and the UK Elections PR from C2 merged | Same day as those merges |
| C3. Upkeep and gate re-measure | C1's UK Councils PR merged; the gate count runs on or after 16 December 2026 | Before Christmas |
| C4. Profile summary line and coverage page | C2's UK Councils PR merged (after R) | Mid January 2027 |
| C5. Kit link generator switch | Estate brief A merged and tagged by Tom | When gated |
| C6. Composition snapshot refresh one | On or after 1 March 2027, and before 20 March 2027 | Before the freeze |

Only one of these runs in UK Councils at a time. C3 and C4 both edit `docs/STATE.md` and `docs/DOSSIER-GATE.md`.

## Standing preamble

```text
Standing rules for UK Councils Codex tasks (3 December 2026 plan, /Users/tompickup/ukcouncils/docs/CODEX-SESSIONS-2026-12-03.md).

Session rules: follow section 8 of ~/.codex/AGENTS.md in full. Work by absolute path (cd into the named worktree at the start of every command, or git -C). Resume if a named worktree or branch exists. Never stop to ask: take the stated default and record it in a PR comment headed "Questions and defaults taken". Commit named paths only, push after each step, open the draft PR straight after the first commit, add a "Progress" comment after each step, finish with a "Handoff" comment (head commit, each check and its result, what waits for Tom). Never merge, tag or deploy. Never bypass the pre-commit hook. Never print a secret. Never git add -A or git add .

Read first: ~/.claude/CLAUDE.md, /Users/tompickup/ukcouncils/CLAUDE.md, docs/STATE.md and docs/DOSSIER-GATE.md on origin/main. Put ~/.nvm/versions/node/v22.23.4/bin first on PATH. Cut every branch from origin/main after git fetch; the main checkout may sit on a stray branch and holds untracked files, so never work in it. Check open PRs first (gh pr list, gh pr view --json files) and do not edit a file another open PR edits; if you must, stack on that branch and say so.

House rules: British English. No em dashes, en dashes or spaced hyphens used as dashes anywhere, including JSON, comments, generated strings and PR text. Never estimate, derive, apportion or carry forward a figure; an absent figure means the section is absent with its stated reason. Never name an individual on any surface. A rule and a date, never a motive. Every figure has its source line directly under it. data/registry/councils.json stays byte for byte unchanged (pinned in data/audit/manifest.json); the registry reorganisation field stays held. A new hub under src/pages is added to STATIC_PATHS in src/lib/site.ts in the same change.

Build lock: run every heavy command (npm run build, npm run test:dist, npm run check, npm test, npm run diff:numbers) through lockf -k /tmp/estate-build.lock so only one runs on this Mac (8 GB) at a time; another session may hold it; wait, never delete the lock file. If astro build fails under .claude/worktrees/, build from a copy outside it and say so. Leave the Playwright browser suites to the hosted checks.

Before opening: npm run check (grep the "- N errors" line, never tail), npm test, npm run build, npm run test:dist. Write the PR body to a file and run npm run check:pr-body -- body.md; list "Pages allowed to differ" as the hosted parser expects. Edit the description at most once after opening; use comments for progress. Add at most three lines to docs/STATE.md for your change, or replace it if the task says so.
```

## R. Repin after merges

```text
Task R: repin the copied sister data to the merge commits.

Gate: the UK Places PR from session C1 (branch data/local-links-rerun-2026-12) and the UK Elections PR from session C2 (branch data/next-elections-verify-2026-12) are merged into their origin/main. If only one is merged, repin only its consumers and say which is left. If neither is, stop and say so.

Why: C1 and C2 pinned the head commits of unmerged branches. A pin must name a commit on the publisher's main.

1. UK Council Tax, if its C1 PR (branch data/council-links-2026-12) is still open: push one commit to that same branch that reruns scripts/import-council-links.mjs against the UK Places merge commit. If it has merged already, do the same on a new branch data/council-links-repin-2026-12 from origin/main in worktree ~/wt/uct-council-links-repin. Use UK Council Tax's own pre-PR checks (npm run check:pr-body included).
2. UK Councils local links, same rule: the C1 branch data/local-links-2026-12 if open, else a new branch data/local-links-repin-2026-12 in worktree ~/wt/ukc-repin-2026-12. Rerun scripts/import-local-links.mjs against the UK Places merge commit.
3. UK Councils elections, same rule: the C2 branch data/next-elections-2026-12 if open, else the repin branch from step 2. Rerun scripts/import-next-elections.mjs against the UK Elections merge commit.
4. The only expected differences are the commit and, where the merge commit's file differs from the branch head, the sha256. If any record or link changes, list each one and its cause in the PR; no page text should change unless the publisher's file changed in its merge.

Done when: every consumer pins a commit on its publisher's main, with checks passing and a Handoff comment.
```

## C3. Upkeep and gate re-measure

```text
Task C3: llms.txt, Dependabot checks and the dossier gate re-measured after the 16 December fallback.

Gate: C1's UK Councils PR (branch data/local-links-2026-12) is merged. Step 3 runs on or after 16 December 2026 (Europe/London); if today is earlier, do steps 1 and 2, then stop and say step 3 waits.

Worktree ~/wt/ukc-upkeep-2026-12, branch chore/upkeep-2026-12 from origin/main.

1. llms.txt. Port the pattern in ukcounciltax src/pages/llms.txt.ts (read it at origin/main of ~/ukcounciltax, do not import across repos). UK Councils gets src/pages/llms.txt.ts listing what the site is, its page families with their URLs from STATIC_PATHS and the council index (/council-index.json), the sources catalogue and licence lines, and the rules it follows (no estimates, every figure sourced). No figures in the file. The host comes from SITE_URL only. Add it to STATIC_PATHS if the site's tests require it, and a test that the file builds, carries no dash characters and names no person. Check whether any connect-src or _headers change is needed (there should be none).
2. Dependabot (PRs 75 to 78, or whatever is open from dependabot on that day). Do not push to their branches. For each: check it out in a separate throwaway worktree, run npm ci, npm run check, npm test and npm run build under the lock, and post one comment on that PR with the results and, for a major version (jsdom 31 is one), the release notes' breaking changes that touch this repository. Recommend merge or hold on each line. Remove the throwaway worktrees after.
3. Dossier gate. From a clean build on your branch, re-measure every row of both tables in docs/DOSSIER-GATE.md, including the out-of-scope column that the 16 December defaults fill (PSAA audit data, C7, C9). Update the measured date and counts. Every number is read from the build report, never typed from memory. Replace docs/STATE.md (20 lines at most, same style): main's head, what merged since the last state note, open PRs, the gate counts, decisions waiting, next session.

Done when: one draft PR with passing hosted checks, the Dependabot comments posted, and a Handoff comment.
```

## C4. Profile summary line and coverage page

```text
Task C4: one line summary at the top of each council profile, and a public coverage page. Tom approved both on 3 December 2026 (decision T4).

Gate: C2's UK Councils PR (branch data/next-elections-2026-12) and task R's elections repin are merged. C3 is not open in a way that edits the same files; if it is, stack on its branch and say so.

Worktree ~/wt/ukc-summary-coverage, branch feat/profile-summary-coverage from origin/main. One PR; if the diff passes about 600 lines, split it into two PRs (summary first) and say so.

Part 1, the summary line (idea I013 in Reports Website_Audits/ideas.csv: a generated sentence scoped to what is held).
1. On /councils/<slug>/, directly under the H1, one sentence built only from two parts already built on that profile: control (from src/lib/composition.ts, only where a control line is admitted today) and the next scheduled election year (from src/lib/elections.ts, only where the record is verified). Render the sentence only where both parts are built; where either is absent, render nothing (no placeholder, no partial sentence).
2. Wording is fixed and neutral, for example "Under [party] control, per the composition snapshot retrieved 16 November 2026; next scheduled elections in 2027." Write the exact template into the PR body for Tom. No adjective, no inference, no seat counts, no person. Each part keeps its existing source line, and the sentence links to the sections that carry them.
3. Tests: the sentence appears exactly where both parts are built and nowhere else (count it and print the count), carries no forbidden word from the existing motive word tests, and matches the template.
4. The control label already carries a retrieval date; do not add any date the source does not give.

Part 2, the coverage page.
1. A new page /coverage/ (add it to STATIC_PATHS): one table of the 296 English billing profiles with a column per dossier item (D1, D3, C1 to C9) giving its state (built, absent, out of scope), and a short reason for each absent or out-of-scope cell, all read from scripts/lib/dossier-state.mjs through its existing loader at build time. No new reason text: reuse the reasons the profiles already print.
2. A totals row per item that equals the DOSSIER-GATE.md table; a test asserts that equality.
3. The table sorts by council name only, never by count or state. Use n/a for any null cell. It must not scroll the page horizontally at 375px: use the site's existing table wrapper pattern so the table scrolls inside its own container, and make sure e2e/layout.spec.ts picks up the new path.
4. Title "What UK Councils holds for each council | UK Councils"; one sentence saying what the states mean, taken from DOSSIER-GATE.md. Link it from the footer or the about page, wherever the site lists method pages. Include it in the Pagefind index and the sitemap.
5. Run npm run diff:numbers and list every page allowed to differ.

Done when: one draft PR (or two, if split) with passing hosted checks, captures of /coverage/ and three profiles (one with the summary, one without, Burnley) at 375 and 1440 px in light and dark saved under ~/Documents/design_checks/, and a Handoff comment asking Claude for review before Tom.
```

## C5. Kit link generator switch (estate brief B)

```text
Task C5: switch UK Councils to the estate kit link generator.

Gate: estate brief A is merged in ~/estate-kit and tagged by Tom (check git -C ~/estate-kit tag --list and the kit CHANGELOG). If not, stop and say so.

Read the brief in full: git -C ~/Documents/Reports show origin/main:Website_Audits/estate_streamlining_wave2_briefs_2026-12-02.md, brief B, and the plan beside it.

Worktree ~/wt/ukc-kit-links, branch chore/kit-link-generator from origin/main.
1. Before changing anything, build main and save the full list of rendered sister links (source page, target address, label) to a file outside the repository.
2. Replace the repository's own generator (scripts/build-registry.mjs --snapshots, data/registry/sister-pages.json, data/links/sitemaps/) with the kit command at the tagged version, through the kit's documented vendoring route (src/vendor/estate-kit/README.md); the vendor guard must pass and nothing in the vendored copy is edited by hand.
3. data/registry/councils.json stays byte for byte unchanged. The GSS and ward code rules added in PR 81 (scripts/lib/uke-identity.mjs) must survive: if the kit lacks them, stop and report the gap in the PR instead of dropping them.
4. Rebuild and compare the link lists: identical, or every difference explained one by one. Delete superseded scripts and data in the same PR; keep the site's own rendered link check. Run npm run diff:numbers: no figure changes.

Done when: one draft PR showing the before and after link lists are equal or listing each difference, with passing hosted checks and a Handoff comment.
```

## C6. Composition snapshot refresh one

```text
Task C6: the first composition snapshot refresh, before the 20 March 2027 freeze.

Gate: today is on or after 1 March 2027 and before 20 March 2027. Otherwise stop and say so.

Read docs/COMPOSITION-SNAPSHOT-2026-11-16.md in full (the refresh route is its last section), the "Held data" section of CLAUDE.md, data/elections/composition-manifest.json and the loader in src/lib/composition.ts.

Worktree ~/wt/ukc-composition-2027-03, branch data/composition-refresh-2027-03 from origin/main.
1. Follow the documented route exactly: Node 22.23.4, UKELECTIONS_ROOT set to a read only checkout at origin/main of ~/ukelections, then node scripts/snapshot-composition.mjs --write. The existing snapshot must not be overwritten; the command refuses that by design.
2. Retrieve the linked identity pages again, keep the printed control field and the website licence, and repeat both control checks. A changed source column or join count stops the run; record it and open the PR with the source commit only.
3. Commit the source before any page change. Then write docs/COMPOSITION-SNAPSHOT-<date>.md on the pattern of the November note: retrieval date, original response sha256, row and reconciliation counts, exact GSS joins, control lines admitted and held and why, and a table of every council whose party totals or control changed, with the publisher's figures before and after. A difference triggers review, never a reconstructed total.
4. Update the loader's pinned date and the manifest paths only after that table is written. Printed zero seat counts stay observations. Unsupported control labels stay held; never infer no overall control. City of London and Isles of Scilly stay absent with their reasons. No names, group breakdowns, leaders or majority sizes enter any file.
5. Full checks, plus npm run diff:numbers listing every page allowed to differ, and the dossier gate C2 counts before and after.

Done when: one draft PR with passing hosted checks and a Handoff comment asking Claude to review the data (rule 8 of UK Council Tax docs/PLAN-CURRENT.md section 7: recompute joins without the PR's loader, compare every pinned row with the publisher's page) before Tom.
```
