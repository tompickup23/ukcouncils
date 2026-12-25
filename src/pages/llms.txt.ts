import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { APIRoute } from "astro";
import { auditStatus } from "../lib/audit";
import { boundarySource } from "../lib/boundaries";
import { budget } from "../lib/budget";
import { collection } from "../lib/collection";
import { composition } from "../lib/composition";
import { functionsSource } from "../lib/council-functions";
import { BANDS, YEARS, loadYear } from "../lib/council-tax";
import { efs } from "../lib/efs";
import { elections } from "../lib/elections";
import { localLinks } from "../lib/local-links";
import { REGIONS, bandPath, regionPath } from "../lib/paths";
import { population } from "../lib/population";
import { loadRegistry } from "../lib/registry";
import { calendarLicence } from "../lib/school-holidays";
import { CONTACT_EMAIL, FOOTER_LINKS, NAV_GROUPS, NEXT_YEAR_PATH, SITE_NAME, absoluteUrl, type NavItem } from "../lib/site";
import { SPENDING_LICENCE, loadSpending } from "../lib/spending";

/**
 * /llms.txt, in the llmstxt.org shape: a title, a summary, the rules under a
 * third level heading, then second level sections, each a list of links with an
 * optional short paragraph above it. Copied from the pattern on UK Council Tax.
 * The page list follows NAV_GROUPS. Source titles and licences come from the
 * pinned records where a record holds them. The rest is typed here: the summary, the
 * opening paragraph, the rules, the notes on links and licences and the other
 * source lines. The AI DOGE licence is typed in src/lib/spending.ts.
 *
 * It carries no figure: tests/llms.test.ts fails if a digit is ever typed here
 * (the utf8 encoding name aside). It is a text file, not a page, so it is not in
 * STATIC_PATHS and not in the sitemap.
 */

interface Named {
  publisher: string;
  title: string;
  url: string;
  licence?: string;
}

const functionsLicence = (JSON.parse(readFileSync(join(process.cwd(), "data", "services", "functions.json"), "utf8")) as { licence: string }).licence;

/** The main sources behind the figures. The sources page has the rest. */
function sources(): Named[] {
  const spending = loadSpending().source;
  const all: Named[] = [
    ...YEARS.map((year) => loadYear(year).source),
    ...Object.values(budget.sources),
    collection.source,
    population.source,
    { publisher: efs.publisher, title: "Exceptional Financial Support for local authorities", url: efs.collection, licence: efs.licence },
    auditStatus.source,
    { publisher: composition.source.publisher, title: composition.source.title, url: composition.source.url, licence: composition.source.licence },
    { ...functionsSource(), licence: functionsLicence },
    { publisher: localLinks.source.name, title: "Links to services provided by local authorities", url: localLinks.source.url, licence: localLinks.source.licence },
    boundarySource,
    { publisher: `${elections.source.title}, the source of next election years`, title: elections.source.publisher, url: "https://ukelections.co.uk/" },
    { publisher: spending.publisher, title: "Council spending summaries", url: spending.summaries.url, licence: SPENDING_LICENCE },
    { publisher: "UK School Holiday Dates", title: "School term dates, each with its source", url: "https://ukschoolholidaydates.co.uk/", licence: calendarLicence },
    { publisher: "UK Places", title: "Official council names, and page addresses on this site and its sister sites", url: loadRegistry().source.spine },
    { publisher: "postcodes.io", title: "Postcode lookup, built on Office for National Statistics postcode data", url: "https://postcodes.io/" },
  ];
  const seen = new Set<string>();
  return all.filter(({ title }) => !seen.has(title) && Boolean(seen.add(title)));
}

export function llmsText(): string {
  const link = (label: string, path: string, note = "") => `- [${label}](${absoluteUrl(path)})${note ? `: ${note}` : ""}`;
  const lines = [
    `# ${SITE_NAME}`,
    "",
    "> Council tax by band and how much it changed for every council in England that sends council tax bills, from the official MHCLG tables, each figure with its source and date.",
    "",
    `${SITE_NAME} is an independent reference site. It is not a council or government service. It has one page for each council in England that bills council tax, and answers questions about that council from published records, each named with its source. Seats by party, and political control where a single party is named, come from ${composition.source.publisher}, a third party compiler, not an official council return. Council tax charges are area figures from the official tables, except where a page says it is showing a council's own share or an average by class of authority. None of these is the bill for an address; a parish or town council precept can change the bill for a particular address.`,
    "",
    `Canonical site: ${absoluteUrl("/")}. Sitemap: ${absoluteUrl("/sitemap.xml")}. Method: ${absoluteUrl("/methodology/")}.`,
  ];
  if (CONTACT_EMAIL) lines.push("", `Contact and corrections: ${CONTACT_EMAIL} (see ${absoluteUrl("/corrections/")}).`);

  lines.push(
    "",
    "### Rules the site follows",
    "",
    "- Figures are read from published sources, or worked out from published figures by simple arithmetic. The source and date are printed with them.",
    "- The site makes no estimates of its own. Resident numbers are the official mid-year estimates.",
    "- A missing figure is left out or marked n/a, never shown as zero. In the council budget tables a zero the council returned is left out or marked n/a in the same way.",
    "- One council tax band is never derived from another, a county figure is never apportioned to a district, and no figure is carried forward from an earlier year.",
    "- The compare page puts only councils of the same type side by side, for the same band and the same official year. London boroughs and the City of London count as one type there.",
    "- Changes the site calculates are labelled as calculated on the page.",
    "- No person is named.",
    "- The site states what a record says, not why a council acted.",
    "",
    "## Council pages",
    "",
    link("Every council", "/councils/", "the list of council profiles, with the region of each"),
    link("Council index", "/council-index.json", "machine readable list of the same councils, with name, class, region, slug and the address of each profile"),
  );

  // The header's groups, then every footer page not already listed, each address
  // once. Band and region pages are families of their own below.
  const bands = BANDS.map((band) => ({ href: bandPath(band), label: `Band ${band}` }));
  const regions = REGIONS.map((region) => ({ href: regionPath(region), label: region }));
  const listed = new Set<string>(["/councils/", ...[...bands, ...regions].map((item) => item.href)]);
  const groups: { label: string; items: (Pick<NavItem, "href" | "label"> & { desc?: string })[] }[] = [...NAV_GROUPS, { label: "Reference", items: FOOTER_LINKS }];
  for (const group of groups) {
    const items = group.items.filter((item) => !listed.has(item.href));
    if (!items.length) continue;
    lines.push("", `## ${group.label}`, "");
    for (const item of items) {
      listed.add(item.href);
      // The menu's own words say that the next year has no figures yet.
      lines.push(link(item.label, item.href, item.href === NEXT_YEAR_PATH ? item.desc : ""));
    }
  }
  for (const family of [{ label: "Council tax by band", items: bands }, { label: "Council tax by region", items: regions }]) {
    lines.push("", `## ${family.label}`, "", ...family.items.map((item) => link(item.label, item.href)));
  }

  lines.push("", "## Sources and licences", "", `The main sources behind the figures are listed here. The sources page lists more, with tables, dates and files: ${absoluteUrl("/sources/")}. Where no licence is printed, this site has not recorded one, so check with the source.`, "");
  for (const source of sources()) {
    lines.push(`- [${source.title}](${source.url}): ${source.publisher}${source.licence ? `. ${source.licence}` : ""}`);
  }
  return `${lines.join("\n")}\n`;
}

export const GET: APIRoute = () =>
  new Response(llmsText(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
