// On its own, with no imports, so the browser specs can load a module that needs the date.
/** Today in Europe/London as YYYY-MM-DD, the date a build selects the next break on. */
export function londonToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
