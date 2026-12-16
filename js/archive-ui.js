import { ACHIEVEMENTS } from './data/achievements.js';
import { REWARDS } from './archive.js';
import { chronicle, paginate, drawReport } from './chronicle.js';
import { encodeTablet, decodeTablet, restoreTablet } from './tablet.js';
import { soundEnabled, setSound, play } from './audio.js';
import { icon } from './icons.js';
import { date } from './engine.js';

const $=selector=>document.querySelector(selector);
const modal=$('#archiveHall');
const badge=a=>`<span class="insignia">${icon(a.icon)}</span>`;
const counter=s=>s.archive.unlocked.length+'/'+ACHIEVEMENTS.length;
let notified, timer;
export function archiveStatus(s,reset=false) {
  const ids=s.archive.unlocked;
  $('#archive').innerHTML=icon('book')+'帝国档案馆 <span>'+counter(s)+'</span>';
  const banner=$('#honor');
  if(reset) banner.hidden=true;
  const fresh=notified && !reset?ACHIEVEMENTS.filter(a=>ids.includes(a.id) && !notified.has(a.id)):[];
  notified=new Set(ids);
  if(!fresh.length) return;
  const gifts=REWARDS.filter(r=>ids.length-fresh.length<r.milestone && ids.length>=r.milestone);
  banner.innerHTML=badge(fresh[0])+`<div><small>泰拉帝国档案馆 · 授勋</small>
    <b>${fresh.map(a=>a.name).join(' · ')}</b>
    ${gifts.map(r=>`<div>传世圣物已入藏 · ${r.name}</div>`).join('')}</div>`;
  banner.hidden=false;
  play('honor');
  clearTimeout(timer);
  timer=setTimeout(()=>banner.hidden=true,4300);
}

function gallery(s) {
  const {unlocked,martyrs,voyages}=s.archive;
  return `<div class="honors-total"><b>授勋 ${counter(s)}</b>历世殉职 ${martyrs} 任　远征返航 ${voyages} 次</div>
    <div class="rewards">${REWARDS.map(r=>`<div class="${unlocked.length>=r.milestone?'earned':''}">
      ${icon('crown')}<span>${r.milestone} 枚印记</span><b>${unlocked.length>=r.milestone?r.name:'未启封'}</b></div>`).join('')}</div>
    <div class="medals">${ACHIEVEMENTS.map(a=>{
      const done=unlocked.includes(a.id);
      return `<section class="medal ${done?'earned':''}" data-medal="${a.id}">
        ${badge(a)}<div><b>${a.name}</b><span>${done?'已授勋':'未达成'}</span>
        <p>${done?a.condition:a.hint}</p></div></section>`;
    }).join('')}</div>`;
}

async function copy(text,field,notice,label) {
  field.value=text;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    field.hidden=false;
    field.focus();
    field.select();
    field.setSelectionRange(0,text.length);
    let copied=false;
    try { copied=document.execCommand('copy'); } catch {}
    if(!copied) {
      notice.textContent='已选中文本，请长按复制或使用系统复制快捷键。';
      return;
    }
  }
  notice.textContent=label+'已复制。';
}

function reportPanel(s,body) {
  const r=chronicle(s);
  body.innerHTML=`<div class="archive-actions">
      <button id="downloadReport">${icon('seal')}下载战报图片</button>
      <button id="copyReport">${icon('scroll')}复制纯文本战报</button></div>
    <div id="reportStatus" role="status"></div>
    <textarea aria-label="纯文本战报" id="reportText" readonly hidden></textarea>
    <div id="volumes"></div><canvas id="chronicle" aria-label="帝国兴衰编年史战报"></canvas>`;
  const canvas=$('#chronicle'),notice=$('#reportStatus');
  $('#copyReport').onclick=()=>copy(r.text,$('#reportText'),notice,'纯文本战报');
  const pages=paginate(r);
  let index=0;
  const draw=()=>{
    drawReport(canvas,r,pages,index);
    if(pages.length>1) {
      $('#volumes').innerHTML=`<button data-step="-1" ${index?'':'disabled'}>上一卷</button>
        第 ${index+1} / ${pages.length} 卷 · 下载当前卷
        <button data-step="1" ${index<pages.length-1?'':'disabled'}>下一卷</button>`;
    }
  };
  $('#volumes').onclick=e=>{
    const step=e.target.closest('button:enabled')?.dataset.step;
    if(step) {index+=Number(step);draw();}
  };
  draw();
  $('#downloadReport').onclick=()=>{
    const filename=`泰拉编年史-Q${r.quarter}-${index+1}.png`;
    canvas.toBlob(blob=>{
      if(!blob) {notice.textContent='图片生成失败，请复制纯文本战报。';return;}
      const link=document.createElement('a');
      link.href=URL.createObjectURL(blob);
      link.download=filename;
      body.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      notice.textContent='已生成 '+filename;
    },'image/png');
  };
}

function tabletPanel(s,body,onRestore) {
  body.innerHTML=`<p>晶板保存本机的时间线、成就、圣物和蜂鸣偏好。跨设备恢复时，请在另一端粘贴完整存档码。</p>
    <button id="exportTablet">${icon('scroll')}导出数据晶板（复制存档码）</button>
    <textarea id="exportCode" aria-label="已导出的存档码" readonly hidden></textarea>
    <div id="copyStatus" role="status"></div>
    <label for="importCode">粘贴存档码</label><textarea id="importCode" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
    <button id="importTablet">${icon('vault')}导入数据晶板（恢复进度）</button>
    <div id="importStatus" role="status"></div>
    <div class="archive-actions" id="applyPanel" hidden><button id="cancelRestore">取消</button><button id="applyRestore">确认替换时间线</button></div>`;
  const code=$('#importCode'), panel=$('#applyPanel'), notice=$('#importStatus');
  let pending;
  const cancel=()=>{ pending=null; panel.hidden=true; notice.textContent=''; };
  $('#exportTablet').onclick=()=>{
    const field=$('#exportCode');
    field.hidden=false;
    copy(encodeTablet(s,soundEnabled()),field,$('#copyStatus'),'存档码');
  };
  code.oninput=cancel;
  $('#cancelRestore').onclick=cancel;
  $('#importTablet').onclick=()=>{
    cancel();
    try {
      pending=decodeTablet(code.value);
      const {state:next}=pending;
      notice.textContent=`${date(next.empire.turn)} · ${next.lord.name} · 王座 ${next.empire.throneStability} · 成就 ${counter(next)}。确认将覆盖本机时间线与音效偏好，永久收藏合并，累计次数取较大值。建议先导出原进度。`;
      panel.hidden=false;
      panel.scrollIntoView({block:'nearest'});
    } catch(error) { notice.textContent=error.message; }
  };
  $('#applyRestore').onclick=()=>{
    if(!pending) return;
    let restored;
    try { restored=restoreTablet(pending,s); }
    catch(error) { notice.textContent=error.message; return; }
    setSound(pending.sound);
    modal.close();
    onRestore(restored);
  };
}

export function openArchive(s,onRestore,start='medals') {
  modal.innerHTML=`<div class="archive-head">
      <div class="vault-head"><h2 id="archiveTitle">${icon('book')}泰拉帝国档案馆</h2><button id="exitHall">返回终端 ×</button></div>
      <nav class="archive-nav" aria-label="档案分类">
        <button data-view="medals">成就殿堂</button>
        <button data-view="report">生成帝国编年史战报</button>
        <button data-view="tablet">数据晶板</button>
      </nav></div><div id="archiveBody"></div>`;
  const body=$('#archiveBody');
  const show=tab=>{
    modal.querySelectorAll('[data-view]').forEach(btn=>btn.setAttribute('aria-pressed',String(tab===btn.dataset.view)));
    if(tab==='report') reportPanel(s,body);
    else if(tab==='tablet') tabletPanel(s,body,onRestore);
    else body.innerHTML=gallery(s);
    modal.scrollTop=0;
  };
  modal.querySelectorAll('[data-view]').forEach(btn=>btn.onclick=()=>show(btn.dataset.view));
  $('#exitHall').onclick=()=>modal.close();
  modal.onclose=()=>modal.replaceChildren();
  modal.showModal();
  show(start);
}
