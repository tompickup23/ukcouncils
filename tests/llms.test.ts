import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { BANDS, YEARS, loadYear } from "../src/lib/council-tax";
import { composition } from "../src/lib/composition";
import { REGIONS, bandPath, regionPath } from "../src/lib/paths";
import { NAV_GROUPS, SITE_NAME, SITE_URL, STATIC_PATHS, absoluteUrl } from "../src/lib/site";
import { GET, llmsText } from "../src/pages/llms.txt";

const text = llmsText();
const lines = text.split("\n");

describe("llms.txt", () => {
  it("builds as plain text in the llmstxt.org shape", async () => {
    const response = await GET({} as Parameters<typeof GET>[0]);
    expect(response.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    expect(await response.text()).toBe(text);
    expect(text.startsWith(`# ${SITE_NAME}\n\n> `)).toBe(true);
    expect(text).toContain("\n## Sources and licences\n");
    expect(text.endsWith("\n")).toBe(true);
    expect(text).not.toMatch(/undefined|null|\[object/);
  });

  it("types no figure and no host: the route source holds no digit beyond the encoding name", () => {
    const source = readFileSync(resolve(process.cwd(), "src/pages/llms.txt.ts"), "utf8");
    expect(source.replace(/utf-?8/gi, "")).not.toMatch(/\d/);
    expect(source).not.toContain(new URL(SITE_URL).host);
  });

  it("prints no number outside a page label, source title, licence name or address", () => {
    const prose = lines.filter((line) => !/^- \[/.test(line)).join("\n").replace(/https?:\/\/\S+/g, "");
    expect(prose).not.toMatch(/\d/);
    expect(text).not.toMatch(/£|\bper cent\b|%(?![0-9A-F]{2})/);
  });

  it("lists every hub, band page and region page once, and the council index", () => {
    for (const group of NAV_GROUPS) expect(text).toContain(`\n## ${group.label}\n`);
    const listed = lines.map((line) => /^- \[[^\]]+\]\(([^)]+)\)/.exec(line)?.[1]).filter(Boolean);
    expect(new Set(listed).size).toBe(listed.length);
    for (const path of [...STATIC_PATHS.filter((path) => path !== "/"), ...BANDS.map(bandPath), ...REGIONS.map(regionPath), "/council-index.json"]) {
      expect(listed, path).toContain(absoluteUrl(path));
    }
    expect(text).toContain(`Canonical site: ${absoluteUrl("/")}.`);
  });

  it("names every council tax edition and prints the licence of the composition snapshot", () => {
    for (const year of YEARS) expect(text).toContain(`[${loadYear(year).source.title}](`);
    expect(text).toContain("Open Government Licence v3.0");
    expect(text).toContain("Open Parliament Licence");
    expect(text).toContain(`${composition.source.publisher}. ${composition.source.licence}`);
  });

  it("holds no dash character and no pseudo dash", () => {
    expect(text).not.toMatch(/[\u2010-\u2015\u2212]|&[mn]dash;|&#821[12];/);
    expect(text).not.toMatch(/\S - \S/);
  });

  it("names no person: every run of capitalised words is a known body, title or label", () => {
    // Link text and publishers come from pinned records and site data; the rest is prose typed
    // in the route. A personal name is two or more capitalised words together, so every such run
    // that is not on this reviewed list fails.
    const KNOWN = [
      SITE_NAME, "AI DOGE", "Band [A-H]", "Boundaries UK BSC", "Council Tax", "East Midlands", "East of England",
      "English Council Compositions", "Exceptional Financial Support", "House of Commons Library", "Local Authority Districts",
      "Local Links Manager", "GOV\\.UK Local Links Manager", "Ministry of Housing, Communities and Local Government", "North East", "North West",
      "Northern Ireland", "Office for National Statistics", "Open Council Data", "Open Government Licence", "Open Parliament Licence",
      "South East", "South West", "UK Elections", "UK Places", "UK School Holiday Dates", "West Midlands", "Yorkshire and the Humber",
    ];
    let rest = text.replace(/https?:\/\/[^\s)]+/g, "");
    for (const known of [...KNOWN].sort((a, b) => b.length - a.length)) rest = rest.replace(new RegExp(`\\b${known}\\b`, "g"), "");
    expect(rest.match(/\b[A-Z][a-z'-]+(?: [A-Z][A-Za-z'-]+)+/g) ?? []).toEqual([]);
    expect(text).not.toMatch(/\b(?:Mr|Mrs|Ms|Miss|Dr|Sir|Dame|Lord|Lady|Cllr|Councillor)\b/);
  });
});
