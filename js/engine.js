import { initDocket, postpone, returnDeferred, pendingHearing, summon, validDocket } from './docket.js';
export { canDefer, pendingHearing } from './docket.js';
import { initCauses, validCauses, redactOrigins, drawLinked, linkedAction, origin, schedule, narrate } from './causality.js';
import { sectFlag } from './data/factions.js';
import { RELICS } from './data/relics.js';
import { collection, saveCollection, validSlots, gifts, grant, powers, ward, terminal } from './vault.js';
import { arrivals, receive, validFleet, RETURNS } from './expeditions.js';
import { readings, changes, record } from './receipts.js';
import { era, decay, throne } from './era.js';
export { equip } from './vault.js';
import { launch as dispatch } from './expeditions.js';
import { ARCHIVE_KEY, readArchive, validArchive, migrateArchive, award } from './archive.js';
import { galaxy, validGalaxy, changeDefense, defenseDelta, quarterBalance, rotateGalaxy } from './galaxy.js';
import { reinforce as support } from './galaxy.js';

export function launch(s,...args) {
  if(!dispatch(s,...args)) return false;
  award(s);
  return true;
}

export function reinforce(s,...args) {
  if(!support(s,...args)) return false;
  award(s);
  return true;
}
import { BASE_EVENTS, CHAIN_EVENTS, INTERVENTIONS } from './data/events.js';
import { GLOBAL_EDICTS } from './data/edicts.js';
import { ENDINGS, assessment } from './data/endings.js';
import { BASELINE, nominees, originOf } from './data/origins.js';

import { mind, validMind, updateMind, mindEnding, allowed, SCANDAL_FLAG, SCANDAL_COST, ERASED } from './warp.js';
import { offices, drawRoutine, routineMap, validOffices, updateOffices, mandatory, projected, LEAK } from './bureau.js';

export const EVENTS = new Map([...BASE_EVENTS, ...CHAIN_EVENTS, ...INTERVENTIONS].map(e => [e.eventId, e]));
const newGifts=(s,known)=>s.unlockedRelicIds.slice(known).map(id=>RELICS.get(id).name).join('、');
const chainIds = new Set(CHAIN_EVENTS.map(e=>e.eventId));
export const SAVE_KEY = 'terra.cogitator.v1';
export const KEYS = ['logistics','stability','military','faith'];
export const date = turn => String(Math.floor(turn/4)+1).padStart(3,'0')+'.M42 · 第'+(turn%4+1)+'季度';

export function eligible(e, {empire,lord}) {
  if(e.isCataclysm && empire.turn<6) return false;
  return !(e.excludedWorldFlags || []).some(f => empire.worldFlags.includes(f)) &&
    (e.requiredWorldFlags || []).every(f => empire.worldFlags.includes(f)) &&
    (e.requiredPersonalFlags || []).every(f => lord.personalFlags.includes(f)) &&
    Object.entries(e.conditions || {}).every(([key,{min=0,max=100}]) =>
      lord.stats[key] >= min && lord.stats[key] <= max);
}

function draw(s, random) {
  const {empire,lord} = s;
  empire.delayedQueue.sort((a,b)=>Number(!!b.urgent)-Number(!!a.urgent) || a.due-b.due);
  const files = arrivals(empire);
  for(const urgent of mandatory(empire)) {
    if(files.length<3) files.push(urgent);
    else empire.backlash=true; // 两船同季归港且禁军到场，刺客庭保留下季优先权。
  }
  returnDeferred(s,files);
  const drawn = id => files.some(f=>f.eventId===id);
  empire.delayedQueue = empire.delayedQueue.filter(entry=>{
    const {eventId,due}=entry;
    if (due > empire.turn || files.length >= 3 || drawn(eventId)) return true;
    files.push({...entry,choice:null});
    return false;
  });
  // 返航、机构传票、追报优先。每季至多额外抽一次主危机，不改变三个席位。
  const eligibleBase = BASE_EVENTS.filter(e=>!drawn(e.eventId) && eligible(e,s));
  const ordinary = eligibleBase.filter(e=>!e.isCataclysm);
  const crises = eligibleBase.filter(e=>e.isCataclysm);
  function pick(deck,keep) {
    let pool=deck.filter(e=>!lord.seenBaseEventIds.includes(e.eventId));
    if(!pool.length) {
      // 两种公文各自洗牌。保留最近读过的卷宗，避免一类抽完让另一类提前重抽。
      const ids=new Set(deck.map(e=>e.eventId));
      const recent=lord.seenBaseEventIds.filter(id=>ids.has(id)).slice(-keep);
      if(recent.length===ids.size) recent.shift();
      lord.seenBaseEventIds=lord.seenBaseEventIds.filter(id=>!ids.has(id) || recent.includes(id));
      pool=deck.filter(e=>!recent.includes(e.eventId) && !drawn(e.eventId));
    }
    const file=drawLinked(s,pool,random);
    files.push(file);
    lord.seenBaseEventIds.push(file.eventId);
  }
  if(files.length<3 && crises.length && !files.some(f=>EVENTS.get(f.eventId).isCataclysm) &&
      random()<era(empire.turn).crisisChance) pick(crises,4);
  while(files.length<3) pick(ordinary,12);
  s.files = files;
  drawRoutine(s,random);
}

export function startingStats(origin) {
  const {modifiers} = originOf(origin);
  return Object.fromEntries(KEYS.map(k=>[k,BASELINE+modifiers[k]]));
}

function appoint(person,stats) {
  return {...person, ...mind(), warpQuarters:0, equippedRelics:[], stats, reignQuarters:1, personalFlags:[], seenBaseEventIds:[]};
}

export function newGame(random=Math.random,known=[],archive) {
  const s = {
    version:7, archive:readArchive(archive), unlockedRelicIds:collection(known), heirRelics:[],
    empire:{...galaxy(),...offices(),exterminatus:0,throneStability:80,expeditions:[],turn:0, worldFlags:[], delayedQueue:[], log:[], cooldowns:{}, deadLordsHistory:[]},
    lord:appoint(nominees(1,random)[0],Object.fromEntries(KEYS.map(k=>[k,50]))),
    orders:[], edict:null, ending:null, candidates:[]
  };
  initCauses(s.empire);
  initDocket(s.empire);
  draw(s, random);
  award(s);
  return s;
}

function fall(s,key,random) {
  const {empire,lord} = s;
  s.ending = key;
  s.heirRelics=[...lord.equippedRelics];
  for (const f of s.files) {
    if (f.choice!==null) continue;
    if (f.eventId==='bureau_evt_vigil') empire.summons=true;
    if (f.eventId==='bureau_evt_blacklist') empire.backlash=true;
  }
  const record = {
    name:lord.name, office:originOf(lord.origin).title, reignQuarters:lord.reignQuarters,
    turn:empire.turn, key, ...ENDINGS[key]
  };
  if (record.god) {
    record.name=ERASED;
    redactOrigins(s,ERASED);
    if (!empire.worldFlags.includes(SCANDAL_FLAG)) empire.worldFlags.push(SCANDAL_FLAG);
  }
  empire.deadLordsHistory.push(record);
  if(s.archive) s.archive.martyrs++;
  empire.log.unshift({turn:empire.turn, orders:[...s.orders, record.name+' 殉职 · '+record.title]});
  // 已送达但未签批的追报仍须由下任处置，保留原到期次序。
  const pending = s.files.filter(f=>f.choice===null && !f.deferCount && chainIds.has(f.eventId));
  for(const {choice,...file} of s.files) {
    if(choice===null && file.deferCount) empire.deferredQueue.push(file);
  }
  empire.delayedQueue.unshift(...pending.map(({choice,...f})=>({...f,due:f.due??empire.turn})));
  s.candidates = nominees(3,random);
}

function closeWorld(s) {
  const {empire}=s;
  empire.backlog=projected(s);
  empire.throneStability=throne(empire.throneStability-decay(s));
  const pressure=era(empire.turn).pressure;
  if(pressure) for(const z of Object.values(empire.segmentums)) changeDefense(z,-pressure);
}

function doom(empire) {
  return !empire.throneStability?'night':!empire.segmentums.solar.stability?'ruin':null;
}

function checkEnding(s,random,settled,fatalEnding) {
  const {lord,empire}=s;
  const key=fatalEnding ?? mindEnding(lord) ?? KEYS.find(k=>lord.stats[k]===0);
  // 中途殉职也跨过本季，全局衰减须且仅须结算一次。
  if(key && !settled && !doom(empire)) closeWorld(s);
  const end=doom(empire);
  if(end) {
    s.ending=end;
    empire.log.unshift({turn:empire.turn,orders:[...s.orders,end==='night'?'泰拉永夜 · 星炬熄灭':'太阳星域沦陷 · 帝国覆灭']});
  } else if(key) fall(s,key,random);
}

function apply(s, action, random, region) {
  const {empire,lord} = s;
  for (const [key,delta] of Object.entries(action.effects)) {
    lord.stats[key] = Math.max(0, Math.min(100, lord.stats[key]+delta));
  }
  empire.worldFlags = [...new Set([...empire.worldFlags,...(action.worldFlags || [])])];
  lord.personalFlags = [...new Set([...lord.personalFlags,...(action.personalFlags || [])])];
  updateOffices(empire,action);
  updateMind(lord,action);
  if(action.exterminatus) empire.exterminatus++;
  if(lord.corruption<75) lord.warpQuarters=0;
  if(action.throneDelta) empire.throneStability=throne(empire.throneStability+action.throneDelta);
  if(action.levy) {
    const pool=Object.values(empire.segmentums);
    for(let i=0;i<2;i++) changeDefense(pool.splice(Math.floor(random()*pool.length),1)[0],-10);
  }
  if(action.grantRelicId) grant(s,action.grantRelicId);
  gifts(s);
  if (region) changeDefense(empire.segmentums[region],defenseDelta(action.effects));
}

// 通过资格和重复批示检查后才抽签。分支覆盖同名字段，保留共用的积压等成本。
function outcome(action,random) {
  const pool=action.randomOutcomes;
  if(!pool) return action;
  let roll=random()*pool.reduce((sum,o)=>sum+o.weight,0);
  for(const branch of pool) {
    roll-=branch.weight;
    if(roll<0) return {...action,...branch};
  }
  return {...action,...pool.at(-1)};
}

// 先截取实际差额，再处理季度损失和殉职归档，避免把换季成本算进批示。
function resolve(s,action,order,random,file,event) {
  action=linkedAction(file,outcome(action,random));
  const region=file?.region??event?.segmentum;
  if(event?.grantRelicId && !action.grantRelicId) action={...action,grantRelicId:event.grantRelicId};
  const before=readings(s), known=s.unlockedRelicIds.length;
  const e=s.empire,queued=e.delayedQueue.length;
  apply(s,ward(s.lord,action),random,region);
  const source=origin(s,action.label??action.title);
  if(event) e.eventHistory[event.eventId]=source;
  const flags=[...action.worldFlags??[],...action.personalFlags??[]];
  if(action.sect) flags.push(sectFlag(action.sect));
  for(const flag of flags) e.flagOrigins[flag]=source;
  if(action.triggerAfter) {
    const {eventId,delayTurns}=action.triggerAfter;
    e.delayedQueue.push({eventId,due:e.turn+delayTurns});
  }
  // 焚化炉经 updateOffices 写入的灰烬追报同样需要来源。
  for(const entry of e.delayedQueue.slice(queued)) entry.causalOrigin=source;
  if(file?.region) receive(s,file);
  const delta=changes(s,before,known);
  const verdict=typeof event?.isForgery==='boolean'?(event.isForgery?'伪造瞒报':'真实急报'):'';
  const report=[verdict,narrate(s,file,action.report)].filter(Boolean).join(' · ');
  record(s,file,order,region,report?report+' · '+delta:delta,event?.title);
  s.lastDecision=file?.eventId??null;
  checkEnding(s,random,false,action.fatalEnding);
  if(!terminal(s)) schedule(s,EVENTS,source);
  if(file && s.files.includes(file)) summon(s,file,action,random);
  award(s,{throne:before.throne});
}

export function defer(s,id) {
  const file=s.files.find(f=>f.eventId===id);
  if(!postpone(s,file,EVENTS.get(id))) return false;
  schedule(s,EVENTS);
  award(s);
  return true;
}

export function decide(s, id, index, random=Math.random) {
  const hearing=pendingHearing(s);
  if(hearing && id!==hearing.eventId) return false;
  const file = s.files.find(f => f.eventId === id);
  const e = EVENTS.get(id);
  if (s.ending || !file || file.choice !== null || !Number.isInteger(index) || !e.choices[index]) return false;
  const action = e.choices[index];
  if (!allowed(s,action)) return false;
  if(RETURNS.includes(id) && !s.empire.expeditions.some(v=>v.eventId===id && v.region===file.region && v.due<=s.empire.turn)) return false;
  file.choice = index;
  // 固化当时的署名和批示，后续修改事件文案不改变已封存的日志。
  const order=e.legendCharacter
    ? {kind:'legend',eventId:id,name:e.legendCharacter.name,title:e.title,decision:action.label}
    : e.title+' · '+action.label;
  resolve(s,action,order,random,file,e);
  return true;
}

export function expedite(s,id,index,random=Math.random) {
  const file=s.routines.find(f=>f.eventId===id);
  const e=routineMap.get(id);
  if (s.ending || !file || file.choice!==null || !Number.isInteger(index) || !e.choices[index]) return false;
  file.choice=index;
  const action=e.choices[index];
  resolve(s,action,'速批 · '+e.title+' · '+action.label,random,file,e);
  return true;
}

export const remaining = ({empire},id) => Math.max(0,(empire.cooldowns[id] || 0)-empire.turn);
export function enact(s,id,random=Math.random) {
  const edict = GLOBAL_EDICTS.find(e => e.id === id);
  if (!edict || s.ending || s.edict || remaining(s,id)) return false;
  s.edict = id;
  s.empire.cooldowns[id] = s.empire.turn + edict.cooldown;
  resolve(s,edict,'颁令 · '+edict.title,random);
  return true;
}

function nextQuarter(s,random) {
  s.lastDecision=null;
  s.orders = [];
  s.edict = null;
  s.empire.turn++;
  rotateGalaxy(s.empire,random);
  draw(s, random);
}

export const ready = s => !s.ending && s.files.every(f=>f.choice !== null);
export function advance(s, random=Math.random) {
  if (!ready(s)) return false;
  const {empire,lord} = s;
  s.lastDecision=null;
  const passive=powers(lord);
  closeWorld(s);
  const {logistics,military}=quarterBalance(empire);
  const effects = {logistics,military};
  if (logistics || military) s.orders.push('星域结算 · 后勤 '+(logistics>0?'+':'')+logistics+'，军力 '+military);
  const gazeDelta = {};
  if (empire.backlog>80) {
    s.orders.push('积案溃堤 · 四项支柱各减 '+LEAK);
    for (const k of KEYS) effects[k]=(effects[k]??0)-LEAK;
    gazeDelta.nurgle=5;
  }
  if (lord.scandalQuarters>0) {
    lord.scandalQuarters--;
    effects.stability=(effects.stability??0)-SCANDAL_COST;
    s.orders.push('前任堕落丑闻 · 稳固 −'+SCANDAL_COST);
  }
  // 同一季度的持续损失合并判定，避免重复殉职。
  for(const [k,n] of Object.entries(passive.stats)) effects[k]=(effects[k]??0)+n;
  const known=s.unlockedRelicIds.length;
  apply(s,{effects,gazeDelta,favor:passive.favor,corruptionDelta:passive.corruption+era(empire.turn).corruption},random);
  if(known<s.unlockedRelicIds.length) s.orders.push('派系献礼 · '+newGifts(s,known));
  checkEnding(s,random,true);
  if(!terminal(s)) schedule(s,EVENTS);
  if (s.ending) { award(s); return true; }
  if(lord.corruption>=75) lord.warpQuarters++;
  const key = originOf(lord.origin).bonus;
  lord.stats[key] = Math.min(100,lord.stats[key]+1);
  empire.log.unshift({turn:empire.turn, orders:s.orders, review:empire.turn%4===3 ? assessment(lord.stats) : null});
  lord.reignQuarters++;
  nextQuarter(s,random);
  award(s,{sealed:true});
  return true;
}

export function succeed(s,index,random=Math.random) {
  if (!s.ending || terminal(s) || !Number.isInteger(index) || !s.candidates[index]) return false;
  schedule(s,EVENTS);
  const person = s.candidates[index];
  const favor={...originOf(person.origin).ties};
  if (s.ending==='treason') {
    for (const k of ['custodes','inquisition']) favor[k]=(favor[k]??0)-10;
  }
  updateOffices(s.empire,{favor});
  const known=s.unlockedRelicIds.length;
  gifts(s);
  const inherited=s.heirRelics;
  s.lord = appoint(person,startingStats(person.origin));
  s.lord.equippedRelics=inherited;
  s.heirRelics=[];
  if (ENDINGS[s.ending].god && s.empire.worldFlags.includes(SCANDAL_FLAG)) s.lord.scandalQuarters=3;
  s.candidates = [];
  s.ending = null;
  nextQuarter(s,random);
  const orders=[originOf(person.origin).title+' · '+person.name+' 接掌印玺'];
  if(known<s.unlockedRelicIds.length) orders.push('派系献礼 · '+newGifts(s,known));
  s.empire.log.unshift({turn:s.empire.turn,orders});
  award(s);
  return true;
}

// 保留旧键，首次正常渲染时以 version:7 覆盖原单槽，硬重置后不会复活旧档。
function migrateLegacy(old) {
  const {turn,flags,queue,log,cooldowns,stats,recent,files,orders,edict,ending} = old;
  const lord = appoint(nominees(1,Math.random)[0],stats);
  lord.reignQuarters = turn+1;
  lord.seenBaseEventIds = recent.filter(id=>!chainIds.has(id));
  const s = {
    version:2, empire:{turn,worldFlags:flags,delayedQueue:queue,log,cooldowns,deadLordsHistory:[]},
    lord,files,orders,edict,ending,candidates:[]
  };
  if (ending) fall(s,ending,Math.random);
  return s;
}

function migrate(raw) {
  const s = raw.version===undefined ? migrateLegacy(raw) : raw;
  if (s.version===2) {
    Object.assign(s.empire,offices());
    drawRoutine(s,Math.random);
    s.version=3;
  }
  if (s.version===3) {
    Object.assign(s.lord,mind());
    s.version=4;
  }
  if (s.version===4) {
    Object.assign(s.empire,galaxy());
    // V1.4 的历史记录保存了人物名与批示快照。只改署名和改称的选项。
    for(const orders of [s.orders,...s.empire.log.map(row=>row.orders)]) {
      for(const item of orders) {
        if (item?.kind!=='legend') continue;
        const event=EVENTS.get(item.eventId);
        if(event?.legendCharacter) item.name=event.legendCharacter.name;
        if(item.eventId==='legend_evt_vigil_4' && item.decision==='封存调查，驱逐巡察使')
          item.decision=event.choices[1].label;
      }
    }
    s.version=5;
  }
  if (s.version===5) {
    Object.assign(s.empire,{throneStability:80,expeditions:[]});
    s.lord.equippedRelics=[];
    s.heirRelics=[];
    s.version=6;
  }
  initCauses(s.empire);
  initDocket(s.empire);
  s.unlockedRelicIds=collection(s.unlockedRelicIds);
  gifts(s);
  if(s.version===6) {
    migrateArchive(s);
    s.version=7;
  } else {
    s.archive=readArchive(s.archive);
    award(s);
  }
  return s;
}

// 无需伪造支柱归零。仅接受末次批示确实可能造成且已记入本季殉职录的死因。
function directDeath(s) {
  const last=s.empire.deadLordsHistory.at(-1);
  if(!s.ending || last?.turn!==s.empire.turn || last.key!==s.ending) return;
  const event=EVENTS.get(s.lastDecision);
  if(!event?.isCataclysm) return;
  const file=s.files.find(f=>f.eventId===s.lastDecision);
  const action=event.choices[file?.choice];
  if(action?.fatalEnding===s.ending || action?.randomOutcomes?.some(o=>o.fatalEnding===s.ending))
    return s.ending;
}

export function valid(s) {
  const {empire,lord,files,candidates,ending} = s;
  const person = p=>typeof p.name==='string' && originOf(p.origin);
  const dead = empire.deadLordsHistory;
  const end=doom(empire);
  return s.version===7 && validArchive(s.archive) && validCauses(s) &&
    [empire.exterminatus,lord.warpQuarters].every(n=>Number.isSafeInteger(n) && n>=0) &&
    validSlots(s,lord.equippedRelics) && validSlots(s,s.heirRelics) &&
    validFleet(empire) && Number.isInteger(empire.throneStability) && throne(empire.throneStability)===empire.throneStability &&
    validGalaxy(empire) && validMind(lord) && validOffices(s) && Number.isInteger(empire.turn) && empire.turn>=0 &&
    person(lord) && Number.isInteger(lord.reignQuarters) && lord.reignQuarters>0 &&
    KEYS.every(k=>Number.isInteger(lord.stats[k]) && lord.stats[k]>=0 && lord.stats[k]<=100) &&
    Array.isArray(files) && validDocket(s,EVENTS) && files.every(f=>EVENTS.has(f.eventId) &&
      (f.choice===null || f.choice==='deferred' || (Number.isInteger(f.choice) && EVENTS.get(f.eventId).choices[f.choice]))) &&
    empire.delayedQueue.every(q=>chainIds.has(q.eventId) && Number.isInteger(q.due)) && empire.cooldowns &&
    [s.orders,empire.worldFlags,lord.personalFlags,lord.seenBaseEventIds,dead,candidates].every(Array.isArray) &&
    empire.log.every(l=>Array.isArray(l.orders)) &&
    ending===(end ?? directDeath(s) ?? mindEnding(lord) ?? KEYS.find(k=>!lord.stats[k]) ?? null) &&
    (!ending || end || dead.at(-1)?.key===ending) &&
    candidates.length===(ending && !end?3:0) && candidates.every(person) &&
    new Set(candidates.map(p=>p.origin)).size===candidates.length;
}

export function save(s) {
  try {
    saveCollection(s);
    localStorage.setItem(ARCHIVE_KEY,JSON.stringify(s.archive));
    localStorage.setItem(SAVE_KEY,JSON.stringify(s));
    return true;
  } catch { return false; }
}
export function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (raw) {
      const s = migrate(raw);
      if (valid(s)) return s;
    }
  } catch { /* 禁止存储或旧卷宗损坏时仍允许游玩。 */ }
  return newGame();
}
