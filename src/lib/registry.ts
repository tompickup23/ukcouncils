import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The council spine written by scripts/build-registry.mjs: UK Places' 361
 * local authorities with the sister site links that passed both the identity
 * and the live sitemap test. Read from process.cwd().
 */

export const SISTER_SITES = {
  ukelections: "UK Elections",
  ukdemographics: "UK Demographics",
  aidoge: "AI DOGE",
  asylumstats: "Asylum Stats",
  ukfoodhygiene: "UK Food Hygiene",
} as const;
export type SisterSite = keyof typeof SISTER_SITES;

export interface Council {
  gss: string;
  slug: string;
  name: string;
  officialName: string;
  type: string;
  country: "England" | "Scotland" | "Wales" | "Northern Ireland";
  region: string;
  county: string | null;
  parentGss: string | null;
  reorganisation: { status: string; note: string; sourceUrl: string; sourceDate: string } | null;
  sisters: Record<SisterSite, string | null>;
}

/** UK Demographics pages under a place page, with the plain label each link carries. */
export const UKD_PAGES = {
  populationPyramid: (name: string) => `${name} population by age and sex, on UK Demographics`,
  populationChange: (name: string) => `${name} population change from births, deaths and migration, on UK Demographics`,
} as const;
export type UkdPage = keyof typeof UKD_PAGES;

/** The sister sites whose council pages render here, each checked against a saved sitemap. */
export const RENDERED_SISTERS = ["ukelections", "ukdemographics", "aidoge"] as const;
export type RenderedSister = (typeof RENDERED_SISTERS)[number];

/**
 * data/registry/sister-pages.json, written by `npm run data:registry:snapshots`:
 * the rendered sister links that are in each site's saved sitemap, and the UK
 * Demographics pages under the place page. It sits beside councils.json because
 * the audit manifest pins that file by sha256.
 */
export interface SisterPages {
  checked: string;
  registry: string;
  rule: string;
  /** UK Elections pages are also checked by GSS code (scripts/lib/uke-identity.mjs); held lists those that failed. */
  identity: {
    ukelections: { file: string; rule: string; held: { gss: string; slug: string; url: string; reason: string }[] };
  };
  snapshots: Record<RenderedSister, { file: string; accessed: string; files: { url: string; sha256: string }[] }>;
  counts: Record<RenderedSister, number>;
  pageCounts: Record<UkdPage, number>;
  councils: Record<string, {
    slug: string;
    links: Record<RenderedSister, string | null>;
    ukdemographicsPages: Record<UkdPage, string | null>;
  }>;
}

let cachedPages: SisterPages | null = null;

export function loadSisterPages(root = process.cwd()): SisterPages {
  if (cachedPages && root === process.cwd()) return cachedPages;
  const path = join(root, "data", "registry", "sister-pages.json");
  if (!existsSync(path)) throw new Error(`${path} is missing. Run npm run data:registry:snapshots.`);
  const data = JSON.parse(readFileSync(path, "utf-8")) as SisterPages;
  if (root === process.cwd()) cachedPages = data;
  return data;
}

export interface Registry {
  generated: string;
  source: {
    spine: string;
    mappings: string[];
    sitemaps: Record<SisterSite, { name: string; sitemap: string; urls: number }>;
    rule: string;
  };
  counts: Record<SisterSite, number>;
  councils: Record<string, Council>;
}

let cached: Registry | null = null;

export function registryPath(root = process.cwd()): string {
  return join(root, "data", "registry", "councils.json");
}

export function loadRegistry(root = process.cwd()): Registry {
  if (cached && root === process.cwd()) return cached;
  const path = registryPath(root);
  if (!existsSync(path)) throw new Error(`${path} is missing. Run npm run data:registry.`);
  const data = JSON.parse(readFileSync(path, "utf-8")) as Registry;
  if (root === process.cwd()) cached = data;
  return data;
}

export function councilByGss(gss: string): Council | undefined {
  return loadRegistry().councils[gss];
}

export function councilBySlug(slug: string): Council | undefined {
  return Object.values(loadRegistry().councils).find((c) => c.slug === slug);
}

/** The sister links a council has, in a fixed order, for a "more on this place" list. */
export interface SisterLink {
  site: SisterSite;
  name: string;
  url: string;
}

export function sisterLinks(council: Council): SisterLink[] {
  const links: SisterLink[] = [];
  for (const site of Object.keys(SISTER_SITES) as SisterSite[]) {
    // Not linked from this site: the sister block is the four sites Tom confirmed on
    // 8 November 2026 plus UK Council Tax. UK Food Hygiene has been public since 6 October 2026.
    if (site === "ukfoodhygiene") continue;
    // No Asylum Stats link from UK Councils for now (Tom, 8 November 2026).
    if (site === "asylumstats") continue;
    const url = council.sisters[site];
    // Rendered only when the saved sitemap of that site lists the address.
    const checked = loadSisterPages().councils[council.gss]?.links[site as RenderedSister];
    if (typeof url === "string" && checked === url) links.push({ site, name: SISTER_SITES[site], url });
  }
  return links;
}

/** One line of the "More on" list on a council page: where it goes and what it says. */
export interface SisterBlockLink {
  site: SisterSite;
  url: string;
  text: string;
}

/**
 * The "More on" list: each sister council page, and after the UK Demographics
 * place page its population pyramid and population change pages where the
 * saved sitemap lists them.
 */
export function sisterBlock(council: Council, name: string): SisterBlockLink[] {
  const block: SisterBlockLink[] = [];
  for (const link of sisterLinks(council)) {
    block.push({ site: link.site, url: link.url, text: `${name} on ${link.name}` });
    if (link.site !== "ukdemographics") continue;
    for (const page of Object.keys(UKD_PAGES) as UkdPage[]) {
      const url = loadSisterPages().councils[council.gss]?.ukdemographicsPages[page];
      if (typeof url === "string") block.push({ site: link.site, url, text: UKD_PAGES[page](name) });
    }
  }
  return block;
}
