import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {withoutCitedTitles} from '../scripts/lib/reorganisation-checks.mjs';
import {panelView, templates, windowState, reorganisationFor, reorganisationData, reorganisationSources, validateReorganisation} from '../src/lib/reorganisation';
describe('the sourced panel loader', () => {
  it('joins 184 pages and omits counties and councils outside the programme', () => {
    const councils = reorganisationData.areas.flatMap(a => a.councils);
    expect(councils.filter(c => reorganisationFor(c.gss))).toHaveLength(184);
    expect(councils.filter(c => c.role === 'county').every(c => reorganisationFor(c.gss) === null)).toBe(true);
    expect(reorganisationFor('E08000025')).toBeNull();
  });
  it('rejects unsupported sources and figures at load', () => {
    for (const value of [{source:'missing'}, {quote:'659000'}, {label:'Transition funding'}, {quote:'a\u2014b'}]) {
      expect(() => validateReorganisation(value,reorganisationSources)).toThrow();
    }
  });
  it('pins the four L1 feeds', () => {
    expect(reorganisationSources.L1.files).toHaveLength(4);
    expect(new Set(reorganisationSources.L1.files!.map(f => f.sha256)).size).toBe(4);
    for(const file of reorganisationSources.L1.files!) expect(createHash('sha256').update(readFileSync(file.file)).digest('hex')).toBe(file.sha256);
  });
});

it('gives every minded to order quotation the permitted subject', () => {
  for (const area of reorganisationData.areas.filter(a => a.mindedTo)) {
    const view = panelView(area.councils.find(c => c.role !== 'county')!.gss)!;
    expect(view.orderRequirement).toMatchObject({
      text: templates.neededOrderLead, quote: templates.neededOrder,
      source: area.mindedTo!.source, page: area.mindedTo!.statutoryPage,
    });
    expect(`${view.orderRequirement!.text} ${view.orderRequirement!.quote}.`)
      .toBe('Any change would need to be provided for in a structural changes order.');
  }
});

it('omits the rail for every documents only council and keeps the other rails', () => {
  for (const area of reorganisationData.areas) {
    for (const council of area.councils.filter(c => c.role !== 'county')) {
      expect(panelView(council.gss)!.rail).toHaveLength(area.documentsOnly ? 0 : 5);
    }
  }
});

it('takes the order absence date from the legislation.gov.uk check date', () => {
  const checked = reorganisationData.ordersChecked;
  try {
    reorganisationData.ordersChecked = '2026-11-10';
    expect(panelView('E07000078')!.rail.find(step => step.step === 'order')!.text)
      .toBe('None made by 10 November 2026');
    expect(panelView('E07000217')!.rail.find(step => step.step === 'order')!.text).toBe('Made');
    expect(panelView('E07000117')!.rail).toEqual([]);
  } finally {
    reorganisationData.ordersChecked = checked;
  }
});

it('keeps the same words either side of the closing date and moves only the marker', () => {
  expect(windowState('2027-01-12','2027-01-12')).toBe('current');
  expect(windowState('2027-01-12','2027-01-13')).toBe('done');
  for (const gss of ['E07000066', 'E06000046']) {
    const open = panelView(gss,'2027-01-12')!, closed = panelView(gss,'2027-01-13')!;
    const words = (view: typeof open) => [...view.status,...view.rail].map(c => `${c.text} ${c.quote ?? ''}`);
    expect(words(open)).toEqual(words(closed));
    expect(open.rail.find(s => s.step === 'window')).toMatchObject({text:'From 10 December 2026 to 12 January 2027',state:'current'});
    expect(closed.rail.find(s => s.step === 'window')!.state).toBe('done');
  }
});

it('prints the Isle of Wight line beside the decision and the whole Hampshire sentence', () => {
  const lead = (gss: string) => panelView(gss)!.status.filter(c => c.lead).map(c => c.key);
  expect(lead('E06000046')).toEqual(['status','island']);
  expect(lead('E07000094')).toEqual(['status']);
  expect(panelView('E06000046')!.status[1]).toMatchObject({quote:templates.island,also:[{source:'S21',page:1}]});
  expect(panelView('E07000094')!.status[0].quote).toMatch(/^a 5-unitary model .* historic identity$/);
});

it('cites each page that says the letter is not a final decision', () => {
  const pages = Object.fromEntries(reorganisationData.areas.filter(a => a.mindedTo).map(a => {
    const c = panelView(a.councils.find(m => m.role !== 'county')!.gss)!.status.find(s => s.key === 'statutory')!;
    return [c.source, c.pages ?? [c.page]];
  }));
  expect(pages).toEqual({S6:[9,10],S7:[6],S8:[14,15],S9:[6,7],S10:[6,7],S20:[9,10],S21:[13]});
});

it('exempts a spaced hyphen only in a cited title that links to its own document', () => {
  const spaced = /\x20-\x20/;
  const cited = Object.values(reorganisationSources).filter(s => spaced.test(s.title));
  expect(cited.map(s => s.id)).toEqual(['S23:worcestershire']);
  const {title,url} = cited[0];
  const check = (html: string) => spaced.test(withoutCitedTitles(html,reorganisationSources));
  expect(check(`<a href="${url}">${title}</a>`)).toBe(false);
  expect(check(`<a href="${url}" data-astro-cid-x>${title}</a>`)).toBe(false);
  expect(check(`<p>${title}</p>`)).toBe(true);
  expect(check(`<a href="/other/">${title}</a>`)).toBe(true);
  expect(check(`<a href="${url}">${title}</a> our words\x20-\x20here`)).toBe(true);
});

it('dates the Oxfordshire decision by the letter that replaced the first one', () => {
  for (const gss of ['E07000178','E06000037']) {
    const view = panelView(gss)!;
    expect(view.status[0]).toMatchObject({text:'On 23 November 2026 the government said it is minded to implement',pages:[1,2],also:[{source:'S24'}]});
    expect(view.status[0].quote).toMatch(/^the three-unitary option .* on the basis of the intended 49-parish Greater Oxford geography$/);
    expect(view.status[1]).toMatchObject({text:'The minded to decision of 23 November 2026 replaced the one the government announced on 29 October 2026.',page:2});
    expect(view.rail.find(s => s.step === 'minded-to')!.date).toBe('2026-11-23');
  }
  const others = reorganisationData.areas.filter(a => a.mindedTo?.replaces).map(a => a.id);
  expect(others).toEqual(['oxfordshire']);
});
