import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { BANDS, YEARS, loadYear } from "../src/lib/council-tax";
import { composition } from "../src/lib/composition";
import { elections } from "../src/lib/elections";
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
    // The format keeps second level sections for lists of links, so the rules come before the first one.
    const [opening, ...sections] = text.split("\n## ");
    expect(opening).toMatch(/\n### Rules the site follows\n\n(?:- .+\n){5,}/);
    for (const item of sections.join("\n").split("\n").filter((line) => line.startsWith("- "))) expect(item).toMatch(/^- \[[^\]]+\]\(https:/);
    expect(text.endsWith("\n")).toBe(true);
    expect(text).not.toMatch(/undefined|null|\[object/);
  });

  it("types no figure and no host: the route source holds no digit beyond the encoding name", () => {
    const source = readFileSync(resolve(process.cwd(), "src/pages/llms.txt.ts"), "utf8");
    expect(source.replace(/utf-?8/gi, "")).not.toMatch(/\d/);
    expect(source).not.toContain(new URL(SITE_URL).host);
  });

  it("prints no number outside a page label, source title, licence name or address", () => {
    // The note after a link is read too, once the two licence names that hold a number are taken out.
    const prose = lines.map((line) => line.replace(/^- \[[^\]]+\]\([^)]+\)/, "")).join("\n")
      .replace(/https?:\/\/\S+/g, "").replace(/Open Government Licence v3\.0$|CC BY-SA 4\.0$/gm, "");
    expect(prose.split("\n").filter((line) => /\d/.test(line))).toEqual([]);
    expect(text).not.toMatch(/£|\bper cent\b|%(?![0-9A-F]{2})/);
  });

  it("lists every hub, band page and region page once, and the council index", () => {
    // A menu group has no heading here when all its pages are listed under another one.
    const elsewhere = new Set(["/councils/", ...BANDS.map(bandPath), ...REGIONS.map(regionPath)]);
    for (const group of NAV_GROUPS.filter(({ items }) => items.some(({ href }) => !elsewhere.has(href)))) expect(text).toContain(`\n## ${group.label}\n`);
    const listed = lines.map((line) => /^- \[[^\]]+\]\(([^)]+)\)/.exec(line)?.[1]).filter(Boolean);
    expect(listed.filter((url, index) => listed.indexOf(url) !== index)).toEqual([]);
    for (const path of [...STATIC_PATHS.filter((path) => path !== "/"), ...BANDS.map(bandPath), ...REGIONS.map(regionPath), "/council-index.json"]) {
      expect(listed, path).toContain(absoluteUrl(path));
    }
    expect(text).toContain(`Canonical site: ${absoluteUrl("/")}.`);
  });

  it("names every council tax edition, and every source line ends with a licence or is known to have none recorded", () => {
    for (const { source } of YEARS.map((year) => loadYear(year))) expect(lines).toContain(`- [${source.title}](${source.url}): ${source.publisher}. ${source.licence}`);
    expect(text).toContain(`${composition.source.publisher}. ${composition.source.licence}`);
    const sources = lines.slice(lines.indexOf("## Sources and licences")).filter((line) => line.startsWith("- "));
    const licence = /\. (?:Open Government Licence v3\.0|Open Parliament Licence|CC BY-SA 4\.0|Source-specific rights; no blanket reuse licence asserted)$/;
    expect(sources.filter((line) => !licence.test(line)).map((line) => /^- \[([^\]]+)\]/.exec(line)?.[1])).toEqual([
      elections.source.publisher,
      "Official council names, and page addresses on this site and its sister sites",
      "Postcode lookup, built on Office for National Statistics postcode data",
    ]);
  });

  it("links no site that is held back from this one", () => {
    expect(text).not.toMatch(/ukfoodhygiene|asylumstats|ukpubliccontracts/);
  });

  it("holds no dash character and no pseudo dash", () => {
    expect(text).not.toMatch(/[\u2010-\u2015\u2212]|&[mn]dash;|&#821[12];/);
    expect(text).not.toMatch(/\S - \S/);
  });

  it("names no person: every run of capitalised words is a known body, title or label", () => {
    // This reads the whole file, whether a word is typed in the route or comes from a pinned
    // record. A personal name is two or more capitalised words or initials with a space between
    // them, so every such run that is not on this reviewed list fails. A full stop ends a run,
    // except after a single initial, so a surname on its own or after a shortened word is not caught.
    const KNOWN = [
      SITE_NAME, "AI DOGE", "Band [A-H]", "Boundaries UK BSC", "CC BY-SA", "City of London", "Council Tax", "East Midlands", "East of England",
      "English Council Compositions", "Exceptional Financial Support", "House of Commons Library", "Local Authority Districts",
      "Local Links Manager", "GOV\\.UK Local Links Manager", "Ministry of Housing, Communities and Local Government", "North East", "North West",
      "Northern Ireland", "Office for National Statistics", "Open Council Data", "Open Government Licence", "Open Parliament Licence",
      "South East", "South West", "UK, England, Wales, Scotland", "UK Elections", "UK Places", "UK School Holiday Dates", "West Midlands", "Yorkshire and the Humber",
    ];
    let rest = text.replace(/https?:\/\/[^\s)]+/g, "");
    for (const known of [...KNOWN].sort((a, b) => b.length - a.length)) rest = rest.replace(new RegExp(`\\b${known}\\b`, "g"), "");
    expect(rest.match(/(?<!\p{L})(?:\p{Lu}\.|\p{Lu}[\p{L}'\u2019-]*)(?:,? +(?:\p{Ll}{2,3} +)?(?:\p{Lu}\.|\p{Lu}[\p{L}'\u2019-]*))+/gu) ?? []).toEqual([]);
    expect(text).not.toMatch(/\b(?:Mr|Mrs|Ms|Miss|Dr|Prof|Sir|Dame|Lord|Lady|Cllr|Councillor)\b/);
  });
});
