import { era } from './era.js';
import { powers } from './vault.js';
import { COUNCIL, ORGANS, influence, sectFlag } from './data/factions.js';
import { ROUTINE_EVENTS } from './data/events.js';

const initial = names=>Object.fromEntries(Object.keys(names).map(key=>[key,50]));
const clamp = n=>Math.max(0,Math.min(n,100));
export const routineMap = new Map(ROUTINE_EVENTS.map(e=>[e.eventId,e]));

export function offices() {
  return {council:initial(COUNCIL), organs:initial(ORGANS), backlog:20, world_bureaucracy_rot:0,
    summons:false, backlash:false};
}

export function validOffices({empire,routines}) {
  const bounded = n=>Number.isInteger(n) && n>=0 && n<=100;
  return Object.keys(COUNCIL).every(k=>bounded(empire.council[k])) &&
    Object.keys(ORGANS).every(k=>bounded(empire.organs[k])) && bounded(empire.backlog) &&
    Number.isSafeInteger(empire.world_bureaucracy_rot) && empire.world_bureaucracy_rot>=0 &&
    ['summons','backlash'].every(k=>typeof empire[k]==='boolean') &&
    Array.isArray(routines) && routines.length===2 && routines.every(f=>
      routineMap.has(f.eventId) && (f.choice===null ||
        (Number.isInteger(f.choice) && routineMap.get(f.eventId).choices[f.choice])));
}

export function drawRoutine(s,random) {
  const previous = new Set(s.routines?.map(f=>f.eventId));
  const pool = ROUTINE_EVENTS.filter(e=>!previous.has(e.eventId));
  s.routines = Array.from({length:2},()=>{
    const [e] = pool.splice(Math.floor(random()*pool.length),1);
    return {eventId:e.eventId,choice:null};
  });
}

export function permitted(empire,option) {
  return Object.entries(option.requires ?? {}).every(([k,n])=>influence(empire,k)>=n);
}

export function updateOffices(empire,action) {
  const {custodes,assassinorum}=empire.organs;
  for (const [k,n] of Object.entries(action.favor ?? {})) {
    const group = Object.hasOwn(COUNCIL,k) ? empire.council : empire.organs;
    group[k]=clamp(group[k]+n);
  }
  if (action.sect) {
    const flag = sectFlag(action.sect);
    if (!empire.worldFlags.includes(flag)) empire.worldFlags.push(flag);
  }
  // 跨过警戒线即登记。即使当季补救或换届也不能撤回传票。
  if (action.summonCustodes || (custodes>=15 && empire.organs.custodes<15)) empire.summons=true;
  if (assassinorum<=80 && empire.organs.assassinorum>80) empire.backlash=true;
  empire.backlog=clamp(empire.backlog+(action.backlog ?? 0));
  if (action.burn) {
    empire.world_bureaucracy_rot++;
    if (empire.world_bureaucracy_rot%3===1) {
      empire.delayedQueue.push({eventId:'bureau_evt_ash',due:empire.turn+3});
    }
  }
}

export function mandatory(empire) {
  const ids=[];
  if (empire.summons || empire.organs.custodes<15) ids.push('bureau_evt_vigil');
  if (empire.backlash || empire.organs.assassinorum>80) ids.push('bureau_evt_blacklist');
  empire.summons=empire.backlash=false;
  return ids.map(eventId=>({eventId,choice:null}));
}

export function projected(s) {
  return clamp(s.empire.backlog+era(s.empire.turn).backlog+powers(s.lord).backlog+9*s.routines.filter(f=>f.choice===null).length);
}
export const LEAK = 3;
