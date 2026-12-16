import { RELICS, STARTERS, IMPERIAL_RELICS } from './data/relics.js';
import { influence } from './data/factions.js';

export const VAULT_KEY='terra.vault.v1';
export const SLOT_COST=2;
export const terminal=s=>s.ending==='ruin' || s.ending==='night';
export const slots=s=>s.ending && !terminal(s)?s.heirRelics:s.lord.equippedRelics;

export function collection(ids=[]) {
  let saved;
  try { saved=JSON.parse(localStorage.getItem(VAULT_KEY)); } catch {}
  return [...new Set([...STARTERS,...(Array.isArray(ids)?ids:[]),
    ...(Array.isArray(saved?.unlockedRelicIds)?saved.unlockedRelicIds:[])].filter(id=>RELICS.has(id)))];
}

export function saveCollection(s) {
  s.unlockedRelicIds=collection(s.unlockedRelicIds);
  localStorage.setItem(VAULT_KEY,JSON.stringify({unlockedRelicIds:s.unlockedRelicIds}));
}

export function validSlots(s,ids) {
  return Array.isArray(ids) && ids.length<=3 && new Set(ids).size===ids.length &&
    ids.every(id=>s.unlockedRelicIds.includes(id));
}

// 继任现场编辑独立草案，不会追溯修改前任的季度效果。
export function equip(s,index,id) {
  const current=slots(s);
  if(terminal(s) || !Number.isInteger(index) || index<0 || index>current.length || index>=3) return false;
  if(id===null ? !current[index] : !s.unlockedRelicIds.includes(id) || current.includes(id)) return false;
  if(!s.ending) {
    if(s.empire.council.administratum<SLOT_COST) return false;
    s.empire.council.administratum-=SLOT_COST;
    s.orders.push((id?'供奉 · '+RELICS.get(id).name:'撤下 · '+RELICS.get(current[index]).name)+' · 内政 −'+SLOT_COST);
  }
  if(id===null) current.splice(index,1);
  else current[index]=id;
  return true;
}

export function grant(s,id) {
  if(!RELICS.has(id) || RELICS.get(id).milestone || s.unlockedRelicIds.includes(id)) return false;
  s.unlockedRelicIds.push(id);
  return true;
}

export function gifts(s) {
  for(const r of IMPERIAL_RELICS) {
    if(r.giftFrom && influence(s.empire,r.giftFrom)>=85) grant(s,r.id);
  }
}

export function powers(lord) {
  const total={stats:{},favor:{},backlog:0,corruption:0,decayShield:0,corruptionShield:0,aidBonus:0,revealDirection:false};
  for(const id of lord.equippedRelics) {
    for(const [key,value] of Object.entries(RELICS.get(id).effects)) {
      if(key==='stats' || key==='favor') {
        for(const [k,n] of Object.entries(value)) total[key][k]=(total[key][k]??0)+n;
      } else if(key==='revealDirection') total[key]=true;
      else total[key]+=value;
    }
  }
  return total;
}

export function ward(lord,action) {
  if(!(action.corruptionDelta>0)) return action;
  return {...action,corruptionDelta:Math.max(0,action.corruptionDelta-powers(lord).corruptionShield)};
}
