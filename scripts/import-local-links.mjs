import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { fetchPinnedJson, verifyPinnedHash } from './lib/pinned-json.mjs';
export const LINKS_COMMIT = '861f7100ddfdb38c9cc94fc40cf8050e8f760663';
export const LINKS_HASH = '2f5fe752864582404eb68d017c01912165aa109df891284753ab2b64b3fd4152';
export async function importLocalLinks(inputFile) {
  const file = 'src/data/local-links.json';
  let input;
  if (inputFile) {
    const bytes = readFileSync(resolve(inputFile));
    verifyPinnedHash(bytes, LINKS_HASH, 'Local Links');
    input = JSON.parse(bytes.toString('utf8'));
  } else {
    input = await fetchPinnedJson(`https://raw.githubusercontent.com/tompickup23/ukplaces/${LINKS_COMMIT}/${file}`, LINKS_HASH, 'Local Links');
  }
  const registry = JSON.parse(readFileSync(resolve(process.cwd(), 'data/registry/councils.json'), 'utf8')).councils;
  const current = JSON.parse(readFileSync(resolve(process.cwd(), 'data/council-tax/england-2026-27.json'), 'utf8')).authorities;
  const councils = {};
  for (const {gss} of Object.values(registry).filter(c => current[c.gss])) {
    const row = input.places[gss];
    assert(row, `missing Local Links record ${gss}`);
    const links = {};
    for (const key of ['councilTax', 'bins']) {
      if (!row.links[key]) continue;
      assert(/^https?:\/\//.test(row.links[key]));
      links[key] = row.links[key];
    }
    if (Object.keys(links).length) councils[gss] = links;
  }
  assert.equal(Object.keys(councils).length, 269);
  assert.equal(Object.values(councils).filter(c => c.councilTax).length, 263);
  assert.equal(Object.values(councils).filter(c => c.bins).length, 217);
  const output = {source: input.source, checkedOn: input.checkedOn, services: input.services, via: {publisher: 'UK Places', file, commit: LINKS_COMMIT, sha256: LINKS_HASH}, councils};
  writeFileSync(resolve(process.cwd(), 'data/links/local-links.json'), JSON.stringify(output, null, 2) + '\n');
  console.log('Imported Local Links for 269 councils: 263 tax links and 217 bin links.');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await importLocalLinks(process.argv[2]);
