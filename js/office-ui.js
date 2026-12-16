import { COUNCIL, ORGANS, FACTIONS, SECTS, influence } from './data/factions.js';
import { projected, LEAK, routineMap } from './bureau.js';
import { icon } from './icons.js';

const $ = selector=>document.querySelector(selector);
const delta = n=>n>0?'+'+n:n;

export function favors(changes={}) {
  return Object.entries(changes).map(([key,n])=>
    `<span class="${n>0?'up':'loss'}">${FACTIONS[key][1]}${delta(n)}</span>`).join('');
}

export function requirements(action) {
  const parts=Object.entries(action.requires ?? {}).map(([key,n])=>FACTIONS[key][1]+' ≥ '+n);
  if(action.legacyHint) parts.push(action.legacyHint);
  if(action.summonCustodes) parts.push('下季禁军质询');
  if(action.sect) parts.push(SECTS[action.sect]);
  if(action.backlog) parts.push('积压 '+delta(action.backlog));
  return parts.length?`<small class="condition">${parts.join(' · ')}</small>`:'';
}

export function agencyTags(e,empire) {
  const tags=Object.keys(ORGANS).filter(key=>e.choices.some(c=>c.favor?.[key] || c.requires?.[key]));
  if (!tags.length) return '';
  return `<div class="agency-tags">${tags.map(key=>`<span>${icon(ORGANS[key][2])}${ORGANS[key][0]} · ${influence(empire,key)}</span>`).join('')}</div>`;
}

export function officePanels(s) {
  const {empire}=s;
  $('#seats').innerHTML=Object.entries(COUNCIL).map(([key,[title,label,symbol]])=>{
    const score=empire.council[key];
    return `<div title="${title}" aria-label="${title} ${score}">
      ${icon(symbol)}${label}<strong class="${score>=65?'up':score<25?'loss':''}">${score}</strong>
      <meter value="${score}" max="100" aria-label="${title}"></meter></div>`;
  }).join('');
  const threats=[];
  if(empire.summons || empire.organs.custodes<15) threats.push('禁军');
  if(empire.backlash || empire.organs.assassinorum>80) threats.push('刺客庭');
  $('#alerts').textContent=threats.length?threats.join(' · ')+' 警报':'';
  $('#organs').innerHTML=Object.entries(ORGANS).map(([key,[title,,symbol,metric,hint]])=>
    `<div>${icon(symbol)}<div>${title} · ${metric}<small>${hint}</small></div><b>${empire.organs[key]}</b></div>`
  ).join('');

  const left=s.routines.filter(f=>f.choice===null).length;
  $('#pending').textContent=`待批 ${left}/2 · 积压 ${empire.backlog}`;
  $('#redTape').innerHTML=s.routines.map(({eventId,choice})=>{
    const e=routineMap.get(eventId);
    return `<div class="slip"><div>${e.title}</div>${choice!==null?
      `<span class="signed">已办 · ${e.choices[choice].label}</span>`:
      `<div class="stamps">${e.choices.map((c,i)=>`<button data-slip="${eventId}" data-choice="${i}">
        ${c.label}<small>积压 ${c.backlog}</small></button>`).join('')}</div>`}</div>`;
  }).join('')+`<p>拨款消耗后勤 3，稳固 +2，内政 +4。驳回稳固 −2，内政 −3。焚毁内政 −5，禁军 −4。灰烬也会留下案底。</p>`;
  const next=projected(s);
  $('#outlook').innerHTML=`<span>每份未批 +9 · 盖印后积压 ${next}/100</span><span class="${next>80?'loss':''}">${next>80?'本季四维各 −'+LEAK:'超过 80 四维各 −'+LEAK}</span>`;
}
