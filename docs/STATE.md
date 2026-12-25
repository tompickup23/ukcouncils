# State | UK Councils | 25 December 2026

- **Live:** main `7fbe621` (PR 82, deployed 15 December 2026), Estate Kit 0.6.5. The scheduled refresh of 21 December ran on that commit, passed the gate and changed nothing.
- **Merged on 15 December:** 85 (data refresh), 75 to 78 (Dependabot), 86 (kit skin, U1), 83 (official service links, C1), 87 (election schedules repinned, C2), 88 (registry refresh), 82 (session prompts). Nothing has merged since.
- **This PR (C3, roadmap R882):** the gate measured again after the 16 December defaults, `/llms.txt`, this note and the plan pointer in `CLAUDE.md`. No page changes.
- **Open besides this:** draft PR 74 (contact address), which waits on a test message received at the mailbox and needs this note's conflict resolved.
- **Dossier gate:** passes on all 296 profiles, 0 failures. Built, absent, out of scope: D1 285/11/0, D3 296/0/0, C1 296/0/0, C2 80/216/0, C3 3/291/2, C4 184/112/0, C5 287/9/0, C6 269/27/0, C7 0/0/296, C8 296/0/0, C9 0/0/296.
- **Parts behind those counts:** election schedule 199/97/0, seats 294/2/0, control 129/167/0, audit 80/0/216, published payments 234/62/0, service links 269/27/0. The definition, reasons and every profile are in `docs/DOSSIER-GATE.md`.
- **Next: C4**, the public coverage page and the one line profile summary (prompt in `docs/CODEX-PROMPTS-2026-12-03.md`), after this PR merges. Target 15 January 2027; the dossier is due by mid January.
- **Waits on Tom:** the merge of this PR; yes or no to each proposed absence wording in its description; PR 74; the canonical decision by 31 January (R886); what the sites say about the Surrey districts from 1 April 2027 (R884); the kit skin values marked proposed.
- **Later:** a levels day runbook (R887), the kit move from 0.6.5 (R779), and composition refresh one, on or after 1 March and before 20 March 2027.
- **Still held:** the registry reorganisation field and other composition inputs; PSAA per body audit data; X1 funding bars, sparklines and history strips; UK Food Hygiene links (enforced in `src/lib/registry.ts` and `scripts/check-dist.mjs`). Asylum Stats and UK Public Contracts are linked nowhere, and tests fail on either host.
- **Sister links:** `npm run data:registry:snapshots` saves the sitemaps under `data/links/sitemaps/` and writes `data/registry/sister-pages.json`; a link renders only when it is in that file. Snapshots taken 2 December 2026. UK Elections links are also checked by GSS code (`scripts/lib/uke-identity.mjs`).
- **Never edit** `data/registry/councils.json`: it is pinned by SHA-256 in `data/audit/manifest.json`.
- **Local build trap:** `astro build` fails under a hidden folder such as `.claude/worktrees/`. Use `/Users/tompickup/wt/`, with Node 22 first on PATH.
- **Number diff trap:** the hosted check compares the PR head, not a merge, with the current main. A branch cut before a data merge fails on that merge's differences, as PR 82 did. Bring main into the branch before opening.
- **Plan:** `docs/PLAN-CURRENT.md` in UK Council Tax. Review rules: `docs/REVIEW.md`.
