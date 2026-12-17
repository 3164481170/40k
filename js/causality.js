import { SYNERGY_RULES } from './data/synergies.js';
import { RELICS } from './data/relics.js';
import { endangered } from './galaxy.js';

const byId=new Map(SYNERGY_RULES.map(r=>[r.id,r]));
const weighted=new Map(SYNERGY_RULES.filter(r=>r.action==='weight').map(r=>[r.targetEventId,r]));
const collapse=['logistics','stability','military','faith'];

export function initCauses(e) {
  e.triggeredSynergyIds??=[];
  e.synergyTurns??={};
  e.eventHistory??={};
  e.flagOrigins??={};
}

export function origin(s,sourceLabel) {
  return {sourceQuarter:s.empire.turn+1,sourceLordName:s.lord.name,sourceLabel};
}

function predecessor(e,kind) {
  return e.deadLordsHistory.findLast(d=>!kind || kind===true || d.key===kind ||
    (kind==='fallen' && d.key.startsWith('fallen_')) ||
    (kind==='collapse' && collapse.includes(d.key)));
}

// 使用替换函数，存档姓名中的 $ 等字符不会被解释为替换指令。
export function narrate(s,file,text) {
  if(!text?.includes('{{')) return text;
  const dead=predecessor(s.empire,byId.get(file?.synergyId)?.requiresDeadLord);
  return text.replace(/{{predecessor(Name|Cause)}}/g,(_,part)=>part==='Name'?
    (dead?.name??'先任高领主'):(dead?.cause??'殉职缘由已由审判庭封存。'));
}

function reading(s,path) {
  const fields=path.split('.');
  const [group,key,zone,metric]=fields;
  if(group==='equipped') return s.lord.equippedRelics.filter(id=>RELICS.get(id)?.category===key).length;
  if(group==='expeditions') return s.empire.expeditions.filter(v=>v.region===key).length;
  if(key==='segmentums' && metric==='crisis') return endangered(s.empire.segmentums[zone]);
  return fields.reduce((v,k)=>v?.[k],s);
}

export function matches(s,r) {
  const e=s.empire;
  if(r.oncePerTimeline && e.triggeredSynergyIds.includes(r.id)) return false;
  if(e.turn-(e.synergyTurns[r.id]??-Infinity)<(r.cooldownQuarters??1)) return false;
  if(r.requiresDeadLord===false && e.deadLordsHistory.length) return false;
  if(r.requiresDeadLord && !predecessor(e,r.requiresDeadLord)) return false;
  if(r.requiredWorldFlags?.some(f=>!e.worldFlags.includes(f))) return false;
  if(r.requiredPersonalFlags?.some(f=>!s.lord.personalFlags.includes(f))) return false;
  if(r.anySourceEvents && !r.anySourceEvents.some(id=>Object.hasOwn(e.eventHistory,id))) return false;
  return Object.entries(r.stateChecks??{}).every(([path,condition])=>{
    const value=reading(s,path);
    if(typeof condition==='boolean') return value===condition;
    return Number.isFinite(value) && value>=(condition.min??-Infinity) && value<=(condition.max??Infinity);
  });
}

function trace(s,r,current) {
  const e=s.empire;
  if(r.requiresDeadLord) {
    const d=predecessor(e,r.requiresDeadLord);
    return {sourceQuarter:d.turn+1,sourceLordName:d.name,sourceLabel:r.label};
  }
  const evidence=[
    ...(r.anySourceEvents??[]).map(id=>e.eventHistory[id]),
    ...[...r.requiredWorldFlags??[],...r.requiredPersonalFlags??[]].map(f=>e.flagOrigins[f])
  ].filter(Boolean).sort((a,b)=>b.sourceQuarter-a.sourceQuarter);
  if(current && evidence.includes(current)) return current;
  return evidence[0]??origin(s,r.label);
}

function activate(s,r,current) {
  const e=s.empire;
  if(!e.triggeredSynergyIds.includes(r.id)) e.triggeredSynergyIds.push(r.id);
  e.synergyTurns[r.id]=e.turn;
  return {synergyId:r.id,causalOrigin:trace(s,r,current)};
}

// 每季最多新排一份联动追报。普通 triggerAfter、机构传票和在途远征独立处理。
export function schedule(s,events,current) {
  const e=s.empire;
  if(SYNERGY_RULES.some(r=>r.action!=='weight' && e.synergyTurns[r.id]===e.turn)) return;
  for(const r of SYNERGY_RULES) {
    if(r.action==='weight' || !matches(s,r)) continue;
    const eventId=r.targetEventId,due=e.turn+r.delayTurns;
    if(events.get(eventId).isCataclysm && due<6) continue;
    if(e.delayedQueue.some(q=>q.eventId===eventId) || s.files.some(f=>f.eventId===eventId)) continue;
    e.delayedQueue.push({eventId,due,...activate(s,r,current),...(r.action==='urgent'?{urgent:true}:{})});
    break;
  }
}

// 只改变已通过资格检查的候选权重。抽中才消耗冷却，不改变随机源的调用次数。
export function drawLinked(s,pool,random) {
  const rules=pool.map(e=>{
    const r=weighted.get(e.eventId);
    return r && matches(s,r)?r:null;
  });
  let roll=random()*rules.reduce((n,r)=>n+(r?.multiplier??1),0);
  let i=0;
  for(;i<pool.length-1;i++) {
    roll-=rules[i]?.multiplier??1;
    if(roll<0) break;
  }
  return {eventId:pool[i].eventId,choice:null,...(rules[i]?activate(s,rules[i]):{})};
}

// 概率分支已落定，再在副本上追加修正。预言圣物与其他时间线看不到隐藏收益。
export function linkedAction(file,action) {
  const r=byId.get(file?.synergyId);
  if(!r) return action;
  const applies=r.bonusChoice===undefined || r.bonusChoice===file.choice;
  const effects={...action.effects};
  if(applies) for(const [k,n] of Object.entries(r.bonusEffects??{})) effects[k]=(effects[k]??0)+n;
  const report=[action.report,'因果关联 · '+r.label,applies && r.reportSuffix].filter(Boolean).join(' · ');
  return {...action,effects,report};
}

// 堕落抹名同时覆盖本任留下的来源快照。时间范围避免误改同名先任。
export function redactOrigins(s,alias) {
  const e=s.empire,firstQuarter=e.turn+2-s.lord.reignQuarters;
  const sources=[...Object.values(e.eventHistory),...Object.values(e.flagOrigins),
    ...[...e.delayedQueue,...e.deferredQueue,...s.files].flatMap(f=>[f.causalOrigin,f.originalOrigin])];
  for(const item of sources) {
    if(item?.sourceQuarter>=firstQuarter && item.sourceLordName===s.lord.name) item.sourceLordName=alias;
  }
}

export function validCauses(s) {
  const e=s.empire,ids=e.triggeredSynergyIds;
  const obj=x=>x && typeof x==='object' && !Array.isArray(x);
  const validOrigin=o=>obj(o) && Number.isSafeInteger(o.sourceQuarter) && o.sourceQuarter>0 &&
    o.sourceQuarter<=e.turn+1 && typeof o.sourceLordName==='string' && typeof o.sourceLabel==='string';
  return Array.isArray(ids) && new Set(ids).size===ids.length && ids.every(id=>byId.has(id)) &&
    obj(e.synergyTurns) && Object.keys(e.synergyTurns).length===ids.length && Object.entries(e.synergyTurns).every(([id,t])=>
      ids.includes(id) && Number.isSafeInteger(t) && t>=0 && t<=e.turn) &&
    [e.eventHistory,e.flagOrigins].every(m=>obj(m) && Object.values(m).every(validOrigin)) &&
    [...e.delayedQueue,...e.deferredQueue,...s.files].every(f=>
      (f.originalOrigin===undefined || validOrigin(f.originalOrigin)) &&
      (f.causalOrigin===undefined || validOrigin(f.causalOrigin)) &&
      (f.synergyId===undefined || (ids.includes(f.synergyId) && byId.get(f.synergyId).targetEventId===f.eventId &&
        f.causalOrigin && !!f.urgent===(byId.get(f.synergyId).action==='urgent'))) &&
      (f.urgent===undefined || (f.urgent===true && f.synergyId)));
}
