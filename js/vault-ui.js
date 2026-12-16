import { IMPERIAL_RELICS, RELICS, RELIC_CLASSES } from './data/relics.js';
import { FACTIONS } from './data/factions.js';
import { labels } from './receipts.js';
import { slots, terminal, SLOT_COST, equip } from './vault.js';
import { decay, era } from './era.js';
import { icon } from './icons.js';
import { play } from './audio.js';

const $=selector=>document.querySelector(selector);
const symbols={archaeotech:'gear',ecclesiarchy:'faith',crusade:'military',forbidden:'seal',archive:'crown'};
const short=['黄金遗珍','国教圣骸','军团重器','禁忌黑箱','传世圣物'];
const number=n=>n>0?'+'+n:n;

function describe(e) {
  const parts=[];
  for(const [k,n] of Object.entries({...e.stats,...e.favor,backlog:e.backlog,corruption:e.corruption})) {
    if(n) parts.push('每季'+labels[k]+' '+number(n));
  }
  if(e.decayShield) parts.push('王座季耗 −'+e.decayShield);
  if(e.corruptionShield) parts.push('每次批示或政令的腐化增量 −'+e.corruptionShield);
  if(e.aidBonus) parts.push('增援额外 +'+e.aidBonus+' 防线');
  if(e.revealDirection) parts.push('预见批示方向');
  return parts.join(' · ');
}

export function regalia(s) {
  const {turn,throneStability:n}=s.empire;
  const age=era(turn);
  $('#age').innerHTML=`<b>时代 ${age.name}</b><span>Q${turn+1} · ${age.note}</span>`;
  $('#throne').classList.toggle('warning',n<=25);
  $('#throne').innerHTML=`${icon('crown')}<div><b>黄金王座 <strong>${n}</strong></b>
    <span>${n<=25?'星炬警报 · ':''}季耗 ${decay(s)}</span><i><i style="width:${n}%"></i></i></div>`;
  $('#vault').innerHTML=`${icon('vault')}泰拉圣物殿堂 <span>已收录 ${s.unlockedRelicIds.length}/${IMPERIAL_RELICS.length}</span>`;
}

export function openVault(s,refresh) {
  const modal=$('#reliquary'), chosen=slots(s);
  let tab='archaeotech', target=Math.min(chosen.length,2);
  const draw=()=>{
    const disabled=terminal(s) || (!s.ending && s.empire.council.administratum<SLOT_COST);
    const cost=terminal(s)?'帝国已覆灭 · 仅可查阅图鉴':s.ending?'为继任者挑选传世圣物 · 就任前免费':
      '内政 '+s.empire.council.administratum+' · 每次供奉、替换或撤下消耗 '+SLOT_COST+' 点'+(disabled?' · 好感不足':'');
    const tabs=Object.keys(symbols).map((key,i)=>`<button data-tab="${key}" aria-pressed="${tab===key}">${short[i]}</button>`).join('');
    const seats=[0,1,2].map(i=>{
      const relic=RELICS.get(chosen[i]);
      return `<div class="altar">
        <button data-slot="${i}" aria-pressed="${target===i}" ${i>chosen.length?'disabled':''}>
        ${icon(relic?symbols[relic.category]:'vault')}<span>${relic?.name??'空槽 · 0'+(i+1)}</span></button>
        ${relic?`<button data-remove="${i}" ${disabled?'disabled':''}>撤下</button>`:''}</div>`;
    }).join('');
    const cards=IMPERIAL_RELICS.filter(r=>r.category===tab).map(r=>{
      const known=s.unlockedRelicIds.includes(r.id), worn=chosen.includes(r.id);
      if(r.milestone && !known) return `<section class="artifact">
        <h3>${icon('crown')}档案馆封印</h3>
        <p>御前保管官尚未交出这座圣龛的钥匙。</p>
        <small>解锁 ${r.milestone} 项成就后启封</small></section>`;
      const source=r.giftFrom?FACTIONS[r.giftFrom][1]+' ≥ 85 献礼或远征':'行商浪人远征';
      return `<section class="artifact ${known?'known':''} ${worn?'worn':''}">
        <h3>${icon(symbols[tab])}${r.name}</h3>
        <p>${r.inscription}</p><div>${describe(r.effects)}</div>
        ${known?`<button data-relic="${r.id}" ${worn||disabled?'disabled':''}>${worn?'已供奉':(chosen[target]?'替换':'供奉至')+'槽位 0'+(target+1)}</button>`:
          `<small>未收录 · ${source}</small>`}
      </section>`;
    }).join('');
    modal.innerHTML=`<div class="vault-head"><h2 id="vaultTitle">${icon('vault')}泰拉圣物殿堂</h2><button data-close>返回终端 ×</button></div>
      <div class="vault-hint" role="status">${cost}</div>
      <div class="altars">${seats}</div>
      <div class="relic-tabs">${tabs}</div>
      <h3 class="vault-sub">${RELIC_CLASSES[tab]} · 收藏跨时间线保留</h3>
      <div class="artifacts ${tab==='archive'?'heirlooms':tab}">${cards}</div>`;
  };
  modal.onclick=event=>{
    const btn=event.target.closest('button');
    if(!btn || btn.disabled) return;
    const d=btn.dataset;
    if('close' in d) return modal.close();
    if(d.tab) tab=d.tab;
    else if(d.slot) target=Number(d.slot);
    else {
      if(!equip(s,d.remove?Number(d.remove):target,d.relic??null)) return;
      target=Math.min(chosen.length,2);
      play('seal');
      refresh();
    }
    draw();
    const selector=d.tab?'[data-tab][aria-pressed=true]':'[data-slot][aria-pressed=true]';
    modal.querySelector(selector)?.focus({preventScroll:true});
    modal.scrollTop=0;
  };
  draw();
  modal.showModal();
  modal.scrollTop=0;
}
