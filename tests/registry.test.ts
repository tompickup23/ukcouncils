import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadYear } from "../src/lib/council-tax";
import { SISTER_SITES, UKD_PAGES, councilBySlug, loadRegistry, loadSisterPages, sisterBlock, sisterLinks } from "../src/lib/registry";

/** The saved sitemap of each sister whose links render, written by `npm run data:registry:snapshots`. */
const RENDERED = ["ukelections", "ukdemographics", "aidoge"] as const;
const snapshots = Object.fromEntries(
  RENDERED.map((site) => [site, JSON.parse(readFileSync(join(process.cwd(), "data/links/sitemaps", `${site}.json`), "utf-8"))]),
) as Record<(typeof RENDERED)[number], { site: string; files: { url: string; accessed: string; sha256: string; bytes: number }[]; urls: string[] }>;

describe("the council registry", () => {
  const registry = loadRegistry();
  const councils = Object.values(registry.councils);

  it("holds every UK local authority in the UK Places spine", () => {
    expect(councils.length).toBe(361);
    const byCountry = councils.reduce<Record<string, number>>((acc, c) => {
      acc[c.country] = (acc[c.country] ?? 0) + 1;
      return acc;
    }, {});
    expect(byCountry).toEqual({ England: 296, Scotland: 32, Wales: 22, "Northern Ireland": 11 });
  });

  it("gives every council a unique URL slug", () => {
    const slugs = councils.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("covers exactly the billing authorities in the MHCLG band table", () => {
    const english = new Set(councils.filter((c) => c.country === "England").map((c) => c.gss));
    const table = new Set(Object.keys(loadYear("2026-27").authorities));
    expect([...table].filter((gss) => !english.has(gss))).toEqual([]);
    expect([...english].filter((gss) => !table.has(gss))).toEqual([]);
  });

  it("links a sister site only on that site's own host and council route", () => {
    const routes: Record<string, RegExp> = {
      ukelections: /^https:\/\/ukelections\.co\.uk\/seats\/[a-z0-9-]+\/$/,
      ukdemographics: /^https:\/\/ukdemographics\.co\.uk\/places\/[a-z0-9-]+\/$/,
      aidoge: /^https:\/\/aidoge\.co\.uk\/councils\/[a-z0-9_-]+\/$/,
      asylumstats: /^https:\/\/asylumstats\.co\.uk\/places\/[a-z0-9-]+\/$/,
      ukfoodhygiene: /^https:\/\/ukfoodhygiene\.co\.uk\/councils\/[a-z0-9-]+\/$/,
    };
    for (const council of councils) {
      for (const site of Object.keys(SISTER_SITES)) {
        const url = council.sisters[site as keyof typeof SISTER_SITES];
        if (url !== null) expect(url, `${council.gss} ${site}`).toMatch(routes[site]);
      }
    }
  });

  it("never links UK Elections at /councils/, which 404s", () => {
    for (const council of councils) {
      expect(council.sisters.ukelections ?? "").not.toMatch(/ukelections\.co\.uk\/councils\//);
    }
  });

  it("records how many links passed the live sitemap test", () => {
    for (const site of Object.keys(SISTER_SITES) as (keyof typeof SISTER_SITES)[]) {
      const counted = councils.filter((c) => c.sisters[site]).length;
      expect(registry.counts[site]).toBe(counted);
      expect(registry.source.sitemaps[site].urls).toBeGreaterThan(100);
    }
  });

  it("never publishes private sister links from any registry row", () => {
    for (const council of councils) expect(sisterLinks(council).some(link => link.site === 'ukfoodhygiene')).toBe(false);
  });

  it("links no Asylum Stats page from UK Councils for now (Tom, 8 November 2026)", () => {
    for (const council of councils) expect(sisterLinks(council).some(link => link.site === 'asylumstats')).toBe(false);
  });

  it("saves each rendered sister's sitemap with its URL, access time and sha256", () => {
    for (const site of RENDERED) {
      const snap = snapshots[site];
      expect(snap.site).toBe(site);
      expect(snap.files.length).toBeGreaterThan(0);
      for (const file of snap.files) {
        expect(file.url).toMatch(new RegExp(`^https://${site === "aidoge" ? "aidoge" : site}\\.co\\.uk/[a-z-]*sitemap[a-z-]*\\.xml$`));
        expect(file.accessed).toMatch(/^\d{4}-\d{2}-\d{2}T/);
        expect(file.sha256).toMatch(/^[0-9a-f]{64}$/);
      }
      expect(loadSisterPages().snapshots[site].files).toEqual(snap.files.map(({ url, sha256 }) => ({ url, sha256 })));
    }
  });

  it("renders a sister link only when the saved sitemap lists it", () => {
    for (const council of councils) {
      for (const link of sisterBlock(council, council.name)) {
        const site = link.site as (typeof RENDERED)[number];
        expect(RENDERED, `${council.gss} ${link.url}`).toContain(site);
        expect(snapshots[site].urls, `${council.gss} ${link.url}`).toContain(link.url);
      }
    }
  });

  it("never renders a link to Asylum Stats, UK Public Contracts or UK Food Hygiene", () => {
    for (const council of councils) {
      for (const link of sisterBlock(council, council.name)) {
        expect(new URL(link.url).hostname).not.toMatch(/(^|\.)(asylumstats|ukpubliccontracts|ukfoodhygiene)\.co\.uk$/);
      }
    }
  });

  it("records UK Demographics pyramid and change pages only under a linked place page", () => {
    const pages = loadSisterPages();
    expect(Object.keys(pages.councils).sort()).toEqual(councils.map((c) => c.gss).sort());
    for (const page of Object.keys(UKD_PAGES) as (keyof typeof UKD_PAGES)[]) {
      const counted = Object.values(pages.councils).filter((c) => c.ukdemographicsPages[page]).length;
      expect(pages.pageCounts[page]).toBe(counted);
      for (const council of councils) {
        const url = pages.councils[council.gss].ukdemographicsPages[page];
        if (url === null) continue;
        expect(pages.councils[council.gss].links.ukdemographics, council.gss).toBe(council.sisters.ukdemographics);
        expect(url).toBe(`${council.sisters.ukdemographics}${page === "populationPyramid" ? "population-pyramid" : "population-change"}/`);
      }
    }
  });

  it("lists the deeper UK Demographics pages straight after the place page, with plain labels", () => {
    const burnley = councilBySlug("burnley")!;
    expect(sisterBlock(burnley, "Burnley")).toEqual([
      { site: "ukelections", url: "https://ukelections.co.uk/seats/burnley/", text: "Burnley on UK Elections" },
      { site: "ukdemographics", url: "https://ukdemographics.co.uk/places/burnley/", text: "Burnley on UK Demographics" },
      {
        site: "ukdemographics",
        url: "https://ukdemographics.co.uk/places/burnley/population-pyramid/",
        text: "Burnley population by age and sex, on UK Demographics",
      },
      {
        site: "ukdemographics",
        url: "https://ukdemographics.co.uk/places/burnley/population-change/",
        text: "Burnley population change from births, deaths and migration, on UK Demographics",
      },
      { site: "aidoge", url: "https://aidoge.co.uk/councils/burnley/", text: "Burnley on AI DOGE" },
    ]);
  });

  it("finds a council by slug and lists its links in a fixed order", () => {
    const burnley = councilBySlug("burnley");
    expect(burnley?.gss).toBe("E07000117");
    expect(sisterLinks(burnley!).map((l) => l.site)).toEqual([
      "ukelections",
      "ukdemographics",
      "aidoge",
    ]);
  });
});
