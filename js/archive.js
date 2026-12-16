import { ACHIEVEMENTS } from './data/achievements.js';
import { IMPERIAL_RELICS } from './data/relics.js';

export const ARCHIVE_KEY='terra.archive.v1';
export const REWARDS=IMPERIAL_RELICS.filter(r=>r.milestone);
const ids=new Set(ACHIEVEMENTS.map(a=>a.id));
const count=n=>Number.isSafeInteger(n) && n>=0;
export function validArchive(a) {
  return !!a && count(a.martyrs) && count(a.voyages) && Array.isArray(a.unlocked) &&
    new Set(a.unlocked).size===a.unlocked.length && a.unlocked.every(id=>ids.has(id));
}

export function combine(...sources) {
  const result={unlocked:[],martyrs:0,voyages:0};
  for(const a of sources.filter(validArchive)) {
    result.unlocked=[...new Set([...result.unlocked,...a.unlocked])];
    for(const k of ['martyrs','voyages']) result[k]=Math.max(result[k],a[k]);
  }
  return result;
}

export function readArchive(existing) {
  let saved;
  try { saved=JSON.parse(localStorage.getItem(ARCHIVE_KEY)); } catch {}
  return combine(existing,saved);
}

// 仅在实际状态转换时增加计数。读档和检查门槛只补发缺失的荣誉。
export function award(s,facts={}) {
  const {unlocked}=s.archive;
  for(const a of ACHIEVEMENTS) {
    if(!unlocked.includes(a.id) && a.test(s,facts)) unlocked.push(a.id);
  }
  for(const r of REWARDS) {
    if(unlocked.length>=r.milestone && !s.unlockedRelicIds.includes(r.id)) s.unlockedRelicIds.push(r.id);
  }
}

export function migrateArchive(s) {
  const {empire,lord}=s;
  lord.warpQuarters=0;
  // 旧档中的暗面占位行与下一季实报属于同一次签收。
  const orders=empire.log.flatMap(row=>row.orders);
  if(!s.ending) orders.push(...s.orders);
  orders.push(...empire.pendingReports.map(r=>r.order));
  const texts=orders.map(o=>typeof o==='string'?o:o.decision??'').filter(t=>!t.includes('???'));
  empire.exterminatus=texts.filter(t=>/批准(外环)?灭绝令/.test(t)).length;
  const voyages=texts.filter(t=>t.startsWith('返航战报 · ')).length;
  s.archive=readArchive({unlocked:[],martyrs:empire.deadLordsHistory.length,voyages});
  // 每任的第一季仅代表就任，第二季起才有已完成的盖印。
  const longest=empire.deadLordsHistory.reduce((n,d)=>Math.max(n,d.reignQuarters),lord.reignQuarters);
  if(longest>12 && !s.archive.unlocked.includes('mortal')) s.archive.unlocked.push('mortal');
  award(s,{sealed:longest>1});
}
