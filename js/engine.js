import { galaxy, validGalaxy, changeDefense, defenseDelta, quarterBalance, rotateGalaxy, readings, queueReport } from './galaxy.js';
export { reinforce } from './galaxy.js';
import { BASE_EVENTS, CHAIN_EVENTS, INTERVENTIONS } from './data/events.js';
import { GLOBAL_EDICTS } from './data/edicts.js';
import { ENDINGS, assessment } from './data/endings.js';
import { BASELINE, nominees, originOf } from './data/origins.js';

import { mind, validMind, updateMind, mindEnding, allowed, SCANDAL_FLAG, SCANDAL_COST, ERASED } from './warp.js';
import { offices, drawRoutine, routineMap, validOffices, updateOffices, mandatory, projected, LEAK } from './bureau.js';

export const EVENTS = new Map([...BASE_EVENTS, ...CHAIN_EVENTS, ...INTERVENTIONS].map(e => [e.eventId, e]));
const chainIds = new Set(CHAIN_EVENTS.map(e=>e.eventId));
export const SAVE_KEY = 'terra.cogitator.v1';
export const KEYS = ['logistics','stability','military','faith'];
export const date = turn => String(Math.floor(turn/4)+1).padStart(3,'0')+'.M42 · 第'+(turn%4+1)+'季度';

export function eligible(e, {empire,lord}) {
  return !(e.excludedWorldFlags || []).some(f => empire.worldFlags.includes(f)) &&
    (e.requiredWorldFlags || []).every(f => empire.worldFlags.includes(f)) &&
    (e.requiredPersonalFlags || []).every(f => lord.personalFlags.includes(f)) &&
    Object.entries(e.conditions || {}).every(([key,{min=0,max=100}]) =>
      lord.stats[key] >= min && lord.stats[key] <= max);
}

function draw(s, random) {
  const {empire,lord} = s;
  empire.delayedQueue.sort((a,b) => a.due-b.due);
  const files = mandatory(empire);
  const drawn = id => files.some(f=>f.eventId===id);
  empire.delayedQueue = empire.delayedQueue.filter(({eventId,due}) => {
    if (due > empire.turn || files.length === 3 || drawn(eventId)) return true;
    files.push({eventId,due,choice:null});
    return false;
  });
  const eligibleBase = BASE_EVENTS.filter(e=>eligible(e,s));
  while (files.length < 3) {
    let pool = eligibleBase.filter(e=>!lord.seenBaseEventIds.includes(e.eventId));
    if (!pool.length) {
      // 一轮用尽再洗牌，保留最近十二份以避免跨轮立刻重抽。
      lord.seenBaseEventIds = lord.seenBaseEventIds.slice(-12);
      pool = eligibleBase.filter(e=>!lord.seenBaseEventIds.includes(e.eventId) && !drawn(e.eventId));
    }
    const {eventId} = pool[Math.floor(random()*pool.length)];
    files.push({eventId,choice:null});
    lord.seenBaseEventIds.push(eventId);
  }
  s.files = files;
  drawRoutine(s,random);
}

export function startingStats(origin) {
  const {modifiers} = originOf(origin);
  return Object.fromEntries(KEYS.map(k=>[k,BASELINE+modifiers[k]]));
}

function appoint(person,stats) {
  return {...person, ...mind(), stats, reignQuarters:1, personalFlags:[], seenBaseEventIds:[]};
}

export function newGame(random=Math.random) {
  const s = {
    version:5,
    empire:{...galaxy(),...offices(),turn:0, worldFlags:[], delayedQueue:[], log:[], cooldowns:{}, deadLordsHistory:[]},
    lord:appoint(nominees(1,random)[0],Object.fromEntries(KEYS.map(k=>[k,50]))),
    orders:[], edict:null, ending:null, candidates:[]
  };
  draw(s, random);
  return s;
}

function fall(s,key,random,settled=false) {
  const {empire,lord} = s;
  s.ending = key;
  // 不可把已经结算积压的季度再收一次费用。
  if (!settled) empire.backlog=projected(s);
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
    if (!empire.worldFlags.includes(SCANDAL_FLAG)) empire.worldFlags.push(SCANDAL_FLAG);
  }
  empire.deadLordsHistory.push(record);
  empire.log.unshift({turn:empire.turn, orders:[...s.orders, record.name+' 殉职 · '+record.title]});
  // 已送达但未签批的追报仍须由下任处置，保留原到期次序。
  const pending = s.files.filter(f=>f.choice===null && chainIds.has(f.eventId));
  empire.delayedQueue.unshift(...pending.map(f=>({eventId:f.eventId,due:f.due ?? empire.turn})));
  s.candidates = nominees(3,random);
}

function apply(s, action, random, settled=false, region) {
  const {empire,lord} = s;
  for (const [key,delta] of Object.entries(action.effects)) {
    lord.stats[key] = Math.max(0, Math.min(100, lord.stats[key]+delta));
  }
  empire.worldFlags = [...new Set([...empire.worldFlags,...(action.worldFlags || [])])];
  lord.personalFlags = [...new Set([...lord.personalFlags,...(action.personalFlags || [])])];
  updateOffices(empire,action);
  updateMind(lord,action);
  if (action.triggerAfter) {
    const {eventId, delayTurns} = action.triggerAfter;
    empire.delayedQueue.push({eventId, due:empire.turn+delayTurns});
  }
  if (region) changeDefense(empire.segmentums[region],defenseDelta(action.effects));
  if (!empire.segmentums.solar.stability) {
    s.ending='ruin';
    empire.log.unshift({turn:empire.turn,orders:[...s.orders,'太阳星域沦陷 · 帝国覆灭']});
    return;
  }
  const key = mindEnding(lord) ?? KEYS.find(k=>lord.stats[k]===0);
  if (key) fall(s,key,random,settled);
}

export function decide(s, id, index, random=Math.random) {
  const file = s.files.find(f => f.eventId === id);
  const e = EVENTS.get(id);
  if (s.ending || !file || file.choice !== null || !Number.isInteger(index) || !e.choices[index]) return false;
  const action = e.choices[index];
  if (!allowed(s,action)) return false;
  file.choice = index;
  // 固化当时的署名和批示，后续修改事件文案不改变已封存的日志。
  const order=e.legendCharacter
    ? {kind:'legend',eventId:id,name:e.legendCharacter.name,title:e.title,decision:action.label}
    : e.title+' · '+action.label;
  const dark=s.empire.segmentums[e.segmentum]?.isDarkImperium;
  const before=dark ? readings(s,e.segmentum) : null;
  s.orders.push(dark ? e.title+' · ??? 亚空间干扰，回执待收' : order);
  apply(s,action,random,false,e.segmentum);
  if(dark) queueReport(s,e.segmentum,order,before);
  return true;
}

export function expedite(s,id,index,random=Math.random) {
  const file=s.routines.find(f=>f.eventId===id);
  const e=routineMap.get(id);
  if (s.ending || !file || file.choice!==null || !Number.isInteger(index) || !e.choices[index]) return false;
  file.choice=index;
  s.orders.push('速批 · '+e.title+' · '+e.choices[index].label);
  apply(s,e.choices[index],random);
  return true;
}

export const remaining = ({empire},id) => Math.max(0,(empire.cooldowns[id] || 0)-empire.turn);
export function enact(s,id,random=Math.random) {
  const edict = GLOBAL_EDICTS.find(e => e.id === id);
  if (!edict || s.ending || s.edict || remaining(s,id)) return false;
  s.edict = id;
  s.empire.cooldowns[id] = s.empire.turn + edict.cooldown;
  s.orders.push('颁令 · '+edict.title);
  apply(s,edict,random);
  return true;
}

function nextQuarter(s,random) {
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
  empire.backlog=projected(s);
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
  apply(s,{effects,gazeDelta},random,true);
  if (s.ending) return true;
  const key = originOf(lord.origin).bonus;
  lord.stats[key] = Math.min(100,lord.stats[key]+1);
  empire.log.unshift({turn:empire.turn, orders:s.orders, review:empire.turn%4===3 ? assessment(lord.stats) : null});
  lord.reignQuarters++;
  nextQuarter(s,random);
  return true;
}

export function succeed(s,index,random=Math.random) {
  if (!s.ending || s.ending==='ruin' || !Number.isInteger(index) || !s.candidates[index]) return false;
  const person = s.candidates[index];
  const favor={...originOf(person.origin).ties};
  if (s.ending==='treason') {
    for (const k of ['custodes','inquisition']) favor[k]=(favor[k]??0)-10;
  }
  updateOffices(s.empire,{favor});
  s.lord = appoint(person,startingStats(person.origin));
  if (ENDINGS[s.ending].god && s.empire.worldFlags.includes(SCANDAL_FLAG)) s.lord.scandalQuarters=3;
  s.candidates = [];
  s.ending = null;
  nextQuarter(s,random);
  s.empire.log.unshift({turn:s.empire.turn, orders:[originOf(person.origin).title+' · '+person.name+' 接掌印玺']});
  return true;
}

// 保留旧键，首次正常渲染时以 version:5 覆盖原单槽，硬重置后不会复活旧档。
function migrateLegacy(old) {
  const {turn,flags,queue,log,cooldowns,stats,recent,files,orders,edict,ending} = old;
  const lord = appoint(nominees(1,Math.random)[0],stats);
  lord.reignQuarters = turn+1;
  lord.seenBaseEventIds = recent.filter(id=>!chainIds.has(id));
  const s = {
    version:2, empire:{turn,worldFlags:flags,delayedQueue:queue,log,cooldowns,deadLordsHistory:[]},
    lord,files,orders,edict,ending,candidates:[]
  };
  if (ending) fall(s,ending,Math.random,true);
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
  return s;
}

function valid(s) {
  const {empire,lord,files,candidates,ending} = s;
  const person = p=>typeof p.name==='string' && originOf(p.origin);
  const dead = empire.deadLordsHistory;
  const ruin=empire.segmentums.solar.stability===0;
  return s.version===5 && validGalaxy(empire) && validMind(lord) && validOffices(s) && Number.isInteger(empire.turn) && empire.turn>=0 &&
    person(lord) && Number.isInteger(lord.reignQuarters) && lord.reignQuarters>0 &&
    KEYS.every(k=>Number.isInteger(lord.stats[k]) && lord.stats[k]>=0 && lord.stats[k]<=100) &&
    Array.isArray(files) && files.length===3 && files.every(f=>EVENTS.has(f.eventId) &&
      (f.choice===null || (Number.isInteger(f.choice) && EVENTS.get(f.eventId).choices[f.choice]))) &&
    empire.delayedQueue.every(q=>chainIds.has(q.eventId) && Number.isInteger(q.due)) && empire.cooldowns &&
    [s.orders,empire.worldFlags,lord.personalFlags,lord.seenBaseEventIds,dead,candidates].every(Array.isArray) &&
    empire.log.every(l=>Array.isArray(l.orders)) &&
    ending===(ruin?'ruin':mindEnding(lord) ?? KEYS.find(k=>!lord.stats[k]) ?? null) &&
    (!ending || ruin || dead.at(-1)?.key===ending) &&
    candidates.length===(ending && !ruin?3:0) && candidates.every(person) &&
    new Set(candidates.map(p=>p.origin)).size===candidates.length;
}

export function save(s) {
  try {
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
