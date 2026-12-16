import { crest } from './icons.js';
import { GODS, SCANDAL_COST } from './warp.js';

const star='<svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor">'+
  Array.from({length:8},(_,i)=>`<path transform="rotate(${i*45} 16 16)" d="M15 16V7h-2l3-7 3 7h-2v9z"/>`).join('')+
  '<circle cx="16" cy="16" r="6" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

function bar(label,value,symbol,style) {
  return `<span class="soul-bar ${style}">${symbol}${label}<strong>${value}</strong>
    <span class="soul-track"><span style="width:${value}%"></span></span></span>`;
}

export function renderMind(lord) {
  document.querySelector('#soul').innerHTML=bar('忠诚',lord.loyalty,crest,'loyal')+
    bar('腐化',lord.corruption,star,'tainted')+'<span class="soul-link">注视 ›</span>';
  document.body.classList.toggle('distorted',lord.corruption>=60);
  const voices=Object.keys(GODS).filter(k=>lord.warpGaze[k]>=40);
  const edge=document.querySelector('#whispers');
  edge.hidden=!voices.length;
  edge.innerHTML=voices.map((k,i)=>`<span style="animation-delay:${i*6}s;animation-duration:${voices.length*6}s">${GODS[k][1]}</span>`).join('');
  edge.dataset.count=voices.length;
  const warning=document.querySelector('#scandal');
  warning.hidden=!lord.scandalQuarters;
  warning.textContent=`前任堕落丑闻 · 盖印时稳固 −${SCANDAL_COST} · 剩余 ${lord.scandalQuarters} 季`;
}

export function gazeReport(lord) {
  return `<div class="gaze-report">${Object.entries(GODS).map(([key,[title]])=>
    bar(title,lord.warpGaze[key],star,'tainted')).join('')}</div>
    <p>忠诚 ≤ 10 将被处决。腐化 ≥ 25 时，部分公文会浮现禁忌低语。腐化 ≥ 90 时，注视最深的邪神将降临。</p>
    <p>注视达到 40 时可听见低语。腐化或对应注视达到 40 时，追报可请求灰骑士或恶魔庭善后。净化政令可消减腐化，注视仍会保留。</p>`;
}

export function mindCosts(action) {
  const parts=[];
  const push=(label,n,good)=> {
    if(n) parts.push(`<span class="${good?'up':'loss'}">${label}${n>0?'+':''}${n}</span>`);
  };
  push('忠诚',action.loyaltyDelta,action.loyaltyDelta>0);
  push('腐化',action.corruptionDelta,action.corruptionDelta<0);
  for(const [k,n] of Object.entries(action.gazeDelta??{})) push(GODS[k][0],n,n<0);
  return parts.join('');
}

export function interventionHint(action) {
  if(!action.crisisGod) return '';
  const requirement='腐化或'+GODS[action.crisisGod][0]+'注视 ≥ 40';
  return `<small class="condition">${requirement}${action.needsMalleus?' · 须支持恶魔庭':''}</small>`;
}
