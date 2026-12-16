import { allowed, visible } from './warp.js';
import { renderMind, gazeReport, mindCosts, interventionHint } from './warp-ui.js';
import { favors, requirements, agencyTags, officePanels } from './office-ui.js';
import { expedite, EVENTS, KEYS, date, newGame, load, save, decide, remaining, enact, ready, advance, succeed } from './engine.js';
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
function impacts(action) {
  const {effects,favor}=action;
  return '<span class="effects">'+Object.entries(effects).map(([k,v])=>
    `<span class="${v>0?'up':'loss'}">${names[k][1]}${(v>0?'+':'')+v}</span>`
  ).join('')+favors(favor)+mindCosts(action)+'</span>';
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

const artwork = new Map();
function files() {
  const left = state.files.filter(f=>f.choice===null);
  $('#count').textContent = '已批示  '+(3-left.length)+' / 3';
  $('#files').innerHTML = state.files.map(({eventId,choice},i)=>{
    const e = EVENTS.get(eventId);
    const done = choice!==null, open = active===eventId;
    const follow = CHAIN_EVENTS.includes(e);
    return `<article class="${e.legendCharacter?'legend ':''}${open?'open':''} ${done?'done':''}">
      <button class="cover" data-id="${eventId}" aria-expanded="${open}">
        ${legendPlate(e)}
        <canvas aria-hidden="true"></canvas>
        <span class="meta"><em>${done?'已批':INTERVENTIONS.includes(e)?'急令':follow?'追报':'待批'}</em> NO. 0${i+1} <i></i> ${e.legendCharacter?'加密直连':e.source}</span>
        <span class="title">${e.title}</span>${chevron}
      </button>
      ${open?`<div class="paper">${agencyTags(e,state.empire)}${replyText(e)}<p>${e.text}</p>
        ${done?`<div class="signed">已批示 · ${e.choices[choice].label}</div>`:
          e.choices.map((c,j)=>{
            if (!visible(state.lord,c)) return '';
            return `<button class="option ${c.minCorruption?'forbidden':''}" data-index="${j}" ${allowed(state,c)?'':'disabled'}>
              <span><b>${'ABCD'[j]}</b>${c.minCorruption?'禁忌低语 · ':''}${c.label}</span>
              ${requirements(c)}${interventionHint(c)}${impacts(c)}</button>`;
          }).join('')}
      </div>`:''}</article>`;
  }).join('');
  document.querySelectorAll('canvas').forEach((canvas,i)=>{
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
  if (latestLog===log && $('#logs').childElementCount===log.length+1) return;
  latestLog=log;
  const logs=$('#logs');
  logs.replaceChildren();
  const rows=[...log,{turn:0,orders:['高领主就任，帝国摄政权限已授予。','星语链路已建立。神皇庇佑。']}];
  for (const row of rows) {
    const block=document.createElement('div');
    const time=document.createElement('time');
    time.textContent=date(row.turn);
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
      } else line.textContent=message;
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
  const saved=save(state);
  $('#sync').textContent = saved?'本机已存档':'无法存档';
  $('#sync').classList.toggle('offline',!saved);
  stats();
  identity(state);
  renderMind(state.lord);
  const ended=!!state.ending;
  $('#hall').hidden=$('aside').hidden=ended;
  $('#ending').hidden=!ended;
  if(ended) {
    succession(state);
    window.scrollTo(0,0);
    return;
  }
  files();
  officePanels(state);
  cabinet();
  history();
}
function nextFile() {
  if (!state.files.every(f=>artwork.has(f.eventId))) artwork.clear();
  active=state.files.find(f=>f.choice===null)?.eventId;
  render();
}
function reset() {
  state=newGame();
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
$('#settings').onclick=()=>info('终端规程',`<p>点击铭牌上的忠诚与腐化条查看四神注视。每季审阅三份公文，可另颁一道政令。政令冷却从颁布当季算起。盖印后，出身特质给予一项支柱加成。</p>
  <p>日常烂账可暂缓。每份未批积压 +9，盖印时超过 80，四项支柱各减 3。焚毁案卷会招致追报。</p>
  <p>常驻议会好感达到 65 可在相关公文请求协助。展开特权机构名录查看各机构的响应条件。</p>
  <p>任一支柱归零，高领主即刻陨落。继任者从下一季执政，接手未结追报与政令冷却。殉职当季计入任期。</p>
  <p>本机自动存档。只有销毁时间线才会清除历代记录。</p>`);
$('#lineage').onclick=()=>info('泰拉先贤殉职录',lineage(state.empire.deadLordsHistory));
$('#destroy').onclick=()=>confirmOrder('彻底销毁当前帝国时间线',
  '<p>此令将永久抹去历代高领主、殉职录、帝国编年史与全部追报。新纪元将从 001.M42 第 1 季度开始。此操作无法撤销。</p>',
  '确认销毁',reset);
$('#ending').onclick=event=>{
  const btn=event.target.closest('[data-successor]');
  if (!btn || !succeed(state,Number(btn.dataset.successor))) return;
  previous={};
  nextFile();
  window.scrollTo(0,0);
};
$('#files').onclick=event=>{
  const btn=event.target.closest('button');
  if(!btn) return;
  if(btn.dataset.id) {
    active=active===btn.dataset.id?null:btn.dataset.id;
    files();
    if(!active) return;
  } else if(decide(state,active,Number(btn.dataset.index))) nextFile();
  const target=$('.open') || $('#advance');
  if(!state.ending && target.getBoundingClientRect().top < $('header').offsetHeight)
    target.scrollIntoView({block:'start'});
};
$('#edicts').onclick=event=>{
  const btn=event.target.closest('button');
  if(!btn || btn.disabled) return;
  const e=GLOBAL_EDICTS.find(item=>item.id===btn.dataset.edict);
  confirmOrder(e.title,`<p>${e.text}</p>${impacts(e)}<p>冷却 ${e.cooldown} 季 · 消耗本季度政令额度</p>`,'颁布政令',()=>{
    if(enact(state,e.id)) render();
  });
};
$('#redTape').onclick=event=>{
  const btn=event.target.closest('button[data-slip]');
  if (btn && expedite(state,btn.dataset.slip,Number(btn.dataset.choice))) render();
};
$('#advance').onclick=()=>{
  if(advance(state)) {
    nextFile();
    window.scrollTo(0,0);
  }
};
nextFile();
