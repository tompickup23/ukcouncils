import assert from 'node:assert/strict';
import {readFeed,selectCalendar,validateFeed,sha256} from './calendar-contract.mjs';
const {feed,manifest,bytes}=readFeed('data/school-holidays');
const burnley=selectCalendar(feed,{gss:'E07000117',parentGss:'E10000017'});
assert.equal(burnley.authority.gss,'E10000017');
// Barnsley and Sheffield are held under their former codes; no other council borrows a calendar.
for(const [gss,former] of [['E08000038','E08000016'],['E08000039','E08000019']]) {
 assert.equal(feed.authorities[gss],undefined);
 assert.equal(selectCalendar(feed,{gss,parentGss:null}).authority.gss,former);
}
const both=structuredClone(feed);both.authorities.E08000038={...both.authorities.E08000016,gss:'E08000038'};
assert.equal(selectCalendar(both,{gss:'E08000038',parentGss:null}).authority.gss,'E08000038');
// The dates found wrong on 25 December 2026, as the councils' own pages give them.
const breaks=(gss,parentGss=null)=>selectCalendar(feed,{gss,parentGss}).year.breaks.map(e=>`${e.label} ${e.start} ${e.end}`);
for(const [gss,parentGss,line] of [
 ['E07000078','E10000013','Christmas holidays 2026-12-19 2027-01-03'],
 ['E08000039',null,'Christmas holidays 2026-12-21 2027-01-01'],
 ['E08000038',null,'February half term 2027-02-15 2027-02-19'],
 ['E08000038',null,'Easter holidays 2027-03-26 2027-04-09'],
 ['E07000192','E10000028','February half term 2027-02-15 2027-02-19'],
 ['E08000029',null,'February half term 2027-02-15 2027-02-19'],
 ['E08000029',null,'May half term 2027-05-31 2027-06-04'],
 ['E08000006',null,'Easter holidays 2027-04-03 2027-04-18'],
 ['E08000008',null,'Easter holidays 2027-03-26 2027-04-09'],
 ['E06000063',null,'May half term 2027-05-31 2027-06-04'],
 ['E09000015',null,'May half term 2027-05-31 2027-06-04'],
 ['E06000051',null,'May half term 2027-05-31 2027-06-04'],
]) assert.ok(breaks(gss,parentGss).includes(line),`${gss}: ${line}`);
assert.equal(selectCalendar(feed,{gss:'N09000003',parentGss:null}),null);
assert.equal(selectCalendar(feed,{gss:'E09000010',parentGss:null}),null);
assert.equal(selectCalendar(feed,{gss:'E00000000',parentGss:null}),null);
assert.throws(()=>validateFeed(manifest,Buffer.from('changed')));
const mutated=structuredClone(feed);mutated.authorities.E10000017.publicationHolds.push({academic_year:feed.currentYear});
const raw=Buffer.from(JSON.stringify(mutated));
assert.throws(()=>validateFeed({...manifest,sha256:sha256(raw),bytes:raw.length},raw));
assert.ok(bytes.length>0);console.log('Calendar integrity, hold, advisory, unknown and parent-join tests passed');

assert.equal(feed.authorities.W06000016.url,'https://ukschoolholidaydates.co.uk/wales/rhondda-cynon-taf/');
