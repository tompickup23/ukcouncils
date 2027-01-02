import {readFileSync, existsSync} from 'node:fs';
import {join} from 'node:path';
import {outsideReorganisation} from './held-wording.mjs';
const text = html => html.replace(/<[^>]*>/g,' ').replace(/&#39;|&#x27;/g,"'").replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const panel = html => /<section\b[^>]*\bid="reorganisation"[^>]*>[\s\S]*?<\/section>/.exec(html)?.[0] ?? '';
const literal=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
/**
 * A cited document keeps its publisher's own title, which may hold a spaced hyphen. This removes such a title
 * only where it is the whole text of a link to that document, so the site's own words are still checked.
 */
export function withoutCitedTitles(html,sources) {
  return Object.values(sources).filter(s=>/\x20-\x20/.test(s.title))
    .reduce((out,s)=>out.replace(new RegExp(`(<a href="${literal(s.url)}"[^>]*>)${literal(s.title)}</a>`,'g'),'$1</a>'),html);
}
export const reorganisationSources=root=>JSON.parse(readFileSync(join(root,'data/reorganisation/sources.json'),'utf8'));
export function reorganisationChecks(root,dist) {
  const sources=reorganisationSources(root);
  const data=JSON.parse(readFileSync(join(root,'data/reorganisation/areas.json'),'utf8'));
  const registry=JSON.parse(readFileSync(join(root,'data/registry/councils.json'),'utf8')).councils;
  const tax=JSON.parse(readFileSync(join(root,'data/council-tax/england-2026-27.json'),'utf8')).authorities;
  const failures=[];const check=(ok,message)=>{if(!ok)failures.push(message);};
  const expected=new Map(data.areas.flatMap(a=>a.councils.filter(c=>c.role!=='county').map(c=>[c.gss,a])));
  const counts={areas:data.areas.length,panels:0,absent:0,counties:0,documentsOnly:0,maps:0,rails:0,steps:0,status:{}};
  const built=new Map();
  for(const c of Object.values(registry).filter(c=>tax[c.gss])) {
    const html=readFileSync(join(dist,'councils',c.slug,'index.html'),'utf8');const p=panel(html);built.set(c.slug,{html,p});
    const area=expected.get(c.gss);check(Boolean(p)===Boolean(area),`Panel membership ${c.slug}`);
    if(!p){counts.absent++;continue;}
    counts.panels++;counts.status[area.status]=(counts.status[area.status]??0)+1;
    if(p.includes('data-documents-only'))counts.documentsOnly++;
    counts.maps+=(p.match(/data-area-map(?:[\s=>])/g)??[]).length;
    const rails=(p.match(/class="reorg-rail"/g)??[]).length;
    const steps=(p.match(/data-step=/g)??[]).length;
    counts.rails+=rails;counts.steps+=steps;
    check(rails===(area.documentsOnly?0:1),`Rail presence ${c.slug}`);
    check(steps===(area.documentsOnly?0:5),`Rail steps ${c.slug}`);
    if(area.documentsOnly)check(!/New councils start|Not yet dated/.test(text(html)),`Documents only wording ${c.slug}`);
    check(p.includes(`data-reorganisation-panel="${area.id}"`)&&p.includes(`data-reorganisation-status="${area.status}"`),`Panel identity ${c.slug}`);
    const prose=p.replace(/<p\b[^>]*class="source-line[^\"]*"[^>]*>[\s\S]*?<\/p>/g,'');
    check(!/£|%|population|saving|cost|funding|cancel|scrap|delay|chaos|blow|U-turn/i.test(text(prose)),`Restricted panel wording ${c.slug}`);
    check(!/[\u2013\u2014]|&(?:m|n)dash;|&#821[12];|\x20-\x20/.test(withoutCitedTitles(p,sources)),`Panel house style ${c.slug}`);
    check(!/<script|<astro-island/.test(p),`Static panel ${c.slug}`);
    const drawer = /<details\b[^>]*data-reorganisation-drawer[^>]*>[\s\S]*?<\/details>/.exec(p)?.[0] ?? '';
    check((p.match(/<details\b/g) ?? []).length === 1 && drawer !== '' && !/<details\b[^>]*\bopen(?:[\s=>])/.test(drawer),`Closed evidence drawer ${c.slug}`);
    check(text(/<summary\b[^>]*>([\s\S]*?)<\/summary>/.exec(drawer)?.[1] ?? '') === `Read the reorganisation stages, proposals and area councils for ${tax[c.gss].name}`,`Named evidence summary ${c.slug}`);
    const visible = p.replace(drawer, '');
    check(visible.includes('data-claim="heading"') && visible.includes('data-area-map') && (area.documentsOnly ? visible.includes(`The published documents cover ${area.name}.`) : /data-claim="status/.test(visible)),`Visible panel headline and map ${c.slug}`);
    if(c.slug==='isle-of-wight')check(visible.includes('data-claim="island"'),'Isle of Wight line outside the drawer');
    const members=[...p.matchAll(/data-member="([^"]+)"/g)].map(m=>m[1]).sort();
    check(JSON.stringify(members)===JSON.stringify(area.councils.filter(c=>c.role!=='county').map(c=>c.gss).sort()),`Map membership ${c.slug}`);
  }
  for(const a of data.areas) for(const c of a.councils.filter(c=>c.role==='county')) {
    counts.counties++;const slug=c.name.replace(/ County Council$/,'').toLowerCase().replaceAll(' ','-');
    check(!existsSync(join(dist,'councils',slug,'index.html')),`County page ${slug}`);
  }
  for(const [key,value] of Object.entries({areas:21,panels:184,absent:112,counties:21,documentsOnly:14,maps:184,rails:170,steps:850}))check(counts[key]===value,`Reorganisation ${key}: ${counts[key]}, expected ${value}`);
  check(JSON.stringify(Object.entries(counts.status).sort())===JSON.stringify(Object.entries({order:11,'minded-to':57,'withdrawn-2026-10':91,'withdrawn-2026-09':12,undecided:13}).sort()),'Reorganisation status totals');
  const anchors={elmbridge:['SI 2026/264','1 April 2027','Elmbridge Borough Council','East Surrey Council','wound up and dissolved'],woking:['West Surrey Council','Woking Borough Council','1 April 2027'],cheltenham:['29 October 2026','From 23 November 2026 to 14 December 2026','April 2029'],basildon:['On 10 December 2026 the government said it is minded to implement','the five unitary proposal originally submitted by Basildon Borough Council','From 10 December 2026 to 12 January 2027','April 2029'],winchester:['a 5-unitary model informed by the proposal put forward by Eastleigh Borough Council','seven parish boundary changes','dividing the New Forest district'],oxford:['On 23 November 2026 the government said it is minded to implement','49-parish Greater Oxford geography','The minded to decision of 23 November 2026 replaced the one the government announced on 29 October 2026.'],'west-berkshire':['On 23 November 2026','Ridgeway','was not part of the original invitation'],lewes:['four wards'],burnley:data.areas.find(a=>a.documentsOnly).timeline.map(t=>t.label),'isle-of-wight':['On 10 December 2026 the government said it is minded to implement','From 10 December 2026 to 12 January 2027','No changes have been proposed for the Isle of Wight'],norwich:['7 September 2026',"1 April 2029, the government's stated timetable"],shepway:['Folkestone and Hythe']};
  for(const [slug,needles] of Object.entries(anchors))for(const needle of needles)check(text(built.get(slug)?.p??'').includes(needle),`Reorganisation anchor ${slug}: ${needle}`);
  check(!built.get('birmingham')?.p,'Birmingham panel absent');
  check(!built.get('shepway')?.p.includes('Shepway'),'No registry display name in Kent panel');
  check(!outsideReorganisation(built.get('woking')?.html??'').toLowerCase().includes('abolished'),'Woking abolition outside panel');
  for(const [slug,needles] of Object.entries({elmbridge:['will be abolished on'],cheltenham:['659,000','Not yet dated','minimum of three weeks'],basildon:['7 September 2026','No minded to decision','331,000'],'isle-of-wight':['7 September 2026','No minded to decision','142,000'],'west-berkshire':['265,000'],lewes:['537,000'],burnley:['<q','<blockquote','four unitary']}))for(const needle of needles)check(!built.get(slug)?.p.includes(needle),`Forbidden panel anchor ${slug}: ${needle}`);
  return {counts,failures};
}
