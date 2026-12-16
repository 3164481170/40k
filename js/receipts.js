import { SECTORS, defenseDelta } from './galaxy.js';
import { powers, ward } from './vault.js';
import { RELICS } from './data/relics.js';
import { FACTIONS } from './data/factions.js';
import { GODS } from './warp.js';

export const labels={logistics:'后勤',military:'军力',stability:'稳固',faith:'信仰',loyalty:'忠诚',
  corruption:'腐化',backlog:'积压',defense:'防线',throne:'王座',
  ...Object.fromEntries(Object.entries(FACTIONS).map(([k,v])=>[k,v[1]])),
  ...Object.fromEntries(Object.entries(GODS).map(([k,v])=>[k,v[0]]))};

function values(action,region) {
  return {...action.effects,...action.favor,...action.gazeDelta,loyalty:action.loyaltyDelta,
    corruption:action.corruptionDelta,backlog:action.backlog,throne:action.throneDelta,
    defense:region?defenseDelta(action.effects):0};
}

export function omen(lord,action,region) {
  if(!powers(lord).revealDirection) return '';
  return Object.entries(values(ward(lord,action),region)).filter(([,n])=>n)
    .map(([k,n])=>labels[k]+(n>0?' ↑':' ↓')).join(' · ');
}

export function readings({lord,empire}) {
  const result={...lord.stats,loyalty:lord.loyalty,corruption:lord.corruption,...lord.warpGaze,
    ...empire.council,...empire.organs,backlog:empire.backlog,throne:empire.throneStability};
  for(const [id,z] of Object.entries(empire.segmentums)) {
    result[SECTORS[id].name+'防线']=z.stability;
    result[SECTORS[id].name+'税率']=z.titheYield;
  }
  return result;
}

export function changes(s,before,known) {
  const parts=[];
  for(const [key,n] of Object.entries(readings(s))) {
    const diff=+(n-before[key]).toFixed(2);
    if(diff) parts.push((labels[key]??key)+(diff>0?' +':' ')+diff);
  }
  for(const id of s.unlockedRelicIds.slice(known)) parts.push('新收录《'+RELICS.get(id).name+'》');
  return parts.join('，')||'无数值变化';
}

export function record(s,file,order,region,result,title) {
  if(file) file.result=result;
  if(s.empire.segmentums[region]?.isDarkImperium) {
    s.orders.push(title+' · ??? 亚空间干扰，回执待收');
    s.empire.pendingReports.push({due:s.empire.turn+1,order,summary:SECTORS[region].name+' · '+result});
  } else {
    s.orders.push(typeof order==='string'?order+' · '+result:{...order,result});
  }
}
