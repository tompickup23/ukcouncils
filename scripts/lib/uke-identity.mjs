/**
 * Which authority a UK Elections council page belongs to, by GSS code.
 *
 * UK Elections' slug to LAD24 map (data/identity/council-slug-to-lad24.json)
 * was made by matching area names, and records how: "exact", "fuzzy" or
 * "unmatched". A fuzzy row once tied the Surrey County Council page
 * (/seats/surrey/) to Surrey Heath, E07000214. A name is not a code, so this
 * module adds the codes UK Elections itself publishes for each page: the ONS
 * ward code of every ward it lists, each placed in its local authority by the
 * ONS Wards (May 2026) boundaries (LAD26CD) that UK Elections commits.
 *
 * A UK Elections page links from a council only when all of these hold:
 *   1. UK Elections' own record for the slug names the council's GSS code, or
 *      the one predecessor code ONS records for it (Barnsley and Sheffield,
 *      below, and no other).
 *   2. Every ward code on the page that ONS places lies in that council.
 *   3. A record UK Elections marks as a name match other than "exact" is
 *      confirmed by at least one such ward code. A fuzzy match alone is not
 *      enough.
 *
 * Pure functions only: importing this file reads and fetches nothing.
 */

/**
 * Barnsley and Sheffield were given new codes on 1 April 2025 by The Barnsley
 * and Sheffield (Boundary Change) Order 2024 (SI 1328/2024): ONS, Code History
 * Database (June 2026), Changes table, as UK Places records it in
 * src/data/registry/gss-predecessors.json at commit
 * b1a32625943981c9f5a1c97e1c8f89d2dadc1985 (sha256
 * 4826532fd29bd7fe9cb6b71a218f6c79f6e7936e875ccb4427057b6f51991a87), the same
 * pinned file scripts/import-next-elections.mjs reads. The council is the same
 * body either side of the change, so a UK Elections page recorded under the
 * old code is still that council's page. Only these two pairs are accepted;
 * no other predecessor is.
 */
export const CODE_PREDECESSORS = Object.freeze({
  E08000038: "E08000016",
  E08000039: "E08000019",
});

/** The codes a UK Elections record may carry and still be this council. */
export function acceptedCodes(gss) {
  return CODE_PREDECESSORS[gss] ? [gss, CODE_PREDECESSORS[gss]] : [gss];
}

/**
 * Builds one evidence record per UK Elections council slug.
 *
 * @param {{map: Record<string, {lad24cd: string | null, lad_name?: string | null, match_type: string}>}} identity
 *   council-slug-to-lad24.json
 * @param {{council_slug: string, gss_code?: string, tier?: string}[]} wards
 *   ward rows from wards-may-2026.json and wards-2027.json
 * @param {Record<string, string>} wardToLad ONS ward code (WD26CD) to LAD26CD
 */
export function buildEvidence(identity, wards, wardToLad) {
  const codes = new Map();
  for (const ward of wards) {
    if (!ward.council_slug || !ward.gss_code) continue;
    if (ward.tier && ward.tier !== "local") continue;
    if (!codes.has(ward.council_slug)) codes.set(ward.council_slug, new Set());
    codes.get(ward.council_slug).add(ward.gss_code);
  }
  const pages = {};
  for (const [slug, entry] of Object.entries(identity.map ?? {}).sort(([a], [b]) => a.localeCompare(b))) {
    const wardLads = {};
    let unplaced = 0;
    for (const code of [...(codes.get(slug) ?? [])].sort()) {
      const lad = wardToLad[code];
      if (lad) wardLads[lad] = (wardLads[lad] ?? 0) + 1;
      else unplaced += 1;
    }
    pages[slug] = {
      code: entry.lad24cd ?? null,
      name: entry.lad_name ?? null,
      matchType: entry.match_type,
      wardLads: Object.fromEntries(Object.entries(wardLads).sort(([a], [b]) => a.localeCompare(b))),
      unplacedWards: unplaced,
    };
  }
  return pages;
}

/**
 * Whether the UK Elections page with this evidence belongs to the council with
 * this GSS code. Returns `how` when it does and `reason` when it does not.
 *
 * @param {string} gss
 * @param {{code: string | null, matchType: string, wardLads: Record<string, number>} | undefined} page
 * @returns {{ok: true, how: string} | {ok: false, reason: string}}
 */
export function ukeMatch(gss, page) {
  if (!page) return { ok: false, reason: "UK Elections has no identity record for this page" };
  if (!page.code) return { ok: false, reason: "UK Elections records no GSS code for this page" };
  if (!acceptedCodes(gss).includes(page.code)) {
    return { ok: false, reason: `UK Elections records this page under ${page.code}, not ${gss}` };
  }
  const lads = Object.keys(page.wardLads);
  const elsewhere = lads.filter((lad) => lad !== gss);
  if (elsewhere.length) return { ok: false, reason: `the page lists wards that ONS places in ${elsewhere.join(" and ")}` };
  const wards = Object.values(page.wardLads).reduce((sum, n) => sum + n, 0);
  if (page.matchType !== "exact" && wards === 0) {
    return { ok: false, reason: `UK Elections matched this page by name only (${page.matchType}) and no ward code confirms it` };
  }
  const code = page.code === gss ? "same GSS code" : `ONS predecessor code ${page.code}`;
  const how = wards
    ? `UK Elections record (${page.matchType}, ${code}); ${wards} ward code${wards === 1 ? "" : "s"}, all in ${gss}`
    : `UK Elections record (${page.matchType}, ${code}); no ward code ONS places`;
  return { ok: true, how };
}

/** The slug of a UK Elections council page URL, or null. */
export function ukeSlug(url) {
  const match = /^https:\/\/ukelections\.co\.uk\/seats\/([a-z0-9-]+)\/$/.exec(url ?? "");
  return match ? match[1] : null;
}
