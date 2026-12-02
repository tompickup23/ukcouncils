# State | UK Councils | 2 December 2026

- **Live:** main `33ebc70` (PR 73, North Yorkshire's audit row). Deploys are Tom's yes.
- **This change (sister links, wave 1 job 3 of the estate streamlining plan, Reports PR 1006):** every council page's "More on" list adds the UK Demographics population pyramid and population change pages after the UK Demographics place page: 296 of 296 council pages, 592 new links. The UK Elections (144 pages), UK Demographics (296) and AI DOGE (234) links are unchanged in number.
- **How links are checked now:** `npm run data:registry:snapshots` saves the sitemaps of UK Elections, UK Demographics and AI DOGE under `data/links/sitemaps/` (each file's URL, access time and sha256) and writes `data/registry/sister-pages.json`. A sister link renders only when it is in that file. Snapshots taken 2 December 2026.
- **Why a second file:** `data/registry/councils.json` is pinned by sha256 in `data/audit/manifest.json` (line 45), so it stays byte for byte unchanged.
- **UK Food Hygiene stays unlinked:** the registry holds 361 links but the hold is recorded in `README.md` line 73, `docs/IMPROVEMENT-PLAN-2026-09-27.md` line 168, `docs/B1-QUICK-WINS-BRIEF.md` lines 16 and 61, and enforced by `src/lib/registry.ts` (the skip in `sisterLinks`), `tests/registry.test.ts` and `scripts/check-dist.mjs` line 83. Lifting it is Tom's decision.
- **Asylum Stats and UK Public Contracts:** linked nowhere; tests fail on either host in the built pages.
- **Estate kit:** 0.6.1 vendored; the move to 0.6.5 is its own pull request.
- **Local build trap:** `astro build` fails with "Tsconfig not found astro/tsconfigs/strict" when the checkout sits under a hidden folder such as `.claude/worktrees/`. Build from a copy outside it; CI is unaffected.
- **Waiting on Tom:** review and merge of this change; whether UK Food Hygiene links render; the open questions of 20 November (North Yorkshire minutes as a second source line; PSAA permission on hold).
- **Still held:** registry reorganisation and other composition inputs; PSAA per body audit data; X1 funding bars, sparklines and history strips.
- **Binding dates:** dossier on all 296 profiles by mid January 2027; the May to June 2027 reversal also requires Search Console evidence.
- **Measure:** in the UK Demographics Search Console property: Links, External links, Top linked pages, rows containing `/population-pyramid/` or `/population-change/` with ukcouncils.co.uk as a linking site; and Performance, Search results, Page filter "URLs containing" `/population-pyramid/`, then `/population-change/`, 28 days after deploy against the 28 days before. Outbound clicks from this site do not appear in its own Search Console.
- **Plan:** UK Council Tax `docs/PLAN-CURRENT.md` and `docs/DECISIONS-2026-11-16.md`. Review rules: `docs/REVIEW.md`.
