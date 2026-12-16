import { permitted } from './bureau.js';

export const GODS = {
  khorne:['恐虐','血神的战鼓正在颅骨深处轰鸣'],
  tzeentch:['奸奇','命运编织者的丝线缠上了沉思者阵列'],
  nurgle:['纳垢','纸页下的蝇群在低唱慈父的摇篮曲'],
  slaanesh:['色孽','欢愉之主请你再听一次那声叹息']
};
export const SCANDAL_COST = 3;
export const SCANDAL_FLAG = 'world_warp_scandal';
export const ERASED = '已抹除的不可言说叛徒';
const gods = Object.keys(GODS);
const clamp = n=>Math.max(0,Math.min(100,n));

export function mind() {
  return {loyalty:75,corruption:0,warpGaze:Object.fromEntries(gods.map(k=>[k,0])),scandalQuarters:0};
}

export function validMind(lord) {
  const bounded = n=>Number.isInteger(n) && n>=0 && n<=100;
  return bounded(lord.loyalty) && bounded(lord.corruption) &&
    gods.every(k=>bounded(lord.warpGaze[k])) && bounded(lord.scandalQuarters) && lord.scandalQuarters<=3;
}

export function updateMind(lord,action) {
  lord.loyalty=clamp(lord.loyalty+(action.loyaltyDelta??0));
  lord.corruption=clamp(lord.corruption+(action.corruptionDelta??0));
  for (const [k,n] of Object.entries(action.gazeDelta??{})) {
    lord.warpGaze[k]=clamp(lord.warpGaze[k]+n);
  }
}

export function dominant(lord) {
  return gods.reduce((a,b)=>lord.warpGaze[b]>lord.warpGaze[a]?b:a);
}

export function mindEnding(lord) {
  if (lord.corruption>=90) return 'fallen_'+dominant(lord);
  if (lord.loyalty<=10) return 'treason';
  return null;
}

export function visible(lord,action) {
  return lord.corruption>=(action.minCorruption??0);
}

export function allowed({lord,empire},action) {
  if (!visible(lord,action)) return false;
  if (action.requiresWorldFlag && !empire.worldFlags.includes(action.requiresWorldFlag)) return false;
  if (action.crisisGod && lord.corruption<40 && lord.warpGaze[action.crisisGod]<40) return false;
  if (action.needsMalleus && !empire.worldFlags.includes('world_bureau_malleus')) return false;
  return permitted(empire,action);
}
