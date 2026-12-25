# ukcouncils: agent context

The public site for ukcouncils.co.uk. Astro 6, TypeScript, all pre-rendered,
Node 22.12 or later. One page per UK local authority answering, with the source
under every figure: council tax by band and its change, school term dates, the
last election and seats by party, what the council buys.

Read these before substantial work:

1. `/Users/tompickup/clawd/docs/plans/ukcouncils-plan-2026-09-27.md`, the plan
   and the source of truth for scope and phases. Update it at the end of every
   session with what shipped and what changed and why.
2. `/Users/tompickup/clawd/docs/lessons/sister-sites.md`, the Astro, CSP, OG,
   sitemap and house style traps. They all apply here.
3. `/Users/tompickup/aidoge-site/CLAUDE.md`, whose data rules travel with any
   AI DOGE data this site reads.

## The rules that are not negotiable

**Never estimate.** A figure not in a source table does not appear. A missing
band, a missing year, or a zero in a return is an absent figure, and the
section it belongs to is absent: not blank, not zero, not a placeholder. Never
derive one council tax band from another (Scottish band ratios differ from
England's), never apportion a county figure to a district, never carry a value
forward from a previous year.

**Rank only where every body has the same complete official year.** The MHCLG
council tax tables qualify: sort within class, label the class, say nothing
about motive. AI DOGE payments do not qualify, ever.

**Never name an individual.** No councillor, officer, supplier who is a person
or member of the public, on any surface: body text, captions, alt text, OG
cards, JSON-LD, RSS. Supplier strings and any free text go through
`src/lib/redaction.ts` (ported from aidoge-site `src/lib/spending/redaction.ts`)
before they reach a page. Seats by party answers "who are the councillors"
without a name.

**A rule and a date, never a motive.** No "hiding", "failing", "waste". The
test suite greps for them.

**Every figure has its source line directly under it**, with the publisher,
table and date. A caveat sits under the figure it qualifies (the parish precept
line under every Band D figure is not optional).

## House style

- No em dashes, no en dashes, not entity encoded, not in comments, JSON,
  generated strings or `public/`. No `" - "` pseudo dash in prose. Tested.
- Titles use a pipe: `Council tax in Burnley 2026/27 | UK Councils`. Every
  title carries the place, and the year where the data is a year.
- `n/a` is the null cell.
- British English, declarative, no hedging, no party framing on any surface.

## Things that will bite

- **Data reads resolve from `process.cwd()`**, never `import.meta.url`. Vite
  relocates modules under `astro build` and a module relative read fails
  silently.
- **`npm test` does not type check; `npm run check` does.** Run both before
  every commit and grep the `- N errors` line, never `tail` the output.
- **Adding a hub under `src/pages` means adding it to `STATIC_PATHS`** in
  `src/lib/site.ts` in the same change. `tests/site.test.ts` fails otherwise.
- **The CSP allows no inline script.** `script-src 'self' 'wasm-unsafe-eval'`.
  The pre-paint theme script is `public/theme-init.js`, loaded with
  `is:inline src=`, which Astro leaves as an external file. Astro still
  inlines small component scripts; `scripts/inject_csp_hashes.mjs` runs after
  `astro build` and writes their hashes into `dist/_headers`. Never add a hash
  by hand, never add `'unsafe-inline'` to `script-src`.
- **Only `npm run test:csp` applies the headers**, by serving `dist/` through
  `wrangler pages dev`. Run it after any change to a component `<script>`, a
  font import, an island or `public/_headers`.
- **Every client side `fetch` needs a `connect-src` entry, and every entry
  needs a fetch.** The test fails both ways. The postcode door will add
  `https://api.postcodes.io`; the analytics beacon adds
  `https://cloudflareinsights.com` and `https://static.cloudflareinsights.com`.
- **Sister site URLs come from that site's live sitemap**, never a slug
  pattern. UK Elections council pages are `/seats/<slug>/`, not `/councils/`.
- **`SITE_URL` in `src/lib/site.ts` is the only place the host is written in
  `src/`.** Tested. `astro.config.mjs` and `scripts/check-dist.mjs` hold copies
  because they load before `src/`; the test asserts the config copy matches.
- **`BUILD_OG=1` gates the Satori pass**, through an `env:` block in a
  workflow, never inline (the PreToolUse hook rejects the inline form). Satori
  needs static weight TTFs in `data/fonts`. Wipe `.astro/` and
  `node_modules/.vite/` after editing the OG endpoint.
- **No page scrolls horizontally at 375px.** `e2e/layout.spec.ts`, two pixels
  of tolerance, runs on every static path.
- **Components are copied into this repo, never imported across repos.**

## Before archiving a session

Commit and push any code to a branch before an archive step, as a draft pull
request if it is not for review. A handoff note that exists only in a worktree
is lost when the worktree is removed: put it in the pull request. On 13 November
2026 a UK Council Tax session's uncommitted work survived an archive only as a
Codex snapshot under `refs/codex/snapshots`; look there, and in Codex's archived
session logs, before concluding that a session's work was never done. The
current plan for both sites is `docs/PLAN-CURRENT.md` in
tompickup23/ukcounciltax, one page that is replaced, not appended to.

## Session state

Read `docs/STATE.md` first: open pull requests, what is live, what is next and
the decisions waiting, in 20 lines. Each session replaces it inside its own
pull request.

## Held data

**Composition exception, 16 November 2026:** Tom selected the pinned Open Council
Data website snapshot under CC BY-SA 4.0, applied to the composition table only.
Party totals may render after exact GSS joins and reconciliation to the printed
Total. Printed zero seat counts are observations, not missing values.
Control may render only from the compiler's own field after the strict
majority check and no disagreement with an eligible quoted council statement.
Tom confirmed that unsupported control labels stay held, including minority,
mayoral and mixed labels. Never infer no overall control from those labels or
from counts. City of London and Isles of Scilly stay absent with reasons.
All other composition inputs, personal names, political group breakdowns,
coalition and administration fields, leader details, majority sizes and
last election dates stay held. No live or unpinned composition feeds enter a build.
`composition-manifest.json`, the loader and the distribution checks enforce this
exception. The registry hold below is unchanged.

**The registry `reorganisation` field is held, from 5 November 2026.** No page
renders it: not the council page section, its contents entry, JSON-LD, OG text
or the search index. The field came from the UK Places spine and described the
fourteen Lancashire councils as part of a "government-decided four-unitary
model", citing news.lancashire.gov.uk, 16 July 2026. As reported to this repo,
the government withdrew that decision on 29 October 2026 (Hansard, 29 October
2026, HCWS432; MHCLG, "Local government reorganisation: review update letters
to council leaders", 29 October 2026). The fix belongs in UK Places; do not
edit `data/registry/councils.json` by hand. Render the field again only after
the registry is rebuilt from a corrected source, and any new statement about
reorganisation needs the owner's decision and two sources. `npm run test:dist`
and `tests/reorganisation-held.test.ts` fail if the text reaches `dist/`.

## Design

The estate brand system (`clawd/briefings/uk-network-brand/BRAND-SYSTEM-2026-08-23.md`)
governs: Source Serif 4 at 600 for display, Source Sans 3 at 400 and 600 for
UI, via fontsource, one neutral ramp, one dark ground for OG cards. This
supersedes the plan's section 5 mention of Sora and Manrope, which UK
Demographics has since moved off.

From U1 (December 2026, decision T6 of 3 December) the tokens come from the
vendored Estate Kit, as on UK Council Tax. `src/vendor/estate-kit` holds the
`charts` and `tokens` parts for site `ukcouncils`; `python3 scripts/apply-brand.py`
splices `generated/sites/ukcouncils.css` between the `estate-tokens` sentinels
and `generated/skins/ukcouncils.css` (the record skin: tinted paper, display
scale, desk band, map ramp) between the `estate-skin` sentinels directly below
it, and refuses if a custom property name would be lost. `--check` reports
without writing. Do not hand edit inside either pair of sentinels. The six
`@fontsource` imports sit above the token block; the 28 legacy alias names sit
in their own `:root` rule below the skin block. The clawd estate template route
is retired for this site.

The kit marks some skin values as proposed, waiting on the owner: `paper.light`,
`overrides.light.series-neutral-soft`, `desk.light`, `desk.dark` and
`ramp.sequential` (the skin file's header lists them). The footer is the desk
band (`data-ground="desk"`).

Accent: deep blue, explicitly replacing pink/plum at Tom's request on 27 September 2026.
The accent values live in the kit's `tokens/tokens.json` under `sites.ukcouncils`;
`scripts/brand-colours.json` must match them or the splice refuses. Keep
`src/styles/palette.ts` (the share card) and the favicon in sync.

| token | value | measured |
|---|---|---|
| deep | `#245b87` | 7.19 on white, 6.64 on subtle, 6.53 on wash |
| bright | `#8cc4ed` | 9.98 on the dark ground |
| wash | `#eef5fb` | `--text-faint` 5.07 on it |
| dark wash | `#122838` | bright 8.10 on it |

No hex literal outside `global.css` in `src/`. Tested. Light and dark follow
the system; the manual choice is stored under `ukcouncils-theme`.

## Infrastructure

- GitHub `tompickup23/ukcouncils`, public.
- Cloudflare account `35e8f9e8edb5487b97309d107331f7f5`, Pages project
  `ukcouncils`, production branch `main`, direct upload from `deploy.yml`.
- `deploy.yml` on push to `main`: the same gates as `ci.yml` in the same
  order (plus `BUILD_OG`), then publish only on `refs/heads/main` and only
  when the repository secret `CLOUDFARE_API_TOKEN` exists (spelt with no L
  after the F, deliberately; the workflow passes it to wrangler as
  `CLOUDFLARE_API_TOKEN`). The account ID above is not a secret and stays
  written in the workflow. With the secret absent or another ref, the job
  summary says which, publish and IndexNow are skipped and the run ends green;
  never add a fallback route. After a publish that succeeded,
  `scripts/indexnow.mjs --changed` submits the URLs whose `<main>` changed
  since the last submitted build. Change a gate in both workflows at once.
  `docs/DEPLOY.md` has the token, the by hand route and the IndexNow detail.
- `ci.yml` on pull requests: job `validate` (check and unit tests) is the one
  branch protection gates on; job `build` builds, runs the dist check, the
  375px and desktop layout run and the CSP run.
- `www` to apex: Cloudflare Pages `_redirects` cannot redirect between hosts,
  so the 301 is a redirect rule on the zone, not a line in `public/_redirects`.
- One.com and Google Admin steps are Tom's to approve one save at a time.
  Never type a password or handle a 2FA prompt.

## Search, maps and exports

- `npm run build` generates the Pagefind index after Astro. The header loads it
  only when a search is entered. Exclude noindex pages from the index.
- Maps are build-time SVG using the committed May 2026 ONS snapshot. Refresh
  explicitly with `node scripts/fetch-boundaries.mjs`. Exact GSS joins only;
  `tests/phase-two.test.ts` guards coverage, checksum and spherical winding.
- CSV exports use integer-pence view data and the selected band/year/visible
  rows. Source, licence, original file hashes and caveats travel with each row.
- Council OG cards are band-neutral because fragments cannot change metadata.
  Shared links restore the band; comparison links restore both councils and year.
