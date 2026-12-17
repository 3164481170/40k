import { initDocket } from './docket.js';
import { initCauses } from './causality.js';
import { valid, SAVE_KEY } from './engine.js';
import { ARCHIVE_KEY, combine, award } from './archive.js';
import { AUDIO_KEY } from './audio.js';
import { VAULT_KEY } from './vault.js';
import { RELICS, STARTERS } from './data/relics.js';
import { RETURNS } from './expeditions.js';
import { GLOBAL_EDICTS } from './data/edicts.js';
import { SECTORS } from './galaxy.js';
import { ENDINGS } from './data/endings.js';

// FNV-1a 用于发现粘贴错误。编码公开，不提供保密性。
function checksum(bytes) {
  let hash=2166136261;
  for(const b of bytes) hash=Math.imul(hash^b,16777619);
  return (hash>>>0).toString(16).padStart(8,'0');
}

export function encodeTablet(state,sound) {
  const bytes=new TextEncoder().encode(JSON.stringify({state,sound}));
  const chunks=[];
  for(let i=0;i<bytes.length;i+=16384)
    chunks.push(String.fromCharCode(...bytes.subarray(i,i+16384)));
  return 'TERRA8.'+checksum(bytes)+'.'+btoa(chunks.join(''));
}

const string=v=>typeof v==='string';
const arrayOfStrings=v=>Array.isArray(v) && v.every(string);
const counter=n=>Number.isSafeInteger(n) && n>=0;
const edicts=new Set(GLOBAL_EDICTS.map(e=>e.id));
const message=v=>string(v) || (v?.kind==='legend' && [v.name,v.title,v.decision].every(string) &&
  (v.result===undefined || string(v.result)));

function validTablet({state:s,sound}) {
  if(typeof sound!=='boolean' || !valid(s)) return false;
  const {empire:e,lord,unlockedRelicIds:ids}=s;
  return counter(e.turn) && e.expeditions.every(v=>string(v.region) && Number.isFinite(v.roll)) &&
    e.delayedQueue.every(q=>counter(q.due)) && arrayOfStrings(ids) && new Set(ids).size===ids.length &&
    STARTERS.every(id=>ids.includes(id)) && ids.every(id=>RELICS.has(id) &&
      (RELICS.get(id).milestone??0)<=s.archive.unlocked.length) &&
    [lord.personalFlags,lord.seenBaseEventIds,e.worldFlags].every(arrayOfStrings) &&
    Object.keys(e.segmentums).length===Object.keys(SECTORS).length &&
    !Array.isArray(e.cooldowns) && typeof e.cooldowns==='object' &&
    Object.entries(e.cooldowns).every(([id,n])=>edicts.has(id) && counter(n)) &&
    (s.edict===null || edicts.has(s.edict)) &&
    s.orders.every(message) && e.log.every(row=>counter(row.turn) && row.orders.every(message) &&
      (row.review==null || string(row.review))) &&
    e.pendingReports.every(r=>message(r.order)) &&
    e.deadLordsHistory.every(r=>string(r.key) && Object.hasOwn(ENDINGS,r.key) && counter(r.turn) && counter(r.reignQuarters) &&
      [r.name,r.office,r.cause,r.title,r.epitaph].every(string)) &&
    [s.files,s.routines].every(list=>new Set(list.map(f=>f.eventId)).size===list.length &&
      list.every(f=>(f.result===undefined || string(f.result)) && (f.due===undefined || counter(f.due)))) &&
    s.files.every(f=>RETURNS.includes(f.eventId)?
      string(f.region) && Object.hasOwn(SECTORS,f.region) && (f.choice!==null || e.expeditions.some(v=>
        v.eventId===f.eventId && v.region===f.region && v.due<=e.turn)):
      f.region===undefined);
}

export function decodeTablet(code) {
  const parts=code.replace(/\s/g,'').split('.');
  if(parts.length!==3 || parts[0]!=='TERRA8') throw Error('无法识别晶板版本，请粘贴完整的 TERRA8 存档码。');
  try {
    const bytes=Uint8Array.from(atob(parts[2]),c=>c.charCodeAt(0));
    if(checksum(bytes)===parts[1]) {
      const snapshot=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
      initCauses(snapshot.state.empire);
      initDocket(snapshot.state.empire);
      if(validTablet(snapshot)) return snapshot;
    }
  } catch { /* 不将导入内容或底层异常写入界面 */ }
  throw Error('晶板校验失败，数据残缺或字段不兼容。原进度未变。');
}

// 解码和展示预览不写盘。确认后仅恢复本游戏的四个键，写入失败时回滚已改动的键。
export function restoreTablet(snapshot,current,storage=localStorage) {
  if(!validTablet(snapshot)) throw Error('晶板数据无效。');
  const {state,sound}=snapshot;
  const s={...state,archive:combine(state.archive,current.archive),
    unlockedRelicIds:[...new Set([...state.unlockedRelicIds,...current.unlockedRelicIds])]};
  award(s);
  const rows=[
    [VAULT_KEY,JSON.stringify({unlockedRelicIds:s.unlockedRelicIds})],
    [ARCHIVE_KEY,JSON.stringify(s.archive)],
    [AUDIO_KEY,sound?'on':'off'],
    [SAVE_KEY,JSON.stringify(s)]
  ];
  const undo=[];
  try {
    for(const [key,value] of rows) {
      const old=storage.getItem(key);
      storage.setItem(key,value);
      undo.push([key,old]);
    }
  } catch {
    for(const [key,value] of undo.reverse()) {
      if(value===null) storage.removeItem(key);
      else storage.setItem(key,value);
    }
    throw Error('本机无法保存晶板，请检查存储空间与浏览器权限。');
  }
  return s;
}
