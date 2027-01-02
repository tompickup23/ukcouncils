import {describe, it, expect} from 'vitest';
import {readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {AUDIT_PATHS, FIRM_NAMES_PATH, INPUT_PATHS, ANSWER_KEYS, ASTERISK_FOOTNOTE, loadAuditCrosswalk, normaliseAuditName, rebuildAuditCrosswalk} from '../scripts/lib/audit-crosswalk.mjs';

const data = loadAuditCrosswalk();
type Json = Record<string, any>;
function fixture(run: (root: string, change: (path: string, mutate: (value: Json) => void, repin?: boolean) => void) => void) {
  const root = mkdtempSync(join(tmpdir(), 'ukc-audit-'));
  try {
    for (const path of [...AUDIT_PATHS, ...INPUT_PATHS]) {
      mkdirSync(dirname(join(root, path)), {recursive: true});
      writeFileSync(join(root, path), readFileSync(path));
    }
    const change = (path: string, mutate: (value: Json) => void, repin = false) => {
      const value = JSON.parse(readFileSync(join(root, path), 'utf8'));
      mutate(value);
      const bytes = JSON.stringify(value);
      writeFileSync(join(root, path), bytes);
      if (repin) {
        const manifest = JSON.parse(readFileSync(join(root, AUDIT_PATHS[0]), 'utf8'));
        const file = [...manifest.files, ...manifest.inputs].find((file: Json) => file.path === path);
        file.sha256 = createHash('sha256').update(bytes).digest('hex');
        writeFileSync(join(root, AUDIT_PATHS[0]), JSON.stringify(manifest));
      }
    };
    run(root, change);
  } finally {rmSync(root, {recursive: true, force: true});}
}

describe('pinned MHCLG identity crosswalk', () => {
  it('reproduces the research and counts unique profiles across repeated cohorts', () => {
    const d = data.dryRun;
    expect(d.profileCount).toBe(296);
    expect([d.sourceLabels, d.sourceRows, d.tier1Labels, d.tier2Labels]).toEqual([120, 150, 69, 51]);
    expect([d.combined.tier1.count, d.combined.tier2.count, d.combined.tier2Additional, d.combined.reached.count]).toEqual([69, 12, 11, 80]);
    expect(d.combined.profilesOnNoList).toHaveLength(216);
    expect(d.unresolvedLabels).toEqual([]);
    expect(d.byTable.map((table: Json) => [table.sourceRows, table.tier1.count, table.tier2.count, table.reached.count, table.profilesOnNoList.length]))
      .toEqual([[67, 45, 6, 51, 245], [50, 30, 2, 32, 264], [33, 14, 5, 19, 277]]);
    expect(d.notBillingProfilesByClass.map((row: Json) => [row.bodyClass, row.labels.length]))
      .toEqual([['county', 4], ['police', 12], ['fire', 6], ['pension-fund', 1], ['combined-authority', 3], ['other', 13]]);
    const reached = new Set(d.combined.reached.profiles);
    expect(d.combined.profilesOnNoList.every((row: Json) => !reached.has(row.gss))).toBe(true);
  });
  it('performs only the three approved normalisations', () => {
    expect(normaliseAuditName('A & B Council')).toBe('a and b');
    expect(normaliseAuditName(' A  Council ')).toBe(' a  council ');
    expect(normaliseAuditName('A Council Council')).toBe('a council');
    expect(normaliseAuditName('Basildon Borough Council *')).toBe('basildon borough council *');
    expect(normaliseAuditName('Bexley London Borough Council')).not.toBe(normaliseAuditName('London Borough of Bexley'));
  });
  it('preserves qualifiers and keeps predecessor and pension identities separate', () => {
    const excluded = data.crosswalk.unassigned;
    expect(excluded.find((row: Json) => row.label.startsWith('London Borough of Merton')).bodyClass).toBe('pension-fund');
    expect(excluded.some((row: Json) => row.label === 'North Yorkshire County Council')).toBe(false);
    expect(excluded.find((row: Json) => row.label === 'Copeland Borough Council').bodyClass).toBe('other');
    const warrington = data.crosswalk.profiles.find((row: Json) => row.gss === 'E06000007')!;
    expect(warrington.labels.map((row: Json) => row.tier).sort()).toEqual([1, 2]);
    expect(data.source.discrepancy).toContain('67 body rows');
    expect(data.source.discrepancy).toContain('68 bodies');
    expect(data.dryRun.rendered).toBe(false);
  });
  it('rejects extra fields even after the file is repinned', () => fixture((root, change) => {
    change(AUDIT_PATHS[2], value => {value.profiles[0].labels[0].auditFirm = 'Excluded field';}, true);
    expect(() => loadAuditCrosswalk(root)).toThrow('Unexpected audit fields');
  }));
  it('rejects values changed without the manifest pin, including after a successful load', () => fixture((root, change) => {
    loadAuditCrosswalk(root);
    change(AUDIT_PATHS[2], value => {value.profiles[0].officialName = 'Changed';});
    expect(() => loadAuditCrosswalk(root)).toThrow('Unpinned audit file');
  }));
  it('rejects duplicate profile codes even after repinning', () => fixture((root, change) => {
    change(AUDIT_PATHS[2], value => {value.profiles.push(value.profiles[0]);}, true);
    expect(() => loadAuditCrosswalk(root)).toThrow('Duplicate profile code');
  }));
  it('rejects duplicate tier 2 assignments before grouping labels into profiles', () => fixture((root, change) => {
    change(AUDIT_PATHS[1], value => {
      const assigned = value.rows.filter((row: Json) => row.decision === 'assigned');
      assigned[1].gss = assigned[0].gss;
    }, true);
    expect(() => rebuildAuditCrosswalk(root)).toThrow('Duplicate profile code');
  }));
  it('rejects a reassigned label that disagrees with the pinned review', () => fixture((root, change) => {
    change(AUDIT_PATHS[2], value => {
      const profiles = value.profiles.filter((profile: Json) => profile.labels.some((row: Json) => row.tier === 2));
      const first = profiles[0].labels.findIndex((row: Json) => row.tier === 2);
      const second = profiles[1].labels.findIndex((row: Json) => row.tier === 2);
      [profiles[0].labels[first], profiles[1].labels[second]] = [profiles[1].labels[second], profiles[0].labels[first]];
    }, true);
    expect(() => loadAuditCrosswalk(root)).toThrow('Audit crosswalk does not reproduce');
  }));
  it('rejects a tier 2 assignment without evidence even after repinning', () => fixture((root, change) => {
    change(AUDIT_PATHS[1], value => {value.rows.find((row: Json) => row.decision === 'assigned').evidence = [];}, true);
    expect(() => loadAuditCrosswalk(root)).toThrow('Missing audit evidence');
    expect(() => rebuildAuditCrosswalk(root)).toThrow('Missing audit evidence');
  }));
  it('rejects missing URL, retrieval date or explanatory evidence', () => {
    for (const key of ['url', 'retrieved', 'quote', 'note']) fixture((root, change) => {
      change(AUDIT_PATHS[1], value => {value.rows[0].evidence[0][key] = '';}, true);
      expect(() => loadAuditCrosswalk(root)).toThrow('Missing audit evidence');
    });
  });
  it('rejects an unpinned file inventory and a changed dry run', () => {
    fixture((root, change) => {
      change(AUDIT_PATHS[0], value => {value.files.pop();});
      expect(() => loadAuditCrosswalk(root)).toThrow('Unexpected audit file inventory');
    });
    fixture((root, change) => {
      change(AUDIT_PATHS[3], value => {value.combined.reached.count++;}, true);
      expect(() => loadAuditCrosswalk(root)).toThrow('Audit dry run does not reproduce');
    });
  });
  it('stops if a registry identity changes the tier 1 count', () => fixture((root, change) => {
    const gss = data.dryRun.combined.tier1.profiles[0];
    change(INPUT_PATHS[2], value => {value.councils[gss].officialName = 'Unmatched identity';}, true);
    expect(() => rebuildAuditCrosswalk(root)).toThrow('Tier 1 count changed; stop and report');
  }));
  it('stops instead of choosing an ambiguous tier 1 identity', () => fixture((root, change) => {
    const gss = data.dryRun.combined.tier1.profiles[0];
    const other = data.dryRun.combined.profilesOnNoList[0].gss;
    change(INPUT_PATHS[2], value => {value.councils[other].officialName = value.councils[gss].officialName;}, true);
    expect(() => rebuildAuditCrosswalk(root)).toThrow('Ambiguous tier 1 identity; stop and report');
  }));
  it('rebuilds derived files byte for byte from the pinned inputs and review', () => fixture(root => {
    rebuildAuditCrosswalk(root);
    for (const path of AUDIT_PATHS) expect(readFileSync(join(root, path), 'utf8')).toBe(readFileSync(path, 'utf8'));
  }));
});

describe('pinned MHCLG answers through the crosswalk', () => {
  const values = data.values;
  const research = JSON.parse(readFileSync(INPUT_PATHS[0], 'utf8'));
  it('holds one entry for each crosswalk row and table, with answers exactly as printed', () => {
    expect(values.profiles.map((row: Json) => row.gss)).toEqual(data.crosswalk.profiles.map((row: Json) => row.gss));
    expect(values.profiles).toHaveLength(80);
    expect(data.valuesDryRun.byTable.map((table: Json) => table.profilesWithLines)).toEqual([51, 32, 19]);
    expect(data.valuesDryRun.profilesByTableCount.map((row: Json) => row.profiles)).toEqual([60, 18, 2]);
    for (const profile of values.profiles) for (const entry of profile.entries) {
      const table = research.tables[values.tables.findIndex((item: Json) => item.backstop === entry.backstop)];
      const printed = table.rows[entry.row];
      expect(printed[0]).toBe(entry.label);
      expect(ANSWER_KEYS.map(key => entry.answers[key])).toEqual(printed.slice(1));
    }
    expect(values.tables.map((table: Json) => table.questions.opinionDelivered)).toEqual([
      'All audit opinions delivered by 13 December 2024?', 'Audit opinion delivered by 28 February 2025?', 'Audit opinion delivered by 27 February 2026?']);
  });
  it('changes only the 21 reviewed rows since the edition of 26 March 2026, and no identity', () => {
    const previous = JSON.parse(readFileSync('data/audit/values-2026-11-20.json', 'utf8'));
    const rows = (value: Json) => value.profiles.flatMap((profile: Json) => profile.entries.map((entry: Json) => ({gss: profile.gss, ...entry})));
    const before = rows(previous), after = rows(values);
    const identity = ({gss, backstop, row, label, asterisk}: Json) => ({gss, backstop, row, label, asterisk});
    expect(after.map(identity)).toEqual(before.map(identity));
    const changed = after.flatMap((entry: Json, index: number) => {
      const old = before[index].answers;
      const keys = ANSWER_KEYS.filter(key => entry.answers[key] !== old[key]);
      return keys.length ? [[entry.label, entry.backstop, ...keys.map(key => `${old[key]} > ${entry.answers[key]}`)].join(' | ')] : [];
    });
    expect(changed.sort()).toEqual([
      'Bromsgrove District Council | 2025-02-28 | n/a > 06/08/26 | no > yes',
      'Cheltenham Borough Council | 2026-02-27 | n/a > 10/06/26 | no > yes',
      'Cumberland Council | 2025-02-28 | n/a > 13/03/26 | no > yes',
      'Cumberland Council | 2026-02-27 | n/a > 13/03/26 | no > yes',
      'Gloucester City Council | 2024-12-13 | yes > no',
      'Gloucester City Council | 2025-02-28 | n/a > 23/04/26 | no > yes',
      'Gloucester City Council | 2026-02-27 | n/a > 05/08/26 | no > yes',
      'Guildford Borough Council | 2024-12-13 | Yes > yes',
      'Lancaster City Council | 2025-02-28 | n/a > 18/03/26 | no > yes',
      'Lancaster City Council | 2026-02-27 | n/a > 08/05/26 | no > yes',
      'North West Leicestershire District Council | 2025-02-28 | n/a > 12/03/26 | no > yes',
      'North West Leicestershire District Council | 2026-02-27 | n/a > 12/03/26 | no > yes',
      'Norwich City Council | 2026-02-27 | n/a > 23/03/26 | no > yes',
      'Nottingham City Council | 2026-02-27 | n/a > 15/04/26 | no > yes',
      'Redditch Borough Council | 2025-02-28 | n/a > 06/08/26 | no > yes',
      'Runnymede Borough Council * | 2026-02-27 | n/a > 20/03/26 | no > yes',
      'Sheffield City Council | 2026-02-27 | n/a > 27/03/26 | no > yes',
      'Stoke-on-Trent City Council | 2026-02-27 | n/a > 26/03/26 | no > yes',
      'Thanet District Council | 2024-12-13 | n/a > 27/07/26 | no > yes',
      'Uttlesford District Council | 2024-12-13 | yes > no',
      'Woking Borough Council * | 2026-02-27 | No > no',
    ]);
    expect(values.footnote.printed).toBe(previous.footnote.printed);
    const undated = (tables: Json[]) => tables.map(table => ({...table, questions: {...table.questions, opinionPublished: null}}));
    expect(undated(values.tables)).toEqual(undated(previous.tables));
    for (const table of values.tables) expect(table.questions.opinionPublished.replace(/\s+/g, ' ')).toMatch(/published as of 4 November 2026\?$/);
    const previousReview = JSON.parse(readFileSync('data/audit/review-2026-11-20.json', 'utf8'));
    expect(data.review.rows).toEqual(previousReview.rows);
  });
  it('never carries the appointed audit firm column or a firm name', () => {
    const named = JSON.parse(readFileSync(FIRM_NAMES_PATH, 'utf8'));
    const firms = new Set(named.tables.slice(1).flatMap((table: Json) => table.rows.map((row: string[]) => row[2])));
    expect(firms.has('Appointed audit firm')).toBe(true);
    for (const path of [INPUT_PATHS[0], AUDIT_PATHS[4], AUDIT_PATHS[5]]) {
      const text = readFileSync(path, 'utf8');
      for (const firm of firms) if (firm !== 'Appointed audit firm') expect(text.includes(firm as string), `${path}: ${firm}`).toBe(false);
      expect(text).not.toMatch(/\bLLP\b|auditFirm|appointed auditor/i);
    }
  });
  it('pins the asterisk footnote as printed and applies it only to the four starred labels', () => {
    expect(values.footnote).toEqual(ASTERISK_FOOTNOTE);
    expect(values.footnote.printed.startsWith('*These bodies')).toBe(true);
    const starred = values.profiles.flatMap((profile: Json) => profile.entries.filter((entry: Json) => entry.asterisk).map((entry: Json) => entry.label));
    expect(starred.sort()).toEqual(['Basildon Borough Council *', 'Runnymede Borough Council *', 'Warrington Borough Council *', 'Woking Borough Council *']);
  });
  it('keeps predecessor and pension rows off the present councils', () => {
    const codes = values.profiles.map((row: Json) => row.gss);
    const northYorkshire = values.profiles.find((row: Json) => row.gss === 'E06000065')!;
    expect(northYorkshire.entries).toEqual([{
      backstop: '2024-12-13', row: 44, label: 'North Yorkshire County Council', asterisk: false,
      answers: {draftAccounts: research.tables[0].rows[44][1], opinionDelivered: research.tables[0].rows[44][2],
        dateDelivered: research.tables[0].rows[44][3], opinionPublished: research.tables[0].rows[44][4]},
    }]);
    const identity = data.crosswalk.profiles.find((row: Json) => row.gss === 'E06000065')!;
    expect(identity.labels[0].tier).toBe(2);
    expect(identity.labels[0].evidence.map((item: Json) => item.url)).toEqual([
      'https://www.legislation.gov.uk/uksi/2022/328/made', 'https://edemocracy.northyorks.gov.uk/mgAi.aspx?ID=11268']);
    expect(codes).not.toContain('E09000024');
    const cumberland = values.profiles.find((row: Json) => row.gss === 'E06000063')!;
    expect(cumberland.entries.map((entry: Json) => [entry.backstop, entry.label])).toEqual([['2025-02-28', 'Cumberland Council'], ['2026-02-27', 'Cumberland Council']]);
  });
  it('rejects a value for a profile without a crosswalk row, even after repinning', () => fixture((root, change) => {
    change(AUDIT_PATHS[4], value => {value.profiles.push({...value.profiles[0], gss: 'E07000117', officialName: 'Burnley Borough Council'});}, true);
    expect(() => loadAuditCrosswalk(root)).toThrow('Audit value for a profile without a crosswalk row');
  }));
  it('rejects unexpected fields at every level, including a firm field, after repinning', () => {
    for (const target of ['root', 'footnote', 'table', 'questions', 'profile', 'entry', 'answers']) fixture((root, change) => {
      change(AUDIT_PATHS[4], value => {
        const entry = value.profiles[0].entries[0];
        const obj = {root: value, footnote: value.footnote, table: value.tables[0], questions: value.tables[0].questions,
          profile: value.profiles[0], entry, answers: entry.answers}[target]!;
        obj.appointedAuditFirm = 'Excluded field';
      }, true);
      expect(() => loadAuditCrosswalk(root), target).toThrow('Unexpected audit fields');
    });
  });
  it('rejects an altered answer, footnote or asterisk, and an unpinned values file', () => {
    fixture((root, change) => {
      change(AUDIT_PATHS[4], value => {value.profiles[0].entries[0].answers.opinionPublished = 'changed';}, true);
      expect(() => loadAuditCrosswalk(root)).toThrow('Audit values do not reproduce');
    });
    fixture((root, change) => {
      change(AUDIT_PATHS[4], value => {value.footnote.printed = 'Changed footnote';}, true);
      expect(() => loadAuditCrosswalk(root)).toThrow('Audit footnote differs');
    });
    fixture((root, change) => {
      change(AUDIT_PATHS[4], value => {value.profiles[0].entries[0].asterisk = true;}, true);
      expect(() => loadAuditCrosswalk(root)).toThrow();
    });
    fixture((root, change) => {
      change(AUDIT_PATHS[4], value => {value.profiles[0].entries[0].answers.draftAccounts = 'no';});
      expect(() => loadAuditCrosswalk(root)).toThrow('Unpinned audit file');
    });
    fixture((root, change) => {
      change(AUDIT_PATHS[5], value => {value.byTable[0].profilesWithLines++;}, true);
      expect(() => loadAuditCrosswalk(root)).toThrow('Audit values dry run does not reproduce');
    });
  });
});
