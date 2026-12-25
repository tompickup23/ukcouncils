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
import { CONTACT_EMAIL, DEFAULT_DESCRIPTION, FOOTER_LINKS, NAV_GROUPS, SITE_NAME, absoluteUrl, type NavItem } from "../lib/site";
import { loadSpending } from "../lib/spending";

/**
 * /llms.txt, in the llmstxt.org shape: a title, a one paragraph summary, then
 * lists of links. Copied from the pattern on UK Council Tax and built from site
 * data, so the page list follows NAV_GROUPS and the source and licence lines
 * follow the pinned records in data/ with no second copy to fall out of step.
 *
 * It carries no figure. Source titles, licence names and page labels are read
 * from data, and tests/llms.test.ts fails if a digit is ever typed here (the
 * utf8 encoding name aside). It is a text file, not a page, so it is not in
 * STATIC_PATHS and not in the sitemap.
 */

interface Named {
  publisher: string;
  title: string;
  url: string;
  licence?: string;
}

const functionsLicence = (JSON.parse(readFileSync(join(process.cwd(), "data", "services", "functions.json"), "utf8")) as { licence: string }).licence;

/** The main sources behind the figures. The full catalogue is the sources page. */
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
    { publisher: elections.source.publisher, title: "Council election register", url: "https://ukelections.co.uk/" },
    { publisher: spending.publisher, title: "Council spending summaries", url: spending.summaries.url },
    { publisher: "UK School Holiday Dates", title: "School term dates, each cited to the authority that published them", url: "https://ukschoolholidaydates.co.uk/" },
    { publisher: "UK Places", title: "Council names and web addresses", url: loadRegistry().source.spine },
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
    `> ${DEFAULT_DESCRIPTION}`,
    "",
    `${SITE_NAME} is an independent reference site. It is not a council or government service. It has one page for each council in England that bills council tax, and answers questions about that council from official published records. Council tax charges are area figures from the official tables, not the bill for an address; a parish or town council precept can change the bill for a particular address.`,
    "",
    `Canonical site: ${absoluteUrl("/")}. Sitemap: ${absoluteUrl("/sitemap.xml")}. Method: ${absoluteUrl("/methodology/")}.`,
  ];
  if (CONTACT_EMAIL) lines.push("", `Contact and corrections: ${CONTACT_EMAIL} (see ${absoluteUrl("/corrections/")}).`);

  lines.push(
    "",
    "## Rules the site follows",
    "",
    "- Every figure is read from a published source, with its source and date directly under it.",
    "- Nothing is estimated. A missing figure is left out with a reason, never shown as zero.",
    "- One council tax band is never derived from another, a county figure is never apportioned to a district, and no figure is carried forward from an earlier year.",
    "- Councils are compared only within the same class and the same complete official year.",
    "- Calculated changes are labelled as calculated.",
    "- No person is named.",
    "- The site states what a record says, not why a council acted.",
    "",
    "## Council pages",
    "",
    link("Every council", "/councils/", "the list of council profiles, by region"),
    link("Council index", "/council-index.json", "machine readable list of the same councils, with name, class, region and profile address"),
    `- Council profile address: ${absoluteUrl("/councils/")} followed by the slug in the council index and a closing slash`,
  );

  // The header's groups, then every footer page not already listed, each address
  // once. Band and region pages are families of their own below.
  const bands = BANDS.map((band) => ({ href: bandPath(band), label: `Band ${band}` }));
  const regions = REGIONS.map((region) => ({ href: regionPath(region), label: region }));
  const listed = new Set<string>(["/councils/", ...bands.map((item) => item.href)]);
  const groups: { label: string; items: Pick<NavItem, "href" | "label">[] }[] = [...NAV_GROUPS, { label: "Reference", items: FOOTER_LINKS }];
  for (const group of groups) {
    const items = group.items.filter((item) => !listed.has(item.href));
    if (!items.length) continue;
    lines.push("", `## ${group.label}`, "");
    for (const item of items) {
      listed.add(item.href);
      lines.push(link(item.label, item.href));
    }
  }
  for (const family of [{ label: "Council tax by band", items: bands }, { label: "Council tax by region", items: regions }]) {
    lines.push("", `## ${family.label}`, "", ...family.items.map((item) => link(item.label, item.href)));
  }

  lines.push("", "## Sources and licences", "", `The full catalogue, with tables, dates and files, is at ${absoluteUrl("/sources/")}.`, "");
  for (const source of sources()) {
    lines.push(`- [${source.title}](${source.url}): ${source.publisher}${source.licence ? `. ${source.licence}` : ""}`);
  }
  return `${lines.join("\n")}\n`;
}

export const GET: APIRoute = () =>
  new Response(llmsText(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
