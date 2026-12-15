import { BASE_EVENTS, CHAIN_EVENTS } from './data/events.js';
import { GLOBAL_EDICTS } from './data/edicts.js';
import { assessment } from './data/endings.js';

export const EVENTS = new Map([...BASE_EVENTS, ...CHAIN_EVENTS].map(e => [e.eventId, e]));
export const SAVE_KEY = 'terra.cogitator.v1';
export const KEYS = ['logistics','stability','military','faith'];
export const date = turn => String(Math.floor(turn/4)+1).padStart(3,'0')+'.M42 · 第'+(turn%4+1)+'季度';

function eligible(e, s) {
  return (e.requiredFlags || []).every(f => s.flags.includes(f)) &&
    Object.entries(e.conditions || {}).every(([key,{min=0,max=100}]) =>
      s.stats[key] >= min && s.stats[key] <= max);
}

function draw(s, random) {
  s.queue.sort((a,b) => a.due-b.due);
  const ids = [];
  s.queue = s.queue.filter(({eventId,due}) => {
    if (due > s.turn || ids.length === 3 || ids.includes(eventId)) return true;
    ids.push(eventId);
    return false;
  });
  const pool = BASE_EVENTS.filter(e => eligible(e,s) && !s.recent.includes(e.eventId));
  while (ids.length < 3) {
    const [e] = pool.splice(Math.floor(random()*pool.length),1);
    ids.push(e.eventId);
  }
  s.recent = [...s.recent,...ids].slice(-12);
  s.files = ids.map(eventId => ({eventId, choice:null}));
}

export function newGame(random=Math.random) {
  const s = {turn:0, stats:Object.fromEntries(KEYS.map(k=>[k,50])), flags:[], queue:[],
    recent:[], log:[], orders:[], cooldowns:{}, edict:null, ending:null};
  draw(s, random);
  return s;
}

function apply(s, action) {
  for (const [key,delta] of Object.entries(action.effects)) {
    s.stats[key] = Math.max(0, Math.min(100, s.stats[key]+delta));
  }
  s.ending = KEYS.find(k=>s.stats[k]===0) || null;
  if (s.ending) return;
  s.flags = [...new Set([...s.flags,...action.flags || []])];
  if (action.triggerAfter) {
    const {eventId, delayTurns} = action.triggerAfter;
    s.queue.push({eventId, due:s.turn+delayTurns});
  }
}

export function decide(s, id, index) {
  const file = s.files.find(f => f.eventId === id);
  const e = EVENTS.get(id);
  if (s.ending || !file || file.choice !== null || !Number.isInteger(index) || !e.choices[index]) return false;
  file.choice = index;
  const action = e.choices[index];
  s.orders.push(e.title+' · '+action.label);
  apply(s, action);
  return true;
}

export const remaining = (s,id) => Math.max(0,(s.cooldowns[id] || 0)-s.turn);
export function enact(s,id) {
  const edict = GLOBAL_EDICTS.find(e => e.id === id);
  if (!edict || s.ending || s.edict || remaining(s,id)) return false;
  s.edict = id;
  s.cooldowns[id] = s.turn + edict.cooldown;
  s.orders.push('颁令 · '+edict.title);
  apply(s,edict);
  return true;
}

export const ready = s => !s.ending && s.files.every(f=>f.choice !== null);
export function advance(s, random=Math.random) {
  if (!ready(s)) return false;
  s.log.unshift({turn:s.turn, orders:s.orders, review:s.turn%4===3 ? assessment(s.stats) : null});
  s.log.length = Math.min(s.log.length,80);
  s.orders = [];
  s.edict = null;
  s.turn++;
  draw(s, random);
  return true;
}

export function save(s) {
  try {
    localStorage.setItem(SAVE_KEY,JSON.stringify(s));
    return true;
  } catch { return false; }
}
export function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && Number.isInteger(s.turn) && s.turn>=0 &&
      KEYS.every(k=>Number.isInteger(s.stats[k]) && s.stats[k]>=0 && s.stats[k]<=100) &&
      s.files.length===3 && s.files.every(f=>EVENTS.has(f.eventId) &&
        (f.choice===null || EVENTS.get(f.eventId).choices[f.choice])) &&
      s.queue.every(q=>EVENTS.has(q.eventId)) && s.cooldowns &&
      [s.orders,s.flags,s.recent,s.log].every(Array.isArray) &&
      s.log.every(l=>Array.isArray(l.orders)) && s.ending===(KEYS.find(k=>!s.stats[k])||null)) return s;
  } catch { /* 禁止存储或旧卷宗损坏时仍允许游玩。 */ }
  return newGame();
}
