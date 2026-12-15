import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CODE_PREDECESSORS, ukeMatch, ukeSlug } from "../scripts/lib/uke-identity.mjs";
import { councilBySlug, loadRegistry, loadSisterPages, sisterLinks } from "../src/lib/registry";

type Page = { code: string | null; name: string | null; matchType: string; wardLads: Record<string, number>; unplacedWards: number };
const evidence = JSON.parse(readFileSync(join(process.cwd(), "data/links/identity/ukelections.json"), "utf-8")) as {
  read: string;
  source: { repository: string; commit: string; files: { path: string; sha256: string }[] };
  pages: Record<string, Page>;
};
const councils = Object.values(loadRegistry().councils);
const ukeLink = (gss: string) => {
  const council = loadRegistry().councils[gss];
  return sisterLinks(council).find((link) => link.site === "ukelections")?.url ?? null;
};
const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

describe("UK Elections links, by GSS code", () => {
  it("records where the evidence was read, with a commit and a sha256 per file", () => {
    expect(evidence.source.repository).toBe("tompickup23/ukelections");
    expect(evidence.source.commit).toMatch(/^[0-9a-f]{40}$/);
    expect(evidence.source.files.map((f) => f.path)).toEqual([
      "data/identity/council-slug-to-lad24.json",
      "data/identity/wards-may-2026.json",
      "data/identity/wards-2027.json",
      "data/geography/wd26-bgc.geojson",
    ]);
    for (const file of evidence.source.files) expect(file.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("links every council only to a UK Elections page that belongs to it by GSS code", () => {
    for (const council of councils) {
      const url = ukeLink(council.gss);
      if (url === null) continue;
      const slug = ukeSlug(url);
      expect(slug, `${council.gss} ${url}`).not.toBeNull();
      const verdict = ukeMatch(council.gss, evidence.pages[slug!]);
      expect(verdict.ok, `${council.gss} ${url}: ${"reason" in verdict ? verdict.reason : ""}`).toBe(true);
    }
  });

  it("never links two councils to the same UK Elections page", () => {
    const seen = new Map<string, string>();
    for (const council of councils) {
      const url = ukeLink(council.gss);
      if (url === null) continue;
      expect(seen.get(url), `${url} from ${council.gss}`).toBeUndefined();
      seen.set(url, council.gss);
    }
  });

  it("never links a district to its county's page", () => {
    const districts = councils.filter((c) => c.parentGss);
    expect(districts.length).toBeGreaterThan(100);
    const countySlugs = new Set(districts.map((c) => slugify(c.county ?? "")).filter(Boolean));
    expect(countySlugs).toContain("surrey");
    for (const district of districts) {
      const url = ukeLink(district.gss);
      if (url === null) continue;
      const slug = ukeSlug(url)!;
      expect(countySlugs.has(slug), `${district.gss} ${district.name} links ${url}`).toBe(false);
      expect(evidence.pages[slug].code, `${district.gss} ${url}`).toBe(district.gss);
    }
  });

  it("gives Surrey Heath no UK Elections link, since UK Elections has no page for the district", () => {
    const surreyHeath = councilBySlug("surrey-heath")!;
    expect(surreyHeath.gss).toBe("E07000214");
    expect(ukeLink("E07000214")).toBeNull();
    expect(ukeMatch("E07000214", evidence.pages.surrey).ok).toBe(false);
    expect(evidence.pages["surrey-heath"]).toBeUndefined();
    // UK Places dropped the fuzzy /seats/surrey/ match on 15 December 2026 (ukplaces PRs 57 and 58),
    // so the registry no longer claims a UK Elections page and nothing needs holding.
    expect(surreyHeath.sisters.ukelections).toBeNull();
    expect(loadSisterPages().identity.ukelections.held).toEqual([]);
  });

  it("keeps Kingston upon Hull and Lincoln, whose name matches every ward code confirms", () => {
    for (const [gss, slug] of [["E06000010", "kingston-upon-hull"], ["E07000138", "city-of-lincoln"]]) {
      expect(evidence.pages[slug].matchType).toBe("fuzzy");
      expect(Object.keys(evidence.pages[slug].wardLads)).toEqual([gss]);
      expect(ukeLink(gss)).toBe(`https://ukelections.co.uk/seats/${slug}/`);
    }
  });

  it("joins Barnsley and Sheffield on their 2025 codes, accepting only their own predecessors", () => {
    expect(CODE_PREDECESSORS).toEqual({ E08000038: "E08000016", E08000039: "E08000019" });
    for (const [gss, slug] of [["E08000038", "barnsley"], ["E08000039", "sheffield"]]) {
      expect(evidence.pages[slug].code).toBe(gss);
      expect(Object.keys(evidence.pages[slug].wardLads)).toEqual([gss]);
      expect(ukeLink(gss)).toBe(`https://ukelections.co.uk/seats/${slug}/`);
    }
    const page = (code: string, wardLads: Record<string, number> = {}): Page =>
      ({ code, name: null, matchType: "exact", wardLads, unplacedWards: 0 });
    expect(ukeMatch("E08000038", page("E08000016")).ok).toBe(true);
    expect(ukeMatch("E08000039", page("E08000019")).ok).toBe(true);
    expect(ukeMatch("E08000038", page("E08000019")).ok).toBe(false);
    expect(ukeMatch("E07000240", page("E07000100")).ok).toBe(false);
  });

  it("holds a name match with no code behind it, and any page with a ward in another council", () => {
    const page = (matchType: string, wardLads: Record<string, number>): Page =>
      ({ code: "E07000214", name: null, matchType, wardLads, unplacedWards: 0 });
    expect(ukeMatch("E07000214", page("fuzzy", {})).ok).toBe(false);
    expect(ukeMatch("E07000214", page("fuzzy", { E07000214: 3 })).ok).toBe(true);
    expect(ukeMatch("E07000214", page("exact", {})).ok).toBe(true);
    expect(ukeMatch("E07000214", page("exact", { E07000214: 3, E07000215: 1 })).ok).toBe(false);
    expect(ukeMatch("E07000215", page("exact", { E07000214: 3 })).ok).toBe(false);
    expect(ukeMatch("E07000214", undefined).ok).toBe(false);
  });
});
