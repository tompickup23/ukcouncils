import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { profileTermDates } from "../src/lib/council-profile";

const next = (gss: string, parentGss: string | null, today: string) => {
  const term = profileTermDates({ gss, parentGss } as Parameters<typeof profileTermDates>[0], today);
  return term?.next ? `${term.next.label} ${term.next.start} ${term.next.end}` : null;
};

/** Dates read on the councils' own pages on 25 December 2026: docs/DOSSIER-GATE.md. */
describe("school holiday dates", () => {
  it("passes the snapshot, lookup and corrected date checks", () => {
    expect(execFileSync(process.execPath, ["scripts/test-school-holidays.mjs"], { encoding: "utf8" })).toContain("tests passed");
  });
  it("keeps Gloucestershire and Sheffield on the Christmas holiday until it ends", () => {
    expect(next("E07000083", "E10000013", "2026-12-30")).toBe("Christmas holidays 2026-12-19 2027-01-03");
    expect(next("E08000039", null, "2026-12-30")).toBe("Christmas holidays 2026-12-21 2027-01-01");
  });
  it("moves Staffordshire, Solihull and Barnsley on to the February half term in January", () => {
    for (const [gss, parent] of [["E07000197", "E10000028"], ["E08000029", null], ["E08000038", null]] as const) {
      expect(next(gss, parent, "2027-01-05"), gss).toBe("February half term 2027-02-15 2027-02-19");
    }
  });
});
