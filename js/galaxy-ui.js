import { powers } from './vault.js';
import { canLaunch } from './expeditions.js';
import { SECTORS, AID_COST, AID_POWER, endangered, yieldOf, quarterBalance } from './galaxy.js';
import { icon } from './icons.js';

const $=selector=>document.querySelector(selector);
const signed=n=>n>0?'+'+n:n;
const keys=Object.keys(SECTORS);
let selected='solar';

// 固定星表，独立于抽卡随机数。以百分比坐标让 SVG 航道和可聚焦的按钮共用锚点。
function sky() {
  let seed=42113, stars='';
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<1800;i++) {
    const r=random()**1.45;
    const a=6.28*((i%3)/3+r*.64+random()*.055);
    const x=r*Math.cos(a)*390, y=r*Math.sin(a)*100;
    const dot=i<1300;
    const cx=dot?385+x+random()*35:random()*800;
    const cy=dot?111+y-x*.19+random()*24:random()*250;
    stars+=`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(.24+random()**3*1.1).toFixed(1)}" opacity="${(.18+random()*.69).toFixed(2)}"/>`;
  }
  const routes=keys.slice(1).map((id,i)=>{
    const [x,y]=SECTORS[id].point;
    return `<path data-route="${id}" d="M384 125 Q${x*8} ${i%2?136:108} ${x*8} ${y*2.5}"/>`;
  }).join('');
  return `<svg class="sky" aria-hidden="true" viewBox="0 0 800 250" preserveAspectRatio="none">
    <defs>
      <radialGradient id="nebula"><stop stop-color="#c9ad70" stop-opacity=".58"/><stop offset=".36" stop-color="#509186" stop-opacity=".29"/><stop offset="1" stop-color="#103c38" stop-opacity="0"/></radialGradient>
      <pattern id="grid" width="40" height="25" patternUnits="userSpaceOnUse"><path d="M40 0H0V25" fill="none" stroke="#649d87" opacity=".22"/></pattern>
    </defs>
    <ellipse fill="url(#nebula)" cx="390" cy="125" rx="405" ry="130" transform="rotate(-11 390 125)"/>
    <g fill="#cce7ce">${stars}</g>
    <rect width="800" height="250" fill="url(#grid)"/>
    <g stroke="#63917e" opacity=".5" fill="none" stroke-dasharray="2 5" transform="rotate(-9 384 125)">
      <ellipse cx="384" cy="125" rx="127" ry="67"/><ellipse cx="384" cy="125" rx="240" ry="105"/><ellipse cx="384" cy="125" rx="370" ry="146"/>
    </g>
    <path d="M0 162L132 121 191 132 320 74 390 70 432 41 516 66 677 12 703 24 800 3" stroke="#9a64a9" stroke-width="7" opacity=".28" fill="none"/>
    <g stroke="#b7bb8b" fill="none" stroke-width="1.3" stroke-dasharray="5 4">${routes}</g>
  </svg>`;
}

export function initMap(onAid,onLaunch) {
  $('#galaxy-title').insertAdjacentHTML('afterbegin',icon('stability'));
  $('#chart').innerHTML=sky()+keys.map(id=>{
    const [x,y]=SECTORS[id].point;
    return `<button type="button" class="sector" data-sector="${id}" style="left:${x}%;top:${y}%"></button>`;
  }).join('');
  $('#chart').onclick=event=>{
    const button=event.target.closest('[data-sector]');
    if(!button) return;
    selected=button.dataset.sector;
    onAid(selected,null);
  };
  $('#charter').onclick=event=>{
    if(event.target.closest('button:enabled')) onLaunch(selected);
  };
  $('#sector-panel').onclick=event=>{
    const button=event.target.closest('[data-resource]');
    if(button && !button.disabled) onAid(selected,button.dataset.resource);
  };
}

export function drawMap(s) {
  const {empire,lord}=s;
  const zones=empire.segmentums;
  const balance=quarterBalance(empire);
  const dark=keys.filter(k=>zones[k].isDarkImperium);
  const crises=keys.filter(k=>endangered(zones[k]));
  $('#sector-status').classList.toggle('loss',!!(dark.length || crises.length));
  const status=[
    crises.length?'濒危 '+crises.length:'',
    dark.length?'断联 '+dark.length:'',
    !dark.length && !crises.length?'五域在线':''
  ].filter(Boolean).join(' · ');
  $('#sector-status').innerHTML=`<span>${status}</span><span>${empire.reinforced?'已增援':'可增援'}</span>`;
  for(const id of keys) {
    const z=zones[id],button=$('[data-sector="'+id+'"]');
    button.setAttribute('aria-pressed',String(selected===id));
    button.classList.toggle('cut',z.isDarkImperium);
    button.classList.toggle('siege',endangered(z));
    $('[data-route="'+id+'"]')?.classList.toggle('jammed',z.isDarkImperium);
    button.innerHTML=`<span class="node-name">${SECTORS[id].name}<b>${z.stability}</b></span>
      <span class="wall"><i style="width:${z.stability}%"></i></span>
      <span class="signal">${[z.isDarkImperium?'断联 '+z.darkLeft+' 季':'',endangered(z)?'濒危':''].filter(Boolean).join(' · ')||'星炬在线'}</span>`;
  }
  const z=zones[selected],meta=SECTORS[selected];
  const crisis=endangered(z), power=Math.min(AID_POWER+powers(lord).aidBonus,100-z.stability);
  const note=crisis?'濒临沦陷 · 停税，军力 −2/季 · 恢复至 30 解围':
    selected==='solar'?'防线归零将终结帝国，无法继任':'防线降至 15 将停税并拖累军力';
  const aid=empire.reinforced?'本季已驰援'+SECTORS[empire.reinforced].name:
    power?'紧急战略增援 · 防线 +'+power:'防线已满';
  $('#sector-panel').innerHTML=`
    <h3>${meta.name}<small>${meta.detail}</small></h3>
    <div class="sector-info">防线 ${z.stability}/100　什一税 ${yieldOf(z).toFixed(2)}　系数 ×${z.titheYield}</div>
    ${z.isDarkImperium?`<div class="loss">星炬黯淡 · 亚空间通讯干扰 · 余 ${z.darkLeft} 季</div>`:''}
    <div class="${crisis?'loss':''}">${note}</div>
    <b>${aid}</b>
    <div class="aid">${['logistics','military'].map(k=>`<button data-resource="${k}" ${s.ending || empire.reinforced || !power || lord.stats[k]<=AID_COST?'disabled':''}>${icon(k)}${k==='logistics'?'后勤':'军力'} −${AID_COST}</button>`).join('')}</div>`;
  const voyages=empire.expeditions.map(v=>{
    const left=v.due-empire.turn;
    return SECTORS[v.region].name+' · '+(left<=0?'待签收':left+' 季后返航');
  });
  const charterStatus=voyages.length===2?'远征满额':canLaunch(s)?'颁发《行商浪人特许状》':'储备不足，无法出航';
  $('#charter').innerHTML=`<button ${canLaunch(s)?'':'disabled'}>${icon('ship')}${charterStatus}</button>
    <div><b>${meta.name}出航</b> · 后勤 −12 / 军力 −10 · 航期 3–5 季
    <small>远征 ${voyages.length}/2　${voyages.join('　')||'返航可获圣物或永久增加本域税率'}</small></div>`;
  $('#tithe').textContent=`五域税收 ${balance.tax} · 驻防开支 5 · 本季后勤 ${signed(balance.logistics)} / 军力 ${signed(balance.military)}`;
}

export function resetMap() {
  selected='solar';
}
