# Estate Kit, vendored

Written by the kit's own `scripts/vendor.mjs` at the tag and commit in `VERSION`. This site takes the `charts` and `tokens` parts for site `ukcouncils`:

- `dist/`, `src/components/`, `fonts/`, `icons/`, `schema/` and `scripts/check-figures.mjs` (the `charts` part): the built library, the Astro components, the fonts and their licences, the figure schema and the figure check.
- `generated/sites/ukcouncils.css` and `generated/skins/ukcouncils.css` (the `tokens` part, from U1 in December 2026): this site's token block and its record skin (tinted paper and desk band), spliced into `src/styles/global.css` by `scripts/apply-brand.py`.
- `tokens/tokens.json`: the token source, so `scripts/apply-brand.py` can hold `scripts/brand-colours.json` equal to `sites.ukcouncils`.

Do not edit anything here. `npm run build` runs `verify-vendor.mjs` first, and it fails on any file that differs from its recorded hash, or any file added or removed. `tests/vendor.test.ts` checks the same in `npm test`.

To move to a new tag, from a separate worktree of estate-kit checked out at that tag, with its dependencies installed:

    node scripts/vendor.mjs <this repository>/src/vendor/estate-kit --parts charts,tokens --site ukcouncils

then `python3 scripts/apply-brand.py` here. This README is kept by the command.
