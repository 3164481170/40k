import { BASE_EVENTS, CHAIN_EVENTS, INTERVENTIONS, FOLLOW_UPS } from './data/events.js';
import { origin } from './causality.js';

const ordinary=new Set([...BASE_EVENTS,...CHAIN_EVENTS]
  .filter(e=>!e.isCataclysm && e.canDefer!==false).map(e=>e.eventId));
const hearings=new Set(INTERVENTIONS.filter(e=>e.isInterrogation).map(e=>e.eventId));
const compulsory=new Set(INTERVENTIONS.filter(e=>!e.isInterrogation).map(e=>e.eventId));
export const pendingHearing=s=>s.files.find(f=>f.hearingDepth && f.choice===null);

export function initDocket(empire) {
  empire.deferredQueue??=[];
}

export function canDefer(s,file) {
  return !s.ending && file?.choice===null && ordinary.has(file.eventId) && !file.urgent &&
    !pendingHearing(s) && !s.files.some(f=>f.choice==='deferred');
}

export function postpone(s,file,event) {
  if(!canDefer(s,file)) return false;
  const e=s.empire,old=e.backlog;
  e.backlog=Math.min(100,old+10);
  const count=(file.deferCount??0)+1;
  const {choice,result,spoiled,...entry}=file;
  const from=origin(s,'搁置自第 '+(e.turn+1)+' 季');
  if(!file.deferCount && file.causalOrigin) entry.originalOrigin=file.causalOrigin;
  e.deferredQueue.push({...entry,due:e.turn+1,deferCount:count,causalOrigin:from});
  file.deferCount=count;
  file.choice='deferred';
  file.result='搁置延议 · 积压 +'+(e.backlog-old)+' · 下季重呈';
  s.orders.push(event.title+' · '+file.result);
  s.lastDecision=null;
  return true;
}

// 已退回的旧卷若遇换届仍须送达。恶化仅在同一次延议首次重呈时收取。
export function returnDeferred(s,files) {
  const e=s.empire;
  e.deferredQueue=e.deferredQueue.filter(entry=>{
    if(entry.due>e.turn) return true;
    if(entry.deferCount>1 && !entry.spoiled) {
      const old=e.council.administratum;
      e.council.administratum=Math.max(0,old-5);
      entry.spoiled=true;
      s.orders.push('压下的旧账终于腐烂 · '+entry.causalOrigin.sourceLabel+' · 内政 −'+(old-e.council.administratum));
    }
    files.push({...entry,choice:null});
    return false;
  });
}

export function summon(s,file,action,random) {
  const depth=file.hearingDepth??0;
  if(s.ending || depth>=2) return;
  const link=action.immediateFollowUp??FOLLOW_UPS[file.eventId]?.[file.choice];
  if(!link) return;
  const {eventId,chance=1}=typeof link==='string'?{eventId:link}:link;
  if(!hearings.has(eventId) || s.files.some(f=>f.eventId===eventId)) return;
  if(chance<1 && random()>=chance) return;
  s.files.splice(s.files.indexOf(file)+1,0,{eventId,choice:null,hearingDepth:depth+1});
}

export function validDocket(s,events) {
  const {files,empire:e}=s,q=e.deferredQueue;
  const count=n=>Number.isSafeInteger(n) && n>0;
  const unique=list=>new Set(list.map(f=>f.eventId)).size===list.length;
  if(!Array.isArray(q) || !unique(q) || !unique(files) || q.some(f=>!ordinary.has(f.eventId) ||
    !count(f.deferCount) || !count(f.due) || f.due>e.turn+1 || !f.causalOrigin ||
    f.urgent || f.region || f.hearingDepth || f.choice!==undefined)) return false;
  let base=0,forced=0,waiting=0,deferred=0;
  for(const [i,f] of files.entries()) {
    if(f.deferCount!==undefined && (!count(f.deferCount) || !ordinary.has(f.eventId))) return false;
    if(f.choice==='deferred') {
      if(++deferred>1 || f.urgent || !q.some(v=>v.eventId===f.eventId && v.due===e.turn+1 &&
        v.deferCount===f.deferCount)) return false;
    }
    if(!hearings.has(f.eventId)) {
      if(f.hearingDepth!==undefined) return false;
      base++;
      if(compulsory.has(f.eventId) || f.deferCount) forced++;
      continue;
    }
    const prev=files[i-1],action=events.get(prev?.eventId)?.choices[prev?.choice];
    if(!action || f.hearingDepth!==(prev.hearingDepth??0)+1 || f.hearingDepth>2) return false;
    const links=[FOLLOW_UPS[prev.eventId]?.[prev.choice],action.immediateFollowUp,
      ...action.randomOutcomes?.map(o=>o.immediateFollowUp)??[]];
    if(!links.some(link=>(link?.eventId??link)===f.eventId)) return false;
    if(f.choice===null) waiting++;
  }
  return waiting<=1 && (base===3 || (base>3 && base===forced));
}
