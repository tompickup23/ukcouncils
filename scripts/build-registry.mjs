/**
 * The council spine and every sister site link, written to
 * data/registry/councils.json.
 *
 *   node scripts/build-registry.mjs
 *
 * The spine is UK Places' published registry, so the slugs on the six sites
 * agree: 361 UK local authorities keyed by GSS code.
 *
 * A sister link is kept only when it passes two tests:
 *
 *   identity  the sister site's own GSS keyed mapping names the slug (UK Food
 *             Hygiene's etl/la_map.csv, UK Elections' council slug to LAD24
 *             map, AI DOGE's council crosswalk), or UK Places' coverage block
 *             does. No slug is derived from a name here.
 *   existence the URL is in that site's live sitemap today. UK Places' own
 *             coverage flags are stale in both directions (they claim 294 AI
 *             DOGE pages; 234 of those URLs are in AI DOGE's sitemap), so a
 *             claim is never enough.
 *
 * Two candidates for one council that both exist and differ are an error, not
 * a choice. The sister mappings are read from each repository's origin/main
 * with `git show`, never from a working tree that may be on another branch;
 * this script therefore runs on the machine holding those clones, and its
 * output is committed.
 *
 *   node scripts/build-registry.mjs --snapshots
 *
 * refreshes only the sister links this site renders, without rebuilding the
 * spine, and writes them to data/registry/sister-pages.json. It saves the sitemap of each rendered sister (UK Elections, UK
 * Demographics, AI DOGE) under data/links/sitemaps/, one GET per sitemap file,
 * each recorded with its URL, access time and sha256. It then keeps a rendered
 * link only when it is in that saved sitemap, and records the UK Demographics
 * population pyramid and population change pages of a council only when both
 * the place page and that page are in the saved UK Demographics sitemap. The
 * slug is the one already proven by the identity test; nothing is guessed.
 * Asylum Stats and UK Food Hygiene are not read in this mode: neither renders.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const ROOT = process.cwd();
const OUT = join(ROOT, "data", "registry", "councils.json");
const REGISTRY_URL = "https://ukplaces.co.uk/data/registry/places.json";

/** Each sister site: its host, the sitemap to read and the route a council page sits on. */
const SISTERS = {
  ukelections: {
    name: "UK Elections",
    origin: "https://ukelections.co.uk",
    sitemaps: ["/sitemap.xml"],
    route: (slug) => `/seats/${slug}/`,
  },
  ukdemographics: {
    name: "UK Demographics",
    origin: "https://ukdemographics.co.uk",
    sitemaps: ["/sitemap.xml"],
    route: (slug) => `/places/${slug}/`,
  },
  aidoge: {
    name: "AI DOGE",
    origin: "https://aidoge.co.uk",
    sitemaps: ["/sitemap.xml"],
    route: (slug) => `/councils/${slug}/`,
  },
  asylumstats: {
    name: "Asylum Stats",
    origin: "https://asylumstats.co.uk",
    sitemaps: ["/sitemap.xml"],
    route: (slug) => `/places/${slug}/`,
  },
  ukfoodhygiene: {
    name: "UK Food Hygiene",
    origin: "https://ukfoodhygiene.co.uk",
    sitemaps: ["/sitemap-index.xml"],
    route: (slug) => `/councils/${slug}/`,
  },
};

/** The sister sites whose council links render on this site, so need a saved sitemap. */
const RENDERED = ["ukelections", "ukdemographics", "aidoge"];

/** UK Demographics pages under a council's place page, keyed as in councils.json. */
const UKD_PAGES = {
  populationPyramid: "population-pyramid/",
  populationChange: "population-change/",
};

async function text(url) {
  const response = await fetch(url, { headers: { "User-Agent": "ukcouncils registry build" } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
}

/** Every <loc> in a sitemap, following a sitemap index one level down. */
async function sitemapUrls(origin, paths) {
  const urls = new Set();
  const queue = paths.map((p) => `${origin}${p}`);
  while (queue.length) {
    const url = queue.shift();
    const body = await text(url);
    const locs = [...body.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
    if (/<sitemapindex\b/.test(body)) queue.push(...locs);
    else for (const loc of locs) urls.add(loc);
  }
  return urls;
}

/** A file from a sister repository's origin/main, or null when the clone is absent. */
function fromOriginMain(repo, path) {
  const dir = join(homedir(), repo);
  if (!existsSync(join(dir, ".git"))) return null;
  try {
    execFileSync("git", ["-C", dir, "fetch", "--quiet", "origin", "main"], { stdio: "ignore" });
  } catch {
    // Offline: origin/main as last fetched is still a committed state.
  }
  return execFileSync("git", ["-C", dir, "show", `origin/main:${path}`], {
    encoding: "utf-8",
    maxBuffer: 64 * 1024 * 1024,
  });
}

function parseCsv(body) {
  const [head, ...lines] = body.trim().split(/\r?\n/);
  const columns = head.split(",");
  return lines.map((line) => {
    const cells = line.split(",");
    return Object.fromEntries(columns.map((c, i) => [c, (cells[i] ?? "").trim()]));
  });
}

/** GSS code to candidate slugs per sister, from each sister's own mapping. */
function sisterMappings() {
  const candidates = {};
  const add = (site, gss, slug, from) => {
    if (!gss || !slug) return;
    candidates[gss] ??= {};
    candidates[gss][site] ??= [];
    candidates[gss][site].push({ slug, from });
  };
  const used = [];

  const laMap = fromOriginMain("ukfoodhygiene", "etl/la_map.csv");
  if (laMap) {
    used.push("ukfoodhygiene etl/la_map.csv");
    for (const row of parseCsv(laMap)) {
      add("ukfoodhygiene", row.gss_code, row.council_slug, "ukfoodhygiene la_map.csv");
      add("ukelections", row.gss_code, row.uke_slug, "ukfoodhygiene la_map.csv");
      add("ukdemographics", row.gss_code, row.ukd_slug, "ukfoodhygiene la_map.csv");
    }
  }

  const ukeMap = fromOriginMain("ukelections", "data/identity/council-slug-to-lad24.json");
  if (ukeMap) {
    used.push("ukelections data/identity/council-slug-to-lad24.json");
    for (const [slug, entry] of Object.entries(JSON.parse(ukeMap).map ?? {})) {
      add("ukelections", entry.lad24cd, slug, "ukelections council-slug-to-lad24");
    }
  }

  const crosswalk = fromOriginMain("aidoge-site", "data/shared/council_crosswalk.json");
  if (crosswalk) {
    used.push("aidoge-site data/shared/council_crosswalk.json");
    for (const [id, entry] of Object.entries(JSON.parse(crosswalk).councils ?? {})) {
      add("aidoge", entry.ons_code, id, "aidoge council_crosswalk");
    }
  }
  return { candidates, used };
}

/**
 * One GET per sitemap file, following an index one level down. Every file is
 * recorded with its URL, access time and sha256 of the body as served.
 */
async function snapshotSitemap(site) {
  const config = SISTERS[site];
  const files = [];
  const urls = new Set();
  const queue = config.sitemaps.map((p) => `${config.origin}${p}`);
  while (queue.length) {
    const url = queue.shift();
    const accessed = new Date().toISOString();
    const body = await text(url);
    files.push({ url, accessed, sha256: createHash("sha256").update(body).digest("hex"), bytes: Buffer.byteLength(body) });
    const locs = [...body.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
    if (/<sitemapindex\b/.test(body)) queue.push(...locs.filter((loc) => loc.startsWith(`${config.origin}/`)));
    else for (const loc of locs) urls.add(loc);
  }
  if (urls.size < 100) throw new Error(`${site}: sitemap lists only ${urls.size} URLs`);
  return { site, name: config.name, files, total: urls.size, urls };
}

/** The council routes of a site that this registry can name, so the saved file stays small. */
function councilRoutes(site, urls) {
  const pattern = {
    ukelections: /^https:\/\/ukelections\.co\.uk\/seats\/[^/]+\/$/,
    ukdemographics: /^https:\/\/ukdemographics\.co\.uk\/places\/[^/]+\/(population-pyramid\/|population-change\/)?$/,
    aidoge: /^https:\/\/aidoge\.co\.uk\/councils\/[^/]+\/$/,
  }[site];
  return [...urls].filter((url) => pattern.test(url)).sort();
}

const PAGES_OUT = join(ROOT, "data", "registry", "sister-pages.json");

/**
 * Writes data/registry/sister-pages.json and leaves councils.json byte for byte
 * as it is: the audit manifest pins that file by sha256
 * (data/audit/manifest.json), so the links checked against the saved sitemaps
 * live beside it. A council page renders a sister link only when it is here.
 */
async function refreshSnapshots() {
  if (!existsSync(OUT)) throw new Error(`${OUT} is missing; run the full build first`);
  const registry = JSON.parse(readFileSync(OUT, "utf-8"));
  const dir = join(ROOT, "data", "links", "sitemaps");
  mkdirSync(dir, { recursive: true });

  const saved = {};
  for (const site of RENDERED) {
    const snap = await snapshotSitemap(site);
    const kept = councilRoutes(site, snap.urls);
    const file = `data/links/sitemaps/${site}.json`;
    const record = {
      site,
      name: snap.name,
      files: snap.files,
      locations: snap.total,
      kept: "Council routes only: the locations this registry can link.",
      urls: kept,
    };
    writeFileSync(join(ROOT, file), `${JSON.stringify(record, null, 2)}\n`);
    saved[site] = { file, urls: new Set(kept), record };
  }

  const dropped = [];
  const unmatched = [];
  const councils = {};
  for (const council of Object.values(registry.councils).sort((a, b) => a.gss.localeCompare(b.gss))) {
    const links = {};
    for (const site of RENDERED) {
      const url = council.sisters[site];
      if (url && !saved[site].urls.has(url)) dropped.push(`${council.gss} ${site} ${url}`);
      links[site] = url && saved[site].urls.has(url) ? url : null;
    }
    const place = links.ukdemographics;
    const pages = {};
    for (const [key, suffix] of Object.entries(UKD_PAGES)) {
      const url = place ? `${place}${suffix}` : null;
      pages[key] = url && saved.ukdemographics.urls.has(url) ? url : null;
    }
    if (place && Object.values(pages).some((v) => v === null)) unmatched.push(`${council.gss} ${council.slug}`);
    councils[council.gss] = { slug: council.slug, links, ukdemographicsPages: pages };
  }

  const all = Object.values(councils);
  const data = {
    checked: saved.ukdemographics.record.files[0].accessed.slice(0, 10),
    registry: "data/registry/councils.json",
    rule:
      "A sister council page renders only when the registry names it and its URL is in the saved sitemap below. A UK Demographics population pyramid or population change page renders only when the place page does and its own URL is in the saved UK Demographics sitemap.",
    snapshots: Object.fromEntries(
      RENDERED.map((site) => [site, {
        file: saved[site].file,
        accessed: saved[site].record.files[0].accessed.slice(0, 10),
        files: saved[site].record.files.map(({ url, sha256 }) => ({ url, sha256 })),
      }]),
    ),
    counts: Object.fromEntries(RENDERED.map((site) => [site, all.filter((c) => c.links[site]).length])),
    pageCounts: Object.fromEntries(Object.keys(UKD_PAGES).map((k) => [k, all.filter((c) => c.ukdemographicsPages[k]).length])),
    councils,
  };
  writeFileSync(PAGES_OUT, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`snapshots: ${RENDERED.map((s) => `${s} ${saved[s].urls.size}`).join(", ")}`);
  console.log(`links kept: ${JSON.stringify(data.counts)}; UK Demographics pages ${JSON.stringify(data.pageCounts)}`);
  if (dropped.length) console.log(`dropped, not in the saved sitemap:\n  ${dropped.join("\n  ")}`);
  if (unmatched.length) console.log(`UK Demographics place page without both deeper pages:\n  ${unmatched.join("\n  ")}`);
}

async function main() {
  const registry = JSON.parse(await text(REGISTRY_URL));
  const places = Object.values(registry.places ?? registry);
  if (places.length < 361) throw new Error(`UK Places registry holds ${places.length} places, expected 361`);

  const live = {};
  for (const [site, config] of Object.entries(SISTERS)) {
    live[site] = await sitemapUrls(config.origin, config.sitemaps);
    if (live[site].size < 100) throw new Error(`${site}: sitemap lists only ${live[site].size} URLs`);
  }

  const { candidates, used } = sisterMappings();
  const conflicts = [];
  const councils = {};
  for (const place of places.sort((a, b) => a.gss.localeCompare(b.gss))) {
    const sisters = {};
    for (const [site, config] of Object.entries(SISTERS)) {
      const options = [...(candidates[place.gss]?.[site] ?? [])];
      const claimed = place.coverage?.[site];
      if (claimed?.hasPage && claimed.slug) options.push({ slug: claimed.slug, from: "ukplaces coverage" });
      const found = new Map();
      for (const option of options) {
        const url = `${config.origin}${config.route(option.slug)}`;
        if (live[site].has(url)) found.set(url, option.from);
      }
      if (found.size > 1) conflicts.push(`${place.gss} ${site}: ${[...found.keys()].join(" and ")}`);
      sisters[site] = found.size === 1 ? [...found.keys()][0] : null;
    }
    councils[place.gss] = {
      gss: place.gss,
      slug: place.slug,
      name: place.name,
      officialName: place.officialName,
      type: place.type,
      country: place.country,
      region: place.region,
      county: place.county ?? null,
      parentGss: place.parentGss ?? null,
      reorganisation: place.reorganisation ?? null,
      sisters,
    };
  }
  if (conflicts.length) throw new Error(`conflicting sister URLs:\n  ${conflicts.join("\n  ")}`);

  const slugs = new Set();
  for (const c of Object.values(councils)) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.slug)) throw new Error(`${c.gss}: slug ${c.slug} is not a URL slug`);
    if (slugs.has(c.slug)) throw new Error(`${c.gss}: slug ${c.slug} is used twice`);
    slugs.add(c.slug);
  }

  if (existsSync(OUT)) {
    const before = JSON.parse(readFileSync(OUT, "utf-8"));
    const previous = Object.keys(before.councils).length;
    if (Object.keys(councils).length < previous) {
      throw new Error(`refusing to write ${Object.keys(councils).length} councils over ${previous}`);
    }
  }

  const counts = Object.fromEntries(
    Object.keys(SISTERS).map((site) => [site, Object.values(councils).filter((c) => c.sisters[site]).length]),
  );
  const data = {
    generated: new Date().toISOString().slice(0, 10),
    source: {
      spine: REGISTRY_URL,
      mappings: used,
      sitemaps: Object.fromEntries(
        Object.entries(SISTERS).map(([site, c]) => [site, { name: c.name, sitemap: `${c.origin}${c.sitemaps[0]}`, urls: live[site].size }]),
      ),
      rule: "A sister link is kept only when a GSS keyed mapping names its slug and the URL is in that site's live sitemap.",
    },
    counts,
    councils,
  };
  mkdirSync(join(ROOT, "data", "registry"), { recursive: true });
  writeFileSync(OUT, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`registry: ${Object.keys(councils).length} councils; sister pages ${JSON.stringify(counts)}; mappings ${used.length}`);
  await refreshSnapshots();
}

(process.argv.includes("--snapshots") ? refreshSnapshots() : main()).catch((error) => {
  console.error(`registry: ${error instanceof Error ? error.message : error}`);
  process.exit(1);
});
