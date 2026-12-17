import { clueFor, insightFor } from './data/origin_insights.js';
import { originOf } from './data/origins.js';
import { narrate } from './causality.js';
import { archiveStatus, openArchive } from './archive-ui.js';
import { regalia, openVault } from './vault-ui.js';
import { terminal, powers } from './vault.js';
import { soundEnabled, setSound, unlockAudio, play, audioSnapshot, feedback } from './audio.js';
import { SECTORS } from './galaxy.js';
import { initMap, drawMap, resetMap } from './galaxy-ui.js';
import { allowed, visible } from './warp.js';
import { renderMind, gazeReport, mindCosts, interventionHint } from './warp-ui.js';
import { favors, requirements, preview, showResults, agencyTags, officePanels } from './office-ui.js';
import { defer, canDefer, pendingHearing, launch, reinforce, expedite, EVENTS, KEYS, date, newGame, load, save, decide, remaining, enact, ready, advance, succeed } from './engine.js';
import { FACTIONS } from './data/factions.js';
import { GLOBAL_EDICTS } from './data/edicts.js';
import { identity, succession, lineage } from './lineage.js';
import { CHAIN_EVENTS, INTERVENTIONS } from './data/events.js';
import { icon, crest } from './icons.js';
import { engrave } from './engraving.js';

const $ = selector => document.querySelector(selector);
const names = {
  logistics:['什一税与后勤','后勤','粮食、精金与普罗米修姆储备'],
  stability:['星域稳固度','稳固','巢都治安、农业世界秩序与叛乱抑制'],
  military:['战线军力','军力','星界军兵源与海军舰队完整度'],
  faith:['信仰与纯洁度','信仰','抵御混沌腐化与异形渗透']
};
const dialog = $('dialog');
const narrow = matchMedia('(max-width: 899px)');
let state = load();
let active;
let previous = {};
let lastAudio;
let interacted=false;
document.addEventListener('click',event=>{
  unlockAudio();
  // 读档即展开时，等浏览器允许发声。主动静音优先。
  if(!interacted && !state.ending && EVENTS.get(active)?.isCataclysm &&
    !event.target.closest('#sound')) play('alarm');
  interacted=true;
},true);
function soundLabel() {
  $('#sound').textContent='终端蜂鸣：'+(soundEnabled()?'开':'关');
  $('#sound').setAttribute('aria-pressed',String(soundEnabled()));
}
$('#sound').onclick=()=>{
  setSound(!soundEnabled());
  soundLabel();
  play('relay');
};
soundLabel();
$('#galaxy').open=!narrow.matches;
initMap((id,resource)=>{
  if (!resource) {
    drawMap(state);
    play('relay');
  } else if (reinforce(state,id,resource)) {
    play('seal');
    render();
  }
},id=>{
  if(launch(state,id)) { play('seal'); render(); }
});
$('#archive').onclick=()=>openArchive(state,restore);
$('#vault').onclick=()=>openVault(state,render);
let notice;
function reveal(file) {
  const line=$('#verdict');
  clearTimeout(notice);
  line.textContent=file.result;
  line.hidden=false;
  notice=setTimeout(()=>line.hidden=true,4800);
}
const chevron = icon('down');

$('#crest').innerHTML = crest;
$('#settings').innerHTML = icon('gear');
for(const [selector,name] of [['#hallTitle','scroll'],['#routine h2','scroll'],['#directory h2','seal'],['#council h2','crown'],['#cabinet h2','crown'],['#history h2','book']]) {
  $(selector).insertAdjacentHTML('afterbegin',icon(name));
}
function layout() {
  document.querySelectorAll('#history,#cabinet').forEach(el=>el.open=!narrow.matches);
}
layout();
narrow.addEventListener('change',layout);

function stats() {
  $('#date').innerHTML = icon('calendar') + date(state.empire.turn);
  $('#stats').innerHTML = KEYS.map(k=>{
    const value = state.lord.stats[k], diff = value-previous[k];
    return `<div class="pillar ${k} ${value<=20?'danger':''}" title="${names[k][2]}">
      <div class="badge">${icon(k)}</div>
      <div class="meter"><div>${names[k][0]}<strong>${value}</strong><small>/100</small>
      ${diff?`<b class="jump ${diff>0?'up':'loss'}">${diff>0?'+':''}${diff}</b>`:''}</div>
      <div class="track"><div style="width:${value}%"></div></div></div></div>`;
  }).join('');
  previous = {...state.lord.stats};
}
function edictCosts(action) {
  const {effects,favor}=action;
  const extras=[['王座',action.throneDelta],['积压',action.backlog]].filter(([,n])=>n)
    .map(([k,n])=>`<span>${k} +${n}</span>`).join('');
  return '<span class="effects">'+Object.entries(effects).map(([k,v])=>
    `<span class="${v>0?'up':'loss'}">${names[k][1]}${(v>0?'+':'')+v}</span>`
  ).join('')+favors(favor)+mindCosts(action)+extras+'</span>';
}
function legendPlate({legendCharacter,phase}) {
  if(!legendCharacter) return '';
  const {name,title,factionTag}=legendCharacter;
  const emblem=FACTIONS[factionTag]?.[2] ?? 'seal';
  return `<span class="legend-plate">
    <span class="legend-mark">${icon(emblem)}</span>
    <span class="legend-channel">最高机密 · 传奇人物加密直连</span>
    <span class="legend-sender"><b>${name}</b><span>${title}</span></span>
    ${phase?`<span class="legend-phase">0${phase} / 04</span>`:''}
  </span>`;
}

function replyText(e) {
  if(!e.reply) return '';
  const {flag,yes,no}=e.reply;
  return `<p class="legend-reply">${state.empire.worldFlags.includes(flag)?yes:no}</p>`;
}

const crisisBadge=`<span class="crisis-badge">
  <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M10 2h12l8 8v12l-8 8H10l-8-8V10zM2 16h5m18 0h5"/>
    <path fill="currentColor" stroke="none" d="M13 7h6l-2 12h-2zm1 14h4v4h-4z"/>
  </svg>最高级灭绝警报 · 帝国存亡危机</span>`;
const hearingBadge='<span class="crisis-badge">'+icon('seal')+'紧急面圣质询</span>';
function openFile(id) {
  active=id;
  if(!interacted || state.ending) return;
  if(EVENTS.get(id)?.isCataclysm) play('alarm');
  else if(EVENTS.get(id)?.isInterrogation) play('summons');
}
const artwork = new Map();
function files() {
  const left = state.files.filter(f=>f.choice===null);
  const hearing=pendingHearing(state);
  $('#count').textContent = '已处理  '+(state.files.length-left.length)+' / '+state.files.length;
  $('#files').innerHTML = state.files.map(({eventId,choice,region:port,causalOrigin,urgent},i)=>{
    const e = EVENTS.get(eventId);
    const done = choice!==null, open = active===eventId;
    const follow = CHAIN_EVENTS.includes(e), held=choice==='deferred';
    const hint=!done && clueFor(state,e), note=!done && insightFor(state.lord,e);
    const status=held?'延议':done?'已批':(urgent||INTERVENTIONS.includes(e))?'急令':follow?'追报':'待批';
    const sector=port??e.segmentum;
    const region=SECTORS[sector];
    const dark=state.empire.segmentums[sector]?.isDarkImperium;
    const origin=region?`<div class="origin ${dark?'noise':''}">${region.name} · ${dark?'星炬黯淡 · ??? 亚空间干扰 · 下季回执':region.detail}</div>`:'';
    return `<article class="${e.isInterrogation?'hearing ':''}${e.isCataclysm?'cataclysm ':''}${e.legendCharacter?'legend ':''}${open?'open':''} ${done?'done':''}">
      <button class="cover" data-slot="${i}" aria-expanded="${open}" ${hearing?'disabled':''}>
        ${e.isInterrogation?hearingBadge:e.isCataclysm?crisisBadge:''}${legendPlate(e)}
        <canvas aria-hidden="true"></canvas>
        <span class="meta"><em>${status}</em> NO. ${String(i+1).padStart(2,'0')} <i></i> ${e.legendCharacter?'加密直连':e.source}</span>
        ${causalOrigin?'<span class="causal-origin"></span>':''}
        <span class="title"></span>${chevron}
      </button>
      ${open?`<div class="paper">${origin}${dark?'':agencyTags(e,state.empire)}${replyText(e)}
        ${hint?`<div class="clue">[内务审校存疑] ${hint}</div>`:''}
        <p class="event-copy"></p>
        ${note?`<div class="insight"><b>直觉批注 · ${originOf(state.lord.origin).title}</b>　${note}</div>`:''}
        ${held?'<div class="signed">已搁置 · 下季重呈</div>':done?`<div class="signed">已批示 · ${e.choices[choice].label}</div>`:
          e.choices.map((c,j)=>{
            if (!visible(state.lord,c)) return '';
            return `<button class="option ${c.minCorruption?'forbidden':''}" data-index="${j}" ${allowed(state,c)?'':'disabled'}>
              <span><b>${'ABCD'[j]}</b>${c.minCorruption?'禁忌低语 · ':''}${c.label}</span>
              ${requirements(c)}${interventionHint(c)}${preview(state.lord,c,region)}</button>`;
          }).join('')}
        ${canDefer(state,state.files[i])?'<button class="defer" data-defer>搁置延议</button>':''}
      </div>`:''}<div class="result"></div></article>`;
  }).join('');
  // 导入晶板的姓名和死因仅作纯文本插入。
  document.querySelectorAll('#files article').forEach((card,i)=>{
    const file=state.files[i],event=EVENTS.get(file.eventId),o=file.causalOrigin;
    card.querySelector('.title').textContent=narrate(state,file,event.title);
    const copy=card.querySelector('.event-copy');
    if(copy) copy.textContent=narrate(state,file,event.text);
    if(o) {
      const line=card.querySelector('.causal-origin');
      const first=file.originalOrigin;
      const trace=file.deferCount
        ? o.sourceLabel+' · '+o.sourceLordName+(first?' — 初卷 '+first.sourceLabel:'')
        : '溯源于第 '+o.sourceQuarter+' 季 · '+o.sourceLordName+' — '+o.sourceLabel;
      line.textContent=line.title='【档案回溯】'+trace;
    }
  });
  showResults('#files .result',state.files);
  document.querySelectorAll('#files canvas').forEach((canvas,i)=>{
    const id = state.files[i].eventId;
    if (artwork.has(id)) canvas.replaceWith(artwork.get(id));
    else {
      engrave(canvas,[...id].reduce((n,c)=>n*31+c.charCodeAt(0),1),i);
      artwork.set(id,canvas);
    }
  });
  $('#advance').disabled = !ready(state);
  $('#advance').innerHTML=icon('seal')+'加盖高领主印玺 · 推进至下一季度';
}
function cabinet() {
  $('#quota').textContent = '本季可用 '+(state.edict?0:1)+' / 1';
  $('#edicts').innerHTML = GLOBAL_EDICTS.map(e=>{
    const wait=remaining(state,e.id);
    return `<button data-edict="${e.id}" ${wait||state.edict?'disabled':''}>
      ${icon(e.icon)}${e.title}<small>${state.edict===e.id?'已颁布':wait?'冷却 '+wait+' 季':icon('clock')+e.cooldown+' 季'}</small>${chevron}</button>`;
  }).join('');
}
let latestLog;
function history() {
  const log = state.empire.log;
  const key=[log.length,state.orders.length,state.empire.turn].join('/');
  if (latestLog?.log===log && latestLog.key===key) return;
  latestLog={log,key};
  const logs=$('#logs');
  logs.replaceChildren();
  const rows=[...log,{turn:0,orders:['高领主就任，帝国摄政权限已授予。','星语链路已建立。神皇庇佑。']}];
  if(state.orders.length) rows.unshift({turn:state.empire.turn,orders:[...state.orders].reverse(),pending:true});
  for (const row of rows) {
    const block=document.createElement('div');
    const time=document.createElement('time');
    time.textContent=date(row.turn)+(row.pending?' · 本季批示':'');
    block.append(time);
    for (const message of row.orders) {
      const line=document.createElement('p');
      if (message?.kind==='legend') {
        line.className='legend-log';
        const sender=document.createElement('b');
        sender.textContent=message.name;
        const verdict=document.createElement('strong');
        verdict.textContent=message.decision;
        line.append(sender,' · '+message.title,verdict);
        if(message.result) line.append(' '+message.result);
      } else {
        line.textContent=message;
        if(String(message).startsWith('暗面回执')) line.className='receipt';
      }
      block.append(line);
    }
    if(row.review){
      const review=document.createElement('strong');
      review.textContent=row.review;
      block.append(review);
    }
    logs.append(block);
  }
  logs.scrollTop=0;
}
function render() {
  const current=audioSnapshot(state);
  feedback(lastAudio,current);
  lastAudio=current;
  const saved=save(state);
  $('#sync').textContent = saved?'本机已存档':'无法存档';
  $('#sync').classList.toggle('offline',!saved);
  stats();
  identity(state);
  regalia(state);
  archiveStatus(state);
  renderMind(state.lord);
  const ended=!!state.ending;
  $('#galaxy').hidden=$('#hall').hidden=$('aside').hidden=ended;
  $('#ending').hidden=!ended;
  if(ended) {
    if(terminal(state)) {
      const night=state.ending==='night';
      $('#ending').innerHTML=`<div class="obituary">
        <div class="funeral">${crest}<h2>${night?'泰拉永夜 · 星炬熄灭':'太阳星域沦陷 · 帝国覆灭'}</h2></div>
        <div class="memorial"><p>${night?'黄金王座最后一组线圈冷却。银河彼端，所有领航员同时失去了故乡。':'星炬熄灭了。'}最后一份求援电报来自黄金王座脚下。书吏依律呈送，却已找不到一枚仍具效力的印玺。</p>
        <p>泰拉议会不复存在。此时间线已终结，无法继任。</p>
        <button class="heir" data-report>生成帝国编年史战报</button>
        <button class="primary" data-restart>销毁时间线 · 开启新纪元</button></div></div>`;
    } else succession(state);
    const result=[...state.files,...state.routines].find(f=>f.result && f.eventId===state.lastDecision);
    if(result) {
      const line=document.createElement('div');
      line.className='result';
      line.textContent='末次批示 · '+result.result;
      $('#ending').prepend(line);
    }
    if(!$('#reliquary').open) window.scrollTo(0,0);
    return;
  }
  drawMap(state);
  files();
  officePanels(state);
  cabinet();
  history();
}
function nextFile() {
  if (!state.files.every(f=>artwork.has(f.eventId))) artwork.clear();
  openFile((pendingHearing(state)??state.files.find(f=>f.choice===null))?.eventId);
  render();
}
function reset() {
  restore(newGame(Math.random,state.unlockedRelicIds,state.archive));
}
function restore(next) {
  state=next;
  soundLabel();
  archiveStatus(state,true);
  latestLog=undefined;
  artwork.clear();
  $('#verdict').hidden=true;
  resetMap();
  lastAudio=undefined;
  $('#routine').open=$('#directory').open=false;
  previous={};
  layout();
  nextFile();
  window.scrollTo(0,0);
}
function confirmOrder(title, body, label, action) {
  dialog.innerHTML=`<h2 id="dialogTitle">${title}</h2>${body}
    <div class="actions"><button>返回</button><button class="primary">${label}</button></div>`;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.querySelector('.primary').onclick=()=>{
    dialog.close();
    action();
  };
  dialog.showModal();
  dialog.scrollTop=0;
}
function info(title,body) {
  dialog.innerHTML=`<h2 id="dialogTitle">${title}</h2>${body}<button class="primary">返回终端</button>`;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.showModal();
  dialog.scrollTop=0;
}
$('#soul').onclick=()=>info('领主心理防线 · 四神注视',gazeReport(state.lord));
$('#settings').onclick=()=>info('终端规程',`<p>点击铭牌上的忠诚与腐化条查看四神注视。每季通常审阅三份公文，可另颁一道政令。政令冷却从颁布当季算起。盖印后，出身特质给予一项支柱加成。</p>
  <p>点击星图节点，每季可花 8 后勤或军力增援一域，防线最多恢复 ${22+powers(state.lord).aidBonus}。防线降至 15 会停税并拖累军力，恢复至 30 解围。太阳星域归零即帝国覆灭。</p>
  <p>审校存疑也可能是真报。每季可搁置一份普通公文，积压增加，屡次拖延会招致问责。遇面圣质询须先答复。</p>
  <p>公文先批后验。供奉预言圣物可见方向。暗面电报批后显示实际变化，次季收到正式回执。</p>
  <p>王座稳定性不高于 25，星炬告急。归零后无法继任。可颁布黑衣舰队灵能者大征召或火星紧急维护令恢复王座。</p>
  <p>第 17 季与第 37 季进入新时代。星图可派遣两支远征队。派系好感达到 85 时献礼，圣物图鉴跨时间线保留。</p>
  <p>日常烂账可暂缓。每份未批积压 +9，盖印时超过 80，四项支柱各减 3。焚毁案卷会招致追报。</p>
  <p>常驻议会好感达到 65 可在相关公文请求协助。展开特权机构名录查看各机构的响应条件。</p>
  <p>任一支柱归零，高领主即刻陨落。继任者从下一季执政，接手未结追报与政令冷却。殉职当季计入任期。</p>
  <p>本机自动存档。进入帝国档案馆可生成战报，或用数据晶板在设备间转移存档。</p>`);
$('#lineage').onclick=()=>info('泰拉先贤殉职录',lineage(state.empire.deadLordsHistory));
$('#destroy').onclick=()=>confirmOrder('彻底销毁当前帝国时间线',
  '<p>此令将永久抹去历代高领主、殉职录、帝国编年史与全部追报。新纪元将从 001.M42 第 1 季度开始。圣物图鉴与档案馆成就永久保留。此操作无法撤销。</p>',
  '确认销毁',reset);
$('#ending').onclick=event=>{
  if(event.target.closest('[data-report]')) return openArchive(state,restore,'report');
  if(event.target.closest('[data-heir]')) return $('#vault').click();
  if(event.target.closest('[data-restart]')) return $('#destroy').click();
  const btn=event.target.closest('[data-successor]');
  if (!btn || !succeed(state,Number(btn.dataset.successor))) return;
  previous={};
  nextFile();
  window.scrollTo(0,0);
};
$('#files').onclick=event=>{
  const btn=event.target.closest('button');
  if(!btn) return;
  if(btn.hasAttribute('data-slot')) {
    const id=state.files[Number(btn.dataset.slot)].eventId;
    openFile(active===id?null:id);
    files();
    if(!active) return;
    if(!EVENTS.get(active).isCataclysm) play('relay');
  } else if(btn.hasAttribute('data-defer')?defer(state,active):decide(state,active,Number(btn.dataset.index))) {
    if(!pendingHearing(state)) reveal(state.files.find(f=>f.eventId===active));
    play('seal');
    nextFile();
  }
  const target=$('.open') || $('#advance');
  if(state.ending) return;
  const top=target.getBoundingClientRect().top;
  if(pendingHearing(state)) {
    // 上一件的行内回执正好在质询之前，避免浮动回执遮住答复。
    $('#verdict').hidden=true;
    const receipt=target.previousElementSibling.querySelector('.result');
    receipt.style.scrollMarginTop=getComputedStyle(target).scrollMarginTop;
    receipt.scrollIntoView({block:'start'});
  } else if(top<$('header').offsetHeight || top>innerHeight*.55) {
    target.scrollIntoView({block:'start'});
  }
};
$('#edicts').onclick=event=>{
  const btn=event.target.closest('button');
  if(!btn || btn.disabled) return;
  const e=GLOBAL_EDICTS.find(item=>item.id===btn.dataset.edict);
  confirmOrder(e.title,`<p>${e.text}</p>${edictCosts(e)}<p>冷却 ${e.cooldown} 季 · 消耗本季度政令额度</p>`,'颁布政令',()=>{
    if(enact(state,e.id)) { play('seal'); render(); }
  });
};
$('#redTape').onclick=event=>{
  const btn=event.target.closest('button[data-slip]');
  if (btn && expedite(state,btn.dataset.slip,Number(btn.dataset.choice))) {
    reveal(state.routines.find(f=>f.eventId===btn.dataset.slip));
    play('seal');
    render();
  }
};
$('#advance').onclick=()=>{
  if(advance(state)) {
    $('#verdict').hidden=true;
    play('seal');
    nextFile();
    window.scrollTo(0,0);
  }
};
nextFile();
