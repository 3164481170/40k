import { EVENTS, KEYS, date, newGame, load, save, decide, remaining, enact, ready, advance } from './engine.js';
import { GLOBAL_EDICTS } from './data/edicts.js';
import { ENDINGS } from './data/endings.js';
import { CHAIN_EVENTS } from './data/events.js';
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
for(const [selector,name] of [['#hallTitle','scroll'],['#cabinet h2','crown'],['#history h2','book']]) {
  $(selector).insertAdjacentHTML('afterbegin',icon(name));
}
function layout() {
  document.querySelectorAll('details').forEach(el=>el.open=!narrow.matches);
}
layout();
narrow.addEventListener('change',layout);

function stats() {
  $('#date').innerHTML = icon('calendar') + date(state.turn);
  $('#stats').innerHTML = KEYS.map(k=>{
    const value = state.stats[k], diff = value-previous[k];
    return `<div class="pillar ${k} ${value<=20?'danger':''}" title="${names[k][2]}">
      <div class="badge">${icon(k)}</div>
      <div class="meter"><div>${names[k][0]}<strong>${value}</strong><small>/100</small>
      ${diff?`<b class="jump ${diff>0?'up':'loss'}">${diff>0?'+':''}${diff}</b>`:''}</div>
      <div class="track"><div style="width:${value}%"></div></div></div></div>`;
  }).join('');
  previous = {...state.stats};
}
function impacts(effects,exact=false) {
  return '<span class="effects">'+Object.entries(effects).map(([k,v])=>
    `<span class="${v>0?'up':'loss'}">${names[k][1]}${exact?(v>0?'+':'')+v:v>0?'↑':'↓'}</span>`
  ).join('')+'</span>';
}
const artwork = new Map();
function files() {
  const left = state.files.filter(f=>f.choice===null);
  $('#count').textContent = '已批示  '+(3-left.length)+' / 3';
  $('#files').innerHTML = state.files.map(({eventId,choice},i)=>{
    const e = EVENTS.get(eventId);
    const done = choice!==null, open = active===eventId;
    const follow = CHAIN_EVENTS.includes(e);
    return `<article class="${open?'open':''} ${done?'done':''}">
      <button class="cover" data-id="${eventId}" aria-expanded="${open}">
        <canvas aria-hidden="true"></canvas>
        <span class="meta"><em>${done?'已批':follow?'追报':'待批'}</em> NO. 0${i+1} <i></i> ${e.source}</span>
        <span class="title">${e.title}</span>${chevron}
      </button>
      ${open?`<div class="paper"><p>${e.text}</p>
        ${done?`<div class="signed">已批示 · ${e.choices[choice].label}</div>`:
          e.choices.map((c,j)=>`<button class="option" data-index="${j}"><span><b>${'ABC'[j]}</b>${c.label}</span>${impacts(c.effects)}</button>`).join('')}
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
function history() {
  const logs=$('#logs');
  logs.replaceChildren();
  const rows=[...state.log,{turn:0,orders:['高领主就任，帝国摄政权限已授予。','星语链路已建立。神皇庇佑。']}];
  for (const row of rows) {
    const block=document.createElement('div');
    const time=document.createElement('time');
    time.textContent=date(row.turn);
    block.append(time);
    for (const message of row.orders) {
      const line=document.createElement('p');
      line.textContent=message;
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
  const ended=!!state.ending;
  $('#hall').hidden=$('aside').hidden=ended;
  $('#ending').hidden=!ended;
  if(ended) {
    const [title,text]=ENDINGS[state.ending];
    $('#ending').innerHTML=`${crest}<small>${names[state.ending][0]}崩溃 · 统治终止</small>
      <h2>${title}</h2><p>${text}</p><button class="primary">重开新纪元</button>`;
    $('#ending button').onclick=reset;
    window.scrollTo(0,0);
    return;
  }
  files();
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
}
$('#settings').onclick=()=>confirmOrder('终端设置',`<p>每季审阅三份公文，可另颁一道政令。任一支柱归零，统治即告终结。政令冷却从颁布当季算起。</p>
  <p>本机自动存档。重开将覆盖本纪元的全部记录。</p>`,'重开新纪元',reset);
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
  confirmOrder(e.title,`<p>${e.text}</p>${impacts(e.effects,true)}<p>冷却 ${e.cooldown} 季 · 消耗本季度政令额度</p>`,'颁布政令',()=>{
    if(enact(state,e.id)) render();
  });
};
$('#advance').onclick=()=>{
  if(advance(state)) {
    nextFile();
    window.scrollTo(0,0);
  }
};
nextFile();
