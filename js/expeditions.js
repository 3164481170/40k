import { SECTORS } from './galaxy.js';
import { grant } from './vault.js';
import { IMPERIAL_RELICS } from './data/relics.js';

export const RETURNS=['rogue_evt_ark','rogue_evt_bell'];
export const canLaunch=s=>!s.ending && s.empire.expeditions.length<2 &&
  s.lord.stats.logistics>12 && s.lord.stats.military>10;

export function launch(s,region,random=Math.random) {
  if(!canLaunch(s) || !Object.hasOwn(SECTORS,region)) return false;
  const {empire,lord}=s;
  const eventId=RETURNS.find(id=>!empire.expeditions.some(v=>v.eventId===id));
  const duration=3+Math.floor(random()*3);
  empire.expeditions.push({eventId,region,due:empire.turn+duration,roll:random()});
  lord.stats.logistics-=12;
  lord.stats.military-=10;
  s.orders.push('颁发特许状 · '+SECTORS[region].name+' · 后勤 −12，军力 −10 · '+duration+' 季后返航');
  return true;
}

export function arrivals(empire) {
  return empire.expeditions.filter(v=>v.due<=empire.turn)
    .sort((a,b)=>a.due-b.due).map(({eventId,region})=>({eventId,region,choice:null}));
}

// 返航只占用队列席位。签收前不移除远征，殉职时自动留给继任者。
export function receive(s,file) {
  const fleet=s.empire.expeditions;
  const i=fleet.findIndex(v=>v.eventId===file.eventId && v.due<=s.empire.turn);
  if(i<0) return;
  s.archive.voyages++;
  const [{roll,region}]=fleet.splice(i,1);
  const pool=IMPERIAL_RELICS.filter(r=>!r.milestone && !s.unlockedRelicIds.includes(r.id));
  if(roll<.75 && pool.length) grant(s,pool[Math.floor(roll/.75*pool.length)].id);
  else s.empire.segmentums[region].titheYield+=.5;
}

export function validFleet(empire) {
  const fleet=empire.expeditions;
  return Array.isArray(fleet) && fleet.length<=2 && new Set(fleet.map(v=>v.eventId)).size===fleet.length &&
    fleet.every(v=>RETURNS.includes(v.eventId) && Object.hasOwn(SECTORS,v.region) &&
      Number.isInteger(v.due) && v.due>=0 && v.roll>=0 && v.roll<1);
}
