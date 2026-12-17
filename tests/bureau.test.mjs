import { RETURNS } from '../js/expeditions.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { reinforce, newGame, decide, expedite, enact, advance, succeed, eligible, EVENTS, KEYS, load, SAVE_KEY } from '../js/engine.js';
import { ROUTINE_EVENTS, INTERVENTIONS, BASE_EVENTS, CHAIN_EVENTS } from '../js/data/events.js';
import { FACTIONS, SECTS, sectFlag } from '../js/data/factions.js';
import { ORIGINS, originOf } from '../js/data/origins.js';
import { GLOBAL_EDICTS } from '../js/data/edicts.js';
import { allowed } from '../js/warp.js';
import { projected } from '../js/bureau.js';

const first=()=>0;
const fresh=()=>newGame(first);
function stamp(s) {
  s.files.forEach(f=>f.choice ??= 0);
  assert.ok(advance(s,first));
}
function present(s,id) {
  s.files[0]={eventId:id,choice:null};
}

test('自动注册表同步，扩展包事件、子派系与数值完整',async()=>{
  const dir=new URL('../js/data/packs/',import.meta.url);
  const names=readdirSync(dir).filter(n=>/^pack_[a-z0-9_]+\.js$/.test(n)).sort();
  const {packs}=await import('../js/data/pack-registry.js');
  assert.deepEqual(packs,await Promise.all(names.map(n=>import(new URL(n,dir)))));
  const all=[...BASE_EVENTS,...CHAIN_EVENTS,...INTERVENTIONS,...ROUTINE_EVENTS];
  assert.equal(new Set(all.map(e=>e.eventId)).size,all.length);
  assert.ok(BASE_EVENTS.filter(e=>e.eventId.startsWith('bureau_evt_')).length>=20);
  const sects=new Set();
  for(const e of all.filter(e=>e.eventId.startsWith('bureau_evt_'))) {
    for(const c of e.choices) {
      assert.ok(Object.keys(c.favor).every(k=>FACTIONS[k]));
      for(const n of Object.values({...c.effects,...c.favor})) assert.ok(n>=-12 && n<=15);
      assert.ok((c.personalFlags??[]).every(f=>f.startsWith('personal_bureau_')));
      assert.ok((c.worldFlags??[]).every(f=>f.startsWith('world_bureau_')));
      if(c.sect) sects.add(c.sect);
    }
  }
  assert.deepEqual(sects,new Set(Object.keys(SECTS)));
  for(const sect of sects) {
    const s=fresh();
    const parent=BASE_EVENTS.find(e=>e.choices.some(c=>c.sect===sect));
    const child=BASE_EVENTS.find(e=>e.requiredWorldFlags?.includes(sectFlag(sect)));
    assert.ok(!eligible(child,s));
    present(s,parent.eventId);
    assert.ok(decide(s,parent.eventId,parent.choices.findIndex(c=>c.sect===sect)));
    assert.ok(eligible(child,s));
  }
});

test('两份速批独立、不可重复，焚毁后第三季收到灰烬，代签再延迟两季',()=>{
  const s=fresh();
  assert.equal(s.empire.backlog,20);
  const ids=s.routines.map(f=>f.eventId);
  assert.equal(new Set(ids).size,2);
  assert.ok(expedite(s,ids[0],2));
  assert.ok(!expedite(s,ids[0],0));
  assert.equal(s.empire.backlog,5);
  assert.equal(s.empire.world_bureaucracy_rot,1);
  assert.equal(projected(s),17);
  stamp(s);
  assert.equal(s.empire.backlog,17);
  assert.ok(s.routines.every(f=>f.choice===null && !ids.includes(f.eventId)));
  stamp(s);
  stamp(s);
  assert.equal(s.files[0].eventId,'bureau_evt_ash');
  decide(s,'bureau_evt_ash',1);
  stamp(s);
  stamp(s);
  assert.equal(s.files[0].eventId,'bureau_evt_soot');
});

test('积压超过 80 才流失，致死只结算一次，继任保留积压',()=>{
  for(const start of [59,60]) {
    const s=fresh();
    s.empire.backlog=start;
    stamp(s);
    assert.equal(s.empire.backlog,start+21);
    for(const k of KEYS) assert.equal(s.lord.stats[k],50+(k===originOf(s.lord.origin).bonus?1:0)-(start===60?3:0));
  }
  const s=fresh();
  s.empire.backlog=60;
  s.lord.stats.faith=3;
  stamp(s);
  assert.equal(s.ending,'faith');
  assert.equal(s.empire.backlog,81);
  assert.ok(!advance(s));
  assert.ok(succeed(s,0));
  assert.equal(s.empire.backlog,81);
  assert.equal(s.empire.turn,1);
});

test('戒备警报与刺客反噬优先，原队列顺延且质询不可借继任逃避',()=>{
  const s=fresh();
  const {empire}=s;
  empire.organs.custodes=24;
  empire.organs.assassinorum=70;
  empire.delayedQueue=['echo','brood','tomb'].map(eventId=>({eventId,due:1}));
  assert.ok(enact(s,'shadow_order'));
  stamp(s);
  assert.deepEqual(s.files.map(f=>f.eventId),['bureau_evt_vigil','bureau_evt_blacklist','echo']);
  assert.deepEqual(empire.delayedQueue.map(q=>q.eventId),['brood','tomb']);
  s.lord.stats.stability=1;
  enact(s,'tithe');
  assert.ok(succeed(s,0,first));
  assert.deepEqual(s.files.map(f=>f.eventId),['bureau_evt_vigil','bureau_evt_blacklist','echo']);
});

test('支援门槛由引擎强制执行，灰骑士必清洗见证者',()=>{
  const s=fresh();
  s.empire.organs.astartes=64;
  assert.ok(!decide(s,'shadow',2));
  s.empire.organs.astartes++;
  assert.ok(decide(s,'shadow',2));
  assert.equal(s.empire.organs.astartes,53);
  present(s,'storm');
  s.empire.organs.grey_knights=39;
  assert.ok(!decide(s,'storm',2));
  s.empire.organs.grey_knights++;
  const before=s.lord.stats.stability;
  assert.ok(decide(s,'storm',2));
  assert.equal(s.lord.stats.stability,before-12);
});

test('每个出身继承九项关系并作双层修正，封顶保底',()=>{
  for(const origin of ORIGINS) {
    const s=fresh();
    const {empire}=s;
    assert.deepEqual(Object.values({...empire.council,...empire.organs}),Array(9).fill(50));
    empire.council.munitorum=98;
    empire.council.administratum=2;
    s.lord.stats.stability=1;
    decide(s,'harvest',0);
    s.candidates[0].origin=origin.id;
    const old={...empire.council,...empire.organs};
    succeed(s,0,first);
    for(const [k,v] of Object.entries({...empire.council,...empire.organs})) {
      assert.equal(v,Math.min(100,Math.max(0,old[k]+(origin.ties[k]??0))));
    }
  }
});

test('V2 存档补入机构与速批，不改动原公文和延迟追报',t=>{
  const old=fresh();
  decide(old,'shard',0);
  old.version=2;
  delete old.routines;
  for(const key of ['council','organs','backlog','world_bureaucracy_rot','summons','backlash']) delete old.empire[key];
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>k===SAVE_KEY?JSON.stringify(old):null}});
  t.after(()=>{
    if(original) Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  });
  const s=load();
  assert.equal(s.version,7);
  assert.deepEqual(s.files,old.files);
  assert.deepEqual(s.empire.delayedQueue,old.empire.delayedQueue);
  assert.equal(s.empire.backlog,20);
  assert.equal(s.routines.length,2);
});

test('逐项签批全部重大公文，核对追报与派系结算',()=>{
  for(const [id,e] of EVENTS) {
    e.choices.forEach((action,index)=>{
      const s=fresh();
      present(s,id);
      if(RETURNS.includes(id)) {
        s.files[0].region='ultramar';
        s.empire.expeditions.push({eventId:id,region:'ultramar',due:0,roll:0});
      }
      s.lord.corruption=action.minCorruption??40;
      if(action.requiresWorldFlag) s.empire.worldFlags.push(action.requiresWorldFlag);
      if(action.needsMalleus) s.empire.worldFlags.push('world_bureau_malleus');
      for(const [key,n] of Object.entries(action.requires??{})) {
        const group=Object.hasOwn(s.empire.council,key)?s.empire.council:s.empire.organs;
        group[key]=n;
      }
      const before={...s.empire.council,...s.empire.organs};
      assert.ok(decide(s,id,index,first),id);
      assert.deepEqual(s.lord.personalFlags,action.randomOutcomes?.[0].personalFlags??action.personalFlags??[],id);
      if(action.triggerAfter) assert.deepEqual(s.empire.delayedQueue,[{
        eventId:action.triggerAfter.eventId,due:action.triggerAfter.delayTurns,
        causalOrigin:{sourceQuarter:1,sourceLordName:s.lord.name,sourceLabel:action.label}
      }],id);
      for(const [key,n] of Object.entries(action.favor??{})) {
        assert.equal(s.empire.council[key]??s.empire.organs[key],before[key]+n,id);
      }
    });
  }
});

test('固定种子连续一千季，跨任期无空缺或重复席位',()=>{
  let seed=1607;
  const r=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const pick=arr=>arr[Math.floor(r()*arr.length)];
  const s=newGame(r);
  for(let i=0;i<1000;i++){
    assert.equal(s.empire.turn,i);
    assert.equal(new Set(s.files.map(f=>f.eventId)).size,3);
    assert.equal(new Set(s.routines.map(f=>f.eventId)).size,2);
    if(s.empire.segmentums.solar.stability<48) {
      const supply=s.lord.stats.military>s.lord.stats.logistics?'military':'logistics';
      const available=s.lord.stats[supply]>8;
      assert.equal(reinforce(s,'solar',supply),available);
    }
    if(s.empire.throneStability<=55) {
      if(!enact(s,'black_ships',r)) enact(s,'throne_repair',r);
    } else if(r()<.7) enact(s,pick(GLOBAL_EDICTS).id,r);
    for(const f of s.routines) if(!s.ending && r()<.6) assert.ok(expedite(s,f.eventId,Math.floor(r()*3),r));
    for(const f of s.files) if(!s.ending){
      const choices=EVENTS.get(f.eventId).choices;
      assert.ok(decide(s,f.eventId,choices.indexOf(pick(choices.filter(c=>allowed(s,c)))),r));
    }
    if(!s.ending) assert.ok(advance(s,r));
    if(s.ending) assert.ok(succeed(s,Math.floor(r()*3),r));
  }
  assert.ok(s.empire.deadLordsHistory.length>1);
});
