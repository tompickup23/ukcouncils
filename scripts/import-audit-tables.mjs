// Manual import only: node scripts/import-audit-tables.mjs <saved GOV.UK Content API response>
// Writes the table file the audit loader pins. The appointed audit firm column is dropped
// here, before anything is written, so no firm name enters data/audit/.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {parse, walkSync, ELEMENT_NODE, TEXT_NODE} from 'ultrahtml';
import {auditFirmNames} from './lib/audit-checks.mjs';
import {ASTERISK_FOOTNOTE, FIRM_COLUMN, INPUT_PATHS, SOURCE_TABLES} from './lib/audit-crosswalk.mjs';

const RETRIEVED = '2027-01-02';
const EDITION = '2026-11-30';
const CUT_OFF = '2026-11-04';
const CUT_OFF_PRINTED = '4 November 2026';

const bytes = readFileSync(resolve(process.argv[2]));
const page = JSON.parse(bytes);
assert.equal(page.public_updated_at.slice(0, 10), EDITION, 'A different edition; review it before importing');

const entities = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', ndash: '\u2013'};
const decode = value => value.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (_, dec, hex, name) =>
  dec ? String.fromCodePoint(Number(dec)) : hex ? String.fromCodePoint(parseInt(hex, 16)) : entities[name] ?? assert.fail(`Unknown entity ${name}`));
const text = node => node.type === TEXT_NODE ? decode(node.value) : (node.children ?? []).map(text).join('');
const elements = (node, names) => {
  const found = [];
  walkSync(node, child => {if (child.type === ELEMENT_NODE && names.includes(child.name)) found.push(child);});
  return found;
};
// The one dash in these tables, in the Merton pension fund label, becomes "to" between
// double spaces, as in the November 2026 research file, so the printed label still joins.
const cell = node => text(node).trim().replaceAll(' \u2013 ', '  to  ');

const document = parse(page.details.body);
const tables = elements(document, ['table']).slice(1).map((table, index) => {
  const rows = elements(table, ['tr']).map(row => elements(row, ['th', 'td']).map(cell));
  assert(rows.every(row => row.length === 6) && rows[0][0] === 'Name of body' && rows[0][2] === FIRM_COLUMN, 'Table shape changed');
  assert(rows[0][5].replace(/\s+/g, ' ').endsWith(`published as of ${CUT_OFF_PRINTED}?`), 'Cut-off date differs from the column heading');
  assert.equal(rows.length-1, SOURCE_TABLES[index].bodyRows, 'Row count changed');
  // The guard that keeps firm names off pages knows only the names it has been given.
  for (const row of rows.slice(1)) assert(auditFirmNames().includes(row[2]) || row[2].startsWith('No appointed auditor'), `Firm name unknown to the page guard: ${row[0]}`);
  return {...SOURCE_TABLES[index], rows: rows.map(row => row.filter((_, column) => column !== 2))};
});
assert.equal(tables.length, 3);
assert(elements(document, ['p']).some(node => text(node).trim() === ASTERISK_FOOTNOTE.printed), 'Footnote changed');

const value = {
  publisher: 'Ministry of Housing, Communities and Local Government',
  title: page.title,
  url: `https://www.gov.uk${page.base_path}`,
  original_sha256: createHash('sha256').update(bytes).digest('hex'),
  published_or_updated: EDITION,
  data_cut_off: CUT_OFF,
  retrieved: RETRIEVED,
  licence: 'Open Government Licence v3.0',
  licence_url: 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/',
  transformation: 'The three body tables only, from the GOV.UK Content API response whose hash is given. One column, naming a firm for each body, is left out. In the Merton pension fund label the original dash is represented by two spaces, to, two spaces. Cells are otherwise as printed.',
  tables,
};
const json = `${JSON.stringify(value, null, 2)}\n`;
assert(!/[\u2013\u2014]|\bLLP\b/.test(json), 'Dash or firm name in the table file');
writeFileSync(resolve(process.cwd(), INPUT_PATHS[0]), json);
console.log(`${INPUT_PATHS[0]} ${createHash('sha256').update(json).digest('hex')}`);
