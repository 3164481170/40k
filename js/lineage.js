import { favors } from './office-ui.js';
import { date, KEYS, startingStats } from './engine.js';
import { originOf, BASELINE } from './data/origins.js';
import { icon, crest } from './icons.js';

const labels = {logistics:'后勤', stability:'稳固', military:'军力', faith:'信仰'};
const passive = o=>`${o.trait} · 每季${labels[o.bonus]} +1`;

// 姓名与墓志铭均来自本地存档。
function escape(value) {
  const node = document.createElement('span');
  node.textContent = value;
  return node.innerHTML;
}

export function identity({lord,empire,ending}) {
  const origin = originOf(lord.origin);
  document.querySelector('#identity').innerHTML=`
    <b>${icon(origin.icon)}${escape(lord.name)}</b>
    <span>${origin.title} · 在位 ${lord.reignQuarters} 季${ending?' · 已殉职':''}</span>
    <span class="trait">${passive(origin)}</span>`;
  document.querySelector('#lineage').innerHTML=icon('book')+'殉职录 · '+empire.deadLordsHistory.length;
}

function memorial(record) {
  return `<div class="memorial">
    <small>${date(record.turn)} · ${escape(record.office)} · 在位 ${escape(record.reignQuarters)} 季</small>
    <h3>${escape(record.name)} · ${escape(record.title)}</h3>
    <p>${escape(record.cause)}</p>
    <blockquote>「${escape(record.epitaph)}」</blockquote>
  </div>`;
}

export function lineage(records) {
  if (!records.length) return '<p>尚无殉职记录。石匠已备好第一块墓碑，静候帝国的召令。</p>';
  return `<div class="archive">${[...records].reverse().map(memorial).join('')}</div>`;
}

function candidate({name,origin},index) {
  const o = originOf(origin);
  const stats = startingStats(origin);
  const values = KEYS.map(k=>{
    const delta = o.modifiers[k];
    return `<div class="${k}">${labels[k]}<strong>${stats[k]}</strong>
      <span class="${delta>0?'up':'loss'}">${delta>0?'+':''}${delta}</span></div>`;
  }).join('');
  return `<article class="nominee ${o.bonus}">
    <div class="office">${icon(o.icon)}${o.title}</div>
    <h3>${escape(name)}</h3>
    <div class="values">${values}</div>
    <div class="ties">${favors(o.ties)}</div>
    <p class="trait">✦　${passive(o)}</p>
    <button data-successor="${index}" class="primary" aria-label="授予${escape(name).replaceAll('"','&quot;')}印玺">${icon('seal')}授予印玺</button>
  </article>`;
}

export function succession({empire,candidates,ending,heirRelics}) {
  const legacy = ending==='treason'?'叛国清算 · 继任者的禁军、审判庭关系在出身修正外各 −10':
    empire.deadLordsHistory.at(-1).god?'王座丑闻 · 继任者前 3 季盖印时稳固各 −3':'';
  document.querySelector('#ending').innerHTML=`
    <div class="obituary">
      <div class="funeral">${crest}<h2>高领主陨落<span> · </span><br>泰拉紧急继任</h2></div>
      ${memorial(empire.deadLordsHistory.at(-1))}
    </div>
    ${legacy?`<div class="legacy">${legacy}</div>`:""}
    <button class="heir" data-heir>${icon('vault')}挑选传世圣物 · 已选 ${heirRelics.length}/3</button>
    <div class="heading"><h2>${icon('crown')}遴选继任者</h2>
      <span>重构基线 ${BASELINE} · 就任于 ${date(empire.turn+1)}</span>
    </div>
    <div id="nominees">${candidates.map(candidate).join('')}</div>`;
}
