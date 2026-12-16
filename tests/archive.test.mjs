import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advance, decide, enact, launch, succeed, load, save, SAVE_KEY } from '../js/engine.js';
import { ACHIEVEMENTS } from '../js/data/achievements.js';
import { IMPERIAL_RELICS } from '../js/data/relics.js';
import { award, ARCHIVE_KEY, REWARDS } from '../js/archive.js';
import { grant, VAULT_KEY } from '../js/vault.js';
import { encodeTablet, decodeTablet, restoreTablet } from '../js/tablet.js';
import { chronicle } from '../js/chronicle.js';
import { AUDIO_KEY } from '../js/audio.js';

const first=()=>0;
const fresh=()=>newGame(first);
const has=(s,id)=>s.archive.unlocked.includes(id);
function seal(s) {
  for (const f of [...s.files,...s.routines]) f.choice??=0;
  assert.ok(advance(s,()=>.99));
}
function sign(s,eventId,index=0) {
  s.files[0]={eventId,choice:null};
  assert.ok(decide(s,eventId,index,first));
}
function store(t) {
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  const db=new Map();
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)
  }});
  t.after(()=>{
    if(old) Object.defineProperty(globalThis,'localStorage',old);
    else delete globalThis.localStorage;
  });
  return db;
}

test('就任季不算整季，满十二季授勋，进入第 45 季授勋',()=>{
  const s=fresh();
  for(let i=0;i<11;i++) seal(s);
  assert.ok(has(s,'seal') && !has(s,'mortal'));
  seal(s);
  assert.ok(has(s,'mortal'));
  s.empire.turn=43;
  award(s);
  assert.ok(!has(s,'beacon'));
  seal(s);
  assert.ok(has(s,'beacon'));
});

test('只计明确批准的灭绝令，跨继任保留，重开只保留授勋',t=>{
  store(t);
  const s=fresh();
  sign(s,'legend_evt_hunger_1');
  assert.equal(s.empire.exterminatus,0);
  sign(s,'legend_evt_hunger_1',1);
  for(let i=0;i<3;i++) sign(s,'warp_evt_edict',1);
  assert.equal(s.empire.exterminatus,4);
  assert.ok(!has(s,'tyrant'));
  s.lord.stats.stability=1;
  sign(s,'harvest');
  assert.ok(succeed(s,0,first));
  sign(s,'warp_evt_edict',1);
  assert.ok(has(s,'tyrant'));
  assert.ok(!decide(s,'warp_evt_edict',1));
  assert.equal(s.empire.exterminatus,5);
  assert.ok(save(s));
  assert.ok(has(fresh(),'tyrant'));
  assert.equal(fresh().empire.exterminatus,0);
});

test('四神须同时注视，净化打断连续四季的高腐化，殉职季不算存活',()=>{
  const s=fresh();
  Object.assign(s.lord.warpGaze,{khorne:25,tzeentch:30,nurgle:30,slaanesh:30});
  assert.ok(!has(s,'pawn'));
  sign(s,'warp_evt_edict',1);
  assert.ok(has(s,'pawn'));
  s.lord.corruption=75;
  seal(s);
  assert.equal(s.lord.warpQuarters,1);
  assert.ok(enact(s,'warp_memory'));
  assert.equal(s.lord.warpQuarters,0);
  s.lord.corruption=75;
  for(let i=0;i<3;i++) seal(s);
  assert.ok(!has(s,'walker'));
  const doomed=structuredClone(s);
  doomed.empire.throneStability=1;
  seal(doomed);
  assert.ok(!has(doomed,'walker'));
  seal(s);
  assert.ok(has(s,'walker'));
});

test('禁忌收藏家必须同时供奉三件并存活，堕落时不授予',()=>{
  const s=fresh();
  for(const id of ['dial','obelisk']) grant(s,id);
  s.lord.equippedRelics=['stone','dial','obelisk'];
  const doomed=structuredClone(s);
  doomed.lord.corruption=85;
  seal(doomed);
  assert.ok(has(doomed,'erased') && !has(doomed,'forbidden'));
  assert.doesNotMatch(chronicle(doomed).text,new RegExp(doomed.lord.name));
  seal(s);
  assert.ok(has(s,'forbidden'));
});

test('殉职和远征可跨时间线累计，读档、返航待签与重复点击不重复计数',t=>{
  store(t);
  for(let i=1;i<=5;i++) {
    const s=fresh();
    s.lord.stats.stability=1;
    sign(s,'harvest');
    assert.ok(save(s));
    assert.equal(load().archive.martyrs,i);
    assert.equal(has(load(),'martyr'),i===5);
  }
  const s=fresh();
  s.archive.voyages=5;
  assert.ok(launch(s,'solar',first) && launch(s,'ultima',first));
  assert.ok(has(s,'fleet'));
  for(let i=0;i<3;i++) seal(s);
  assert.ok(!has(s,'trader'));
  assert.ok(decide(s,'rogue_evt_ark',0));
  assert.ok(!decide(s,'rogue_evt_ark',0));
  assert.ok(has(s,'trader'));
  assert.ok(save(s));
  assert.equal(fresh().archive.voyages,6);
});

test('常规收藏独立达成，档案馆三件专供圣物只在 5、10、15 项解锁',()=>{
  assert.equal(new Set(ACHIEVEMENTS.map(a=>a.id)).size,20);
  const s=fresh();
  for(const r of IMPERIAL_RELICS) grant(s,r.id);
  award(s);
  assert.ok(has(s,'machine') && has(s,'keeper'));
  assert.equal(s.unlockedRelicIds.length,24);
  assert.ok(launch(s,'solar',first));
  for(let i=0;i<3;i++) seal(s);
  assert.ok(decide(s,'rogue_evt_ark',0));
  assert.equal(s.unlockedRelicIds.length,24);
  assert.equal(s.empire.segmentums.solar.titheYield,1.5);
  assert.deepEqual(REWARDS.map(r=>r.id),['sigil','auric','atlas']);
  const tally=fresh();
  for(const [i,a] of ACHIEVEMENTS.entries()) {
    tally.archive.unlocked.push(a.id);
    award(tally);
    award(tally);
    const count=Math.min(3,Math.floor((i+1)/5));
    assert.deepEqual(tally.unlockedRelicIds.slice(4),REWARDS.slice(0,count).map(r=>r.id));
  }
});

test('升级旧档仅追溯有凭据的记录，暗面回执与占位行只计一次',t=>{
  const db=store(t);
  const s=fresh();
  s.empire.turn=12;
  s.lord.reignQuarters=13;
  s.lord.stats.stability=1;
  sign(s,'harvest');
  s.empire.log.push({turn:11,orders:['返航战报 · 圣契方舟 · ??? 亚空间干扰，回执待收',
    {kind:'legend',decision:'批准外环灭绝令'},'一纸灭绝令 · 批准灭绝令 · 信仰 +8']});
  s.empire.pendingReports.push({due:13,order:'返航战报 · 圣契方舟 · 签收',summary:'远东边疆'});
  s.version=6;
  delete s.archive;
  delete s.lord.warpQuarters;
  delete s.empire.exterminatus;
  db.set(SAVE_KEY,JSON.stringify(s));
  const migrated=load();
  assert.equal(migrated.version,7);
  assert.equal(migrated.empire.exterminatus,2);
  assert.equal(migrated.archive.voyages,1);
  assert.equal(migrated.archive.martyrs,1);
  assert.ok(has(migrated,'mortal') && has(migrated,'seal'));
  assert.ok(save(migrated));
  assert.deepEqual(load(),migrated);
});

test('中文晶板完整保留在途队伍、继任与终局，战报不重复抄录最后一任',()=>{
  const s=fresh();
  assert.ok(launch(s,'ultima',first));
  const check=()=>{
    const code=encodeTablet(s,false);
    assert.deepEqual(decodeTablet(code.slice(0,100)+' \n'+code.slice(100)),{state:s,sound:false});
  };
  check();
  s.lord.stats.stability=1;
  sign(s,'harvest');
  check();
  assert.equal(chronicle(s).lords.length,1);
  assert.ok(succeed(s,0,first));
  s.empire.throneStability=1;
  seal(s);
  check();
  assert.equal(chronicle(s).lords.length,2);
  assert.match(chronicle(s).text,/泰拉永夜/);
  assert.match(chronicle(s).text,/黄金王座 0\/100/);
});

test('跨设备合并永久收藏和计数，重复导入保持幂等，不覆盖其他站点数据',t=>{
  const db=store(t);
  db.set('other','outside');
  const s=fresh(),current=fresh();
  assert.ok(enact(s,'throne_repair'));
  s.archive.voyages=4;
  current.archive={martyrs:3,voyages:2,unlocked:['bastion','legend','seal','clear']};
  grant(current,'scribe');
  grant(s,'phase');
  const code=encodeTablet(s,false);
  const restored=restoreTablet(decodeTablet(code),current);
  assert.deepEqual(restored.archive,{unlocked:['edict','bastion','legend','seal','clear'],martyrs:3,voyages:4});
  assert.ok(['sigil','scribe','phase'].every(id=>restored.unlockedRelicIds.includes(id)));
  assert.deepEqual(restoreTablet(decodeTablet(code),restored),restored);
  assert.deepEqual(load(),restored);
  assert.equal(db.get(AUDIO_KEY),'off');
  assert.equal(db.get('other'),'outside');
});

test('损坏、未知版本、非法 ID 和越权圣物不能写盘，写入失败回滚全部键',t=>{
  const db=store(t);
  const s=fresh();
  assert.ok(save(s));
  db.set(AUDIO_KEY,'on');
  const old=new Map(db);
  const code=encodeTablet(s,true);
  for(const bad of [code.slice(0,-10),code.replace('TERRA8','TERRA9'),code.slice(0,80)+'!'+code.slice(81)])
    assert.throws(()=>decodeTablet(bad));
  for(const mutate of [x=>x.files[0].eventId='unknown',x=>x.unlockedRelicIds.push('auric'),
    x=>x.archive.unlocked.push('fake'),x=>x.empire.turn=-1,x=>x.lord.stats.faith=101]) {
    const x=structuredClone(s);
    mutate(x);
    assert.throws(()=>decodeTablet(encodeTablet(x,true)));
  }
  assert.deepEqual(db,old);
  const incoming=fresh();
  grant(incoming,'phase');
  enact(incoming,'tithe');
  for(const failAt of [VAULT_KEY,ARCHIVE_KEY,AUDIO_KEY,SAVE_KEY]) {
    const limited={...localStorage,setItem(k,v){
      if(k===failAt) throw Error('quota');
      db.set(k,v);
    }};
    assert.throws(()=>restoreTablet({state:incoming,sound:false},s,limited),/存储空间/);
    assert.deepEqual(db,old);
  }
});
