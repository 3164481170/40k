import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, decide, advance, enact, succeed, expedite, reinforce, equip, launch, save, load, SAVE_KEY, EVENTS } from '../js/engine.js';
import { RELICS, STARTERS, IMPERIAL_RELICS, RELIC_CLASSES } from '../js/data/relics.js';
import { VAULT_KEY, grant, powers } from '../js/vault.js';
import { omen } from '../js/receipts.js';
import { routineMap } from '../js/bureau.js';
import { rotateGalaxy } from '../js/galaxy.js';
import { BASE_EVENTS, INTERVENTIONS } from '../js/data/packs/pack_throne_rogue.js';

const first=()=>0;
const fresh=()=>newGame(first);
function present(s,id) {
  s.files[0]={eventId:id,choice:null};
}
function seal(s) {
  for(const f of [...s.files,...s.routines]) f.choice??=0;
  assert.ok(advance(s,first));
}
function storage(t) {
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  const db=new Map();
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    setItem:(k,v)=>db.set(k,v),getItem:k=>db.get(k)??null
  }});
  t.after(()=>{
    if(original) Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  });
  return db;
}

test('四类各六件圣物，禁忌必有代价，所有新事件奖励均已注册',()=>{
  assert.equal(RELICS.size,27);
  assert.equal(STARTERS.length,4);
  for(const k of Object.keys(RELIC_CLASSES)) {
    const set=IMPERIAL_RELICS.filter(r=>r.category===k);
    if(k==='archive') {
      assert.deepEqual(set.map(r=>r.milestone),[5,10,15]);
      continue;
    }
    assert.equal(set.length,6);
    assert.equal(set.filter(r=>STARTERS.includes(r.id)).length,1);
    if(k==='forbidden') for(const {effects:e} of set)
      assert.ok(e.corruption>0 || e.favor?.custodes<0 || e.favor?.inquisition<0);
  }
  assert.equal(BASE_EVENTS.length,20);
  assert.equal(INTERVENTIONS.length,2);
  for(const e of [...BASE_EVENTS,...INTERVENTIONS]) {
    assert.match(e.eventId,/^(throne|rogue)_evt_/);
    assert.equal(EVENTS.get(e.eventId),e);
    for(const c of e.choices) if(c.grantRelicId) assert.ok(RELICS.has(c.grantRelicId));
  }
});

test('两类公文无预言时不提示，有预言时只显示方向，批后记录截断后的真实差额',()=>{
  const s=fresh(),file=s.files[0],routine=s.routines[0];
  const action=EVENTS.get(file.eventId).choices[0];
  const quick=routineMap.get(routine.eventId).choices[0];
  for(const c of [action,quick]) assert.equal(omen(s.lord,c),'');
  assert.ok(equip(s,0,'stone'));
  for(const c of [action,quick]) {
    const hint=omen(s.lord,c);
    assert.match(hint,/↑/);
    assert.match(hint,/↓/);
    assert.doesNotMatch(hint,/[0-9+−-]/);
  }
  s.lord.stats.logistics=99;
  s.empire.backlog=2;
  assert.ok(decide(s,file.eventId,0));
  assert.match(file.result,/后勤 \+1，稳固 -10.*暴风星域防线 -4/);
  assert.ok(expedite(s,routine.eventId,0));
  assert.match(routine.result,/内政 \+4，积压 -2/);
  seal(s);
  for(const f of [file,routine]) assert.ok(s.empire.log[0].orders.some(o=>o.includes(f.result)));
});

test('图鉴跨时间线保留，锁定、重复、超限、内政不足时不能换装',t=>{
  const db=storage(t);
  const s=fresh();
  assert.deepEqual(s.unlockedRelicIds,STARTERS);
  assert.ok(!equip(s,0,'phase'));
  for(const [i,id] of STARTERS.slice(0,3).entries()) assert.ok(equip(s,i,id));
  assert.ok(!equip(s,3,'stone') && !equip(s,0,'blood'));
  assert.ok(equip(s,1,'stone'));
  assert.equal(s.empire.council.administratum,42);
  assert.ok(equip(s,1,null));
  s.empire.council.administratum=1;
  assert.ok(!equip(s,0,'blood'));
  present(s,'throne_evt_minute');
  assert.ok(decide(s,'throne_evt_minute',0));
  assert.match(s.files[0].result,/新收录《星炬相位谐振仪》/);
  assert.ok(save(s));
  assert.ok(db.has(VAULT_KEY));
  assert.deepEqual(load(),s);
  db.delete(SAVE_KEY);
  const next=load();
  assert.deepEqual(next.unlockedRelicIds,[...STARTERS,'phase']);
  assert.deepEqual(next.lord.equippedRelics,[]);
});

test('好感 85 送礼去重，继任草案可读档、免收内政且不改动前任',t=>{
  storage(t);
  const s=fresh();
  s.empire.council.mechanicus=77;
  assert.ok(enact(s,'forge'));
  assert.ok(s.unlockedRelicIds.includes('phase'));
  assert.ok(!grant(s,'phase'));
  s.lord.stats.stability=1;
  assert.ok(decide(s,'harvest',0,first));
  assert.equal(s.empire.throneStability,77);
  const admin=s.empire.council.administratum;
  assert.ok(equip(s,0,'phase'));
  assert.equal(s.empire.council.administratum,admin);
  assert.deepEqual(s.lord.equippedRelics,[]);
  save(s);
  const next=load();
  assert.ok(succeed(next,0,first));
  assert.deepEqual(next.lord.equippedRelics,['phase']);
  assert.equal(next.empire.throneStability,77);
  seal(next);
  assert.equal(next.empire.throneStability,75);
});

test('圣物叠加影响增援、批示腐化、积压、王座与禁忌季度代价',()=>{
  const s=fresh();
  for(const [i,id] of ['candle','seal','scribe'].entries()) {
    grant(s,id);
    assert.ok(equip(s,i,id));
  }
  assert.ok(reinforce(s,'solar','military'));
  assert.equal(s.empire.segmentums.solar.stability,97);
  assert.ok(decide(s,'shard',0));
  assert.equal(s.lord.corruption,6);
  grant(s,'obelisk');
  assert.ok(equip(s,0,'obelisk'));
  assert.ok(equip(s,1,'stone'));
  assert.equal(powers(s.lord).decayShield,2);
  seal(s);
  assert.equal(s.empire.backlog,17);
  assert.equal(s.empire.throneStability,79);
  assert.equal(s.lord.corruption,8);
  assert.equal(s.empire.organs.custodes,46);
});

test('时代按进入本季时的绝对季度生效，边界不提前也不叠加',()=>{
  for(const [turn,cost,rot,corruption,pressure] of [
    [0,3,3,0,0],[15,3,3,0,0],[16,4,0,1,0],[35,4,0,1,0],[36,3,0,0,2],[100,3,0,0,2]
  ]) {
    const s=fresh();
    s.empire.turn=turn;
    seal(s);
    assert.equal(s.empire.throneStability,80-cost);
    assert.equal(s.empire.backlog,20+rot);
    assert.equal(s.lord.corruption,corruption);
    assert.ok(Object.values(s.empire.segmentums).every(z=>z.stability===65-pressure));
  }
});

test('王座警报允许提前断联，永夜不可继任、换装或远征，刷新不重开',t=>{
  storage(t);
  const s=fresh();
  s.empire.throneStability=26;
  rotateGalaxy(s.empire,()=>.4);
  assert.equal(s.empire.segmentums.ultima.isDarkImperium,false);
  s.empire.throneStability=25;
  rotateGalaxy(s.empire,()=>.4);
  assert.ok(s.empire.segmentums.ultima.isDarkImperium && s.empire.segmentums.obscurus.isDarkImperium);
  s.empire.throneStability=3;
  seal(s);
  assert.ok(save(s));
  const restored=load();
  assert.equal(restored.ending,'night');
  assert.equal(restored.candidates.length,0);
  assert.ok(!succeed(restored,0) && !launch(restored,'solar') && !equip(restored,0,'stone'));
});

test('两项政令遵守同季配额，征召只削弱两个不同星域，紧急维护封顶',()=>{
  const s=fresh();
  assert.ok(enact(s,'black_ships',first));
  assert.equal(s.empire.throneStability,98);
  assert.equal(s.empire.backlog,32);
  assert.equal(s.lord.stats.stability,42);
  assert.equal(Object.values(s.empire.segmentums).filter(z=>z.stability===55).length,2);
  assert.ok(!enact(s,'throne_repair'));
  seal(s);
  assert.ok(!enact(s,'black_ships'));
  const amount=s.lord.stats.logistics;
  assert.ok(enact(s,'throne_repair'));
  assert.equal(s.lord.stats.logistics,amount-16);
  assert.equal(s.empire.council.mechanicus,36);
  assert.equal(s.empire.throneStability,100);
});

test('双船到期强插，返航在未批殉职后重发，圣物与税率只结算一次',t=>{
  storage(t);
  const s=fresh();
  assert.ok(!launch(s,'mars'));
  assert.ok(launch(s,'ultima',first));
  const roll=[0,.95];
  assert.ok(launch(s,'obscurus',()=>roll.shift()));
  assert.ok(!launch(s,'solar'));
  assert.deepEqual([s.lord.stats.logistics,s.lord.stats.military],[26,30]);
  seal(s);
  seal(s);
  s.empire.summons=s.empire.backlash=true;
  s.empire.delayedQueue.push({eventId:'brood',due:3});
  seal(s);
  const arrivals=['rogue_evt_ark','rogue_evt_bell'];
  assert.deepEqual(s.files.map(f=>f.eventId),[...arrivals,'bureau_evt_vigil']);
  assert.ok(s.empire.backlash);
  s.lord.stats.stability=1;
  assert.ok(enact(s,'tithe',first));
  save(s);
  const next=load();
  assert.ok(succeed(next,0,first));
  assert.deepEqual(next.files.map(f=>f.eventId),[...arrivals,'bureau_evt_vigil']);
  assert.ok(decide(next,arrivals[0],0));
  assert.ok(!decide(next,arrivals[0],1));
  assert.equal(next.unlockedRelicIds.length,5);
  assert.ok(decide(next,arrivals[1],1));
  assert.equal(next.empire.segmentums.obscurus.titheYield,1.3);
  assert.match(next.files[1].result,/税率 \+0.5/);
  assert.equal(next.empire.expeditions.length,0);
  seal(next);
  assert.ok(next.files.some(f=>f.eventId==='brood'));
});

test('五季航期、资源不足和全图鉴时自动改发税率奖励',()=>{
  const s=fresh();
  s.unlockedRelicIds=[...RELICS.keys()];
  s.lord.stats.military=10;
  assert.ok(!launch(s,'solar'));
  s.lord.stats.military=50;
  const rolls=[.999,0];
  assert.ok(launch(s,'solar',()=>rolls.shift()));
  assert.equal(s.empire.expeditions[0].due,5);
  for(let i=0;i<5;i++) seal(s);
  assert.ok(decide(s,'rogue_evt_ark',0));
  assert.equal(s.empire.segmentums.solar.titheYield,1.5);
});

test('版本 5 升级保留待处理队列与旧公文，王座从 80 开始',t=>{
  const db=storage(t);
  const old=fresh();
  old.version=5;
  old.empire.turn=40;
  old.empire.delayedQueue.push({eventId:'tomb',due:41});
  delete old.heirRelics;
  delete old.unlockedRelicIds;
  delete old.lord.equippedRelics;
  delete old.empire.throneStability;
  delete old.empire.expeditions;
  db.set(SAVE_KEY,JSON.stringify(old));
  const s=load();
  assert.equal(s.version,7);
  assert.equal(s.empire.turn,40);
  assert.deepEqual(s.files,old.files);
  assert.deepEqual(s.empire.delayedQueue,old.empire.delayedQueue);
  assert.deepEqual(s.unlockedRelicIds,STARTERS);
  assert.equal(s.empire.throneStability,80);
});
