import { join } from "node:path";
import { readFeed, selectCalendar } from "../../scripts/calendar-contract.mjs";
const { feed } = readFeed(join(process.cwd(), "data/school-holidays"));
/** The licence line the pinned year records carry, each different one once. */
export const calendarLicence = [
 ...new Set(Object.values(feed.authorities).flatMap((row: any) => Object.values(row.years).map((year: any) => year.licence as string))),
].join("; ").replace(/\.$/, "");
export function calendarFor(place: { gss: string; parentGss: string | null }) {
 return selectCalendar(feed, place);
}
