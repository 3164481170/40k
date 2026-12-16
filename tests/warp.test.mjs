import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, decide, enact, advance, succeed, save, load, SAVE_KEY, EVENTS } from '../js/engine.js';
import { GODS, mind, updateMind, mindEnding, SCANDAL_FLAG, ERASED } from '../js/warp.js';
import { BASE_EVENTS, CHAIN_EVENTS } from '../js/data/packs/pack_warp.js';
import { originOf } from '../js/data/origins.js';

const first=()=>0;
function scene(id='arena') {
  const s=newGame(first);
  s.files[0]={eventId:'warp_evt_'+id,choice:null};
  return s;
}
function seal(s) {
  for(const file of s.files) file.choice=0;
  s.routines.forEach(f=>f.choice=0);
  assert.ok(advance(s,first));
}
function storage(t) {
  const store=new Map();
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)
  }});
  t.after(()=>{
    if(original) Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  });
  return store;
}

test('四神各六份常规与一份追报，低语在阈值前不可执行',()=>{
  for(const god of Object.keys(GODS)) {
    const events=BASE_EVENTS.filter(e=>e.god===god);
    assert.equal(events.length,6);
    assert.equal(CHAIN_EVENTS.filter(e=>e.god===god).length,1);
    const whispers=events.filter(e=>e.choices.some(c=>c.minCorruption>=25));
    assert.equal(whispers.length,3);
    for (const e of whispers) {
      const s=scene();
      s.files[0].eventId=e.eventId;
      const index=e.choices.findIndex(c=>c.minCorruption);
      const action=e.choices[index];
      s.lord.corruption=action.minCorruption-1;
      assert.ok(!decide(s,e.eventId,index));
      assert.equal(s.files[0].choice,null);
      s.lord.corruption++;
      assert.ok(decide(s,e.eventId,index));
      assert.equal(s.lord.corruption,action.minCorruption+22);
      assert.equal(s.lord.warpGaze[god],26);
    }
  }
});

test('心理数值封顶保底，双重越线与同分按固定优先级判定',()=>{
  const lord=mind();
  updateMind(lord,{loyaltyDelta:-120,corruptionDelta:130,gazeDelta:{nurgle:150,slaanesh:140}});
  assert.equal(lord.loyalty,0);
  assert.equal(lord.corruption,100);
  assert.equal(lord.warpGaze.nurgle,100);
  assert.equal(mindEnding(lord),'fallen_nurgle');
  updateMind(lord,{loyaltyDelta:150,corruptionDelta:-110,gazeDelta:{nurgle:-150}});
  assert.equal(lord.loyalty,100);
  assert.equal(lord.corruption,0);
  assert.equal(lord.warpGaze.nurgle,0);
  assert.equal(mindEnding(lord),null);
});

test('四神堕落均可存档，继任者仅前三季受丑闻影响',t=>{
  storage(t);
  for(const god of Object.keys(GODS)){
    const s=scene();
    s.lord.warpGaze[god]=65;
    s.lord.corruption=68;
    assert.ok(decide(s,'warp_evt_arena',2,first));
    const record=s.empire.deadLordsHistory[0];
    assert.equal(s.ending,'fallen_'+god);
    assert.equal(record.name,ERASED);
    assert.ok(record.title.includes(GODS[god][0]));
    assert.ok(record.cause.includes('灰骑士泰坦分队'));
    assert.ok(s.empire.worldFlags.includes(SCANDAL_FLAG));
    assert.ok(!enact(s,'warp_binding'));
    assert.ok(save(s));
    const restored=load();
    assert.deepEqual(restored,s);
    assert.ok(succeed(restored,0,first));
    const lord=restored.lord;
    assert.equal(lord.loyalty,75);
    assert.equal(lord.corruption,0);
    assert.deepEqual(lord.warpGaze,mind().warpGaze);
    const start=lord.stats.stability;
    for(let i=1;i<=4;i++) {
      seal(restored);
      assert.equal(lord.stats.stability,start-3*Math.min(i,3));
      assert.equal(lord.scandalQuarters,Math.max(0,3-i));
    }
    assert.equal(restored.empire.deadLordsHistory.length,1);
  }
});

test('刺客肃清触发叛国，继任好感修正只收一次',t=>{
  storage(t);
  const s=scene();
  s.lord.loyalty=22;
  enact(s,'shadow_order',first);
  assert.equal(s.ending,'treason');
  save(s);
  const r=load();
  assert.deepEqual(s,r);
  const ties=originOf(r.candidates[0].origin).ties;
  const {custodes}=r.empire.organs;
  const {inquisition}=r.empire.council;
  succeed(r,0,first);
  assert.equal(r.empire.organs.custodes,custodes+(ties.custodes??0)-10);
  assert.equal(r.empire.council.inquisition,inquisition+(ties.inquisition??0)-10);
  assert.ok(!succeed(r,0));
  assert.equal(r.lord.scandalQuarters,0);
  save(r);
  assert.deepEqual(load(),r);
});

test('四条远因到期，灰骑士与恶魔庭的危机、派系条件和代价',()=>{
  for(const e of BASE_EVENTS.filter(e=>e.choices[1].triggerAfter)) {
    const s=scene();
    s.files[0].eventId=e.eventId;
    decide(s,e.eventId,1);
    const {delayTurns,eventId}=e.choices[1].triggerAfter;
    for(let i=0;i<delayTurns;i++) seal(s);
    assert.equal(s.files[0].eventId,eventId);
    assert.equal(EVENTS.get(eventId).god,e.god);
    assert.ok(!decide(s,eventId,2));
    s.lord.warpGaze[e.god]=40;
    assert.ok(!decide(s,eventId,3));
    const other=structuredClone(s);
    s.empire.organs.grey_knights=39;
    assert.ok(!decide(s,eventId,2));
    s.empire.organs.grey_knights=40;
    const before=s.lord.stats.stability;
    assert.ok(decide(s,eventId,2));
    assert.equal(s.lord.stats.stability,before-12);
    other.empire.worldFlags.push('world_bureau_malleus');
    other.lord.warpGaze[e.god]=0;
    other.lord.corruption=40;
    assert.ok(decide(other,eventId,3));
    assert.equal(other.lord.corruption,25);
    assert.equal(other.lord.stats.stability,before-10);
  }
});

test('三项净化政令实际扣费并保留冷却，长期积压招致纳垢',()=>{
  for(const [id,n] of [['warp_binding',35],['warp_memory',25],['warp_penance',18]]) {
    const s=scene();
    s.lord.corruption=70;
    assert.ok(enact(s,id));
    assert.equal(s.lord.corruption,70-n);
    assert.ok(s.lord.stats.stability<=40);
    s.empire.backlog=90;
    seal(s);
    assert.equal(s.lord.warpGaze.nurgle,5);
    assert.ok(!enact(s,id));
  }
});

test('版本 3 迁移保留旧批示与帝国状态，心理防线补默认值',t=>{
  const store=storage(t);
  const old=newGame(first);
  decide(old,'shard',0);
  old.version=3;
  for(const k of ['segmentums','reinforced','pendingReports']) delete old.empire[k];
  for(const k of Object.keys(mind())) delete old.lord[k];
  store.set(SAVE_KEY,JSON.stringify(old));
  const s=load();
  assert.equal(s.version,6);
  assert.deepEqual(s.lord,{...old.lord,...mind()});
  for(const [k,v] of Object.entries(old.empire)) assert.deepEqual(s.empire[k],v);
  assert.deepEqual(s.files,old.files);
  assert.deepEqual(s.routines,old.routines);
});
