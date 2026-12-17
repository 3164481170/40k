import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE_EVENTS, CHAIN_EVENTS, ROUTINE_EVENTS } from '../js/data/events.js';
import { BASE_EVENTS as daily } from '../js/data/packs/pack_grimdark_daily.js';
import { ROUTINE_EVENTS as slips } from '../js/data/packs/pack_red_tape_vol2.js';
import { advance, decide, expedite, KEYS, newGame, succeed } from '../js/engine.js';
import { FACTIONS } from '../js/data/factions.js';
import { SECTORS, defenseDelta } from '../js/galaxy.js';
import { GODS } from '../js/warp.js';
import { omen } from '../js/receipts.js';
import { decodeTablet, encodeTablet } from '../js/tablet.js';

const first=()=>0;
const fresh=()=>newGame(first);
const all=[...daily,...slips];
const branches=c=>c.randomOutcomes??[c];
function seal(s) {
  for(const f of [...s.files,...s.routines]) f.choice??=0;
  assert.ok(advance(s,first));
}
function present(s,eventId) {
  const file={eventId,choice:null};
  if(eventId.startsWith('daily_evt_')) s.files[0]=file;
  else s.routines[0]=file;
  return file;
}

test('增补卷恰好两组各 25 份，五域各五份，字段、权重、文案和决策迷雾符合规范',()=>{
  const s=fresh();
  assert.equal(new Set(all.map(e=>e.title)).size,50);
  assert.equal(daily.length,25);
  assert.equal(slips.length,25);
  for(const key of Object.keys(SECTORS)) assert.equal(daily.filter(e=>e.segmentum===key).length,5);
  assert.ok(daily.flatMap(e=>e.choices).filter(c=>c.randomOutcomes).length>=10);
  assert.ok(slips.some(e=>e.choices.some(c=>c.randomOutcomes)));
  for(const e of all) {
    const major=daily.includes(e),prefix=major?'daily':'redtape2';
    assert.ok((major?BASE_EVENTS:ROUTINE_EVENTS).includes(e));
    assert.ok(e.eventId.startsWith(prefix+'_evt_'));
    if(!major) {
      assert.deepEqual(e.choices.map(c=>c.backlog),[-7,-4,-15]);
      assert.ok(e.choices[2].burn);
    }
    for(const c of e.choices) {
      assert.doesNotMatch(c.label+(c.legacyHint??''),/[0-9%％+−↑↓]/);
      assert.equal(omen(s.lord,c,e.segmentum),'');
      const hint=omen({...s.lord,equippedRelics:['stone']},c,e.segmentum);
      assert.doesNotMatch(hint,/[0-9%％+−]/);
      if(c.randomOutcomes) {
        assert.ok(c.randomOutcomes.length>=2);
        assert.ok(c.randomOutcomes.every(o=>Number.isSafeInteger(o.weight) && o.weight>0));
        assert.deepEqual(c.effects,{});
      }
      for(const o of branches(c)) {
        assert.ok(o.report && !e.text.includes(o.report) && !hint.includes(o.report));
        assert.ok(Object.keys(o.effects).every(k=>KEYS.includes(k)));
        assert.ok(Object.keys(o.favor??{}).every(k=>Object.hasOwn(FACTIONS,k)));
        assert.ok(Object.keys(o.gazeDelta??{}).every(k=>Object.hasOwn(GODS,k)));
        for(const n of Object.values({...o.effects,...o.favor,...o.gazeDelta}))
          assert.ok(Number.isInteger(n) && n>=-12 && n<=15);
        for(const scope of ['world','personal'])
          for(const flag of o[scope+'Flags']??[]) assert.ok(flag.startsWith(scope+'_'+prefix+'_'));
      }
    }
  }
});

test('遍历每项批示和全部概率区间，核对实际回执、效果、星域、队列和重复点击',()=>{
  for(const e of all) for(const [i,c] of e.choices.entries()) {
    const ranges=branches(c);
    const total=ranges.reduce((n,o)=>n+(o.weight??1),0);
    let offset=0;
    for(const o of ranges) {
      const s=fresh(),file=present(s,e.eventId);
      const {lord,empire}=s;
      if(c.requiresWorldFlag) empire.worldFlags.push(c.requiresWorldFlag);
      for(const [k,n] of Object.entries(c.requires??{})) empire.organs[k]=n;
      const sign=daily.includes(e)?decide:expedite;
      let calls=0;
      const random=()=>{ calls++;return (offset+.5)/total; };
      assert.ok(sign(s,e.eventId,i,random),e.eventId);
      assert.ok(!sign(s,e.eventId,i,random));
      assert.equal(calls,c.randomOutcomes?1:0);
      assert.equal(file.choice,i);
      assert.ok(file.result.startsWith(o.report+' · '));
      assert.match(file.result,/[+-]\d/);
      assert.ok(s.orders.at(-1).endsWith(file.result));
      for(const k of KEYS) assert.equal(lord.stats[k],50+(o.effects[k]??0));
      for(const [k,n] of Object.entries(o.favor??{}))
        assert.equal(empire.council[k]??empire.organs[k],(c.requires?.[k]??50)+n);
      for(const k of Object.keys(GODS)) assert.equal(lord.warpGaze[k],o.gazeDelta?.[k]??0);
      for(const flag of o.worldFlags??[]) assert.ok(empire.worldFlags.includes(flag));
      assert.deepEqual(lord.personalFlags,o.personalFlags??[]);
      assert.equal(empire.backlog,20+(o.backlog??c.backlog??0));
      assert.equal(empire.world_bureaucracy_rot,c.burn?1:0);
      if(e.segmentum) assert.equal(empire.segmentums[e.segmentum].stability,65+defenseDelta(o.effects));
      const q=o.triggerAfter;
      const causalOrigin={sourceQuarter:1,sourceLordName:lord.name,sourceLabel:c.label};
      assert.deepEqual(empire.delayedQueue,q?[{eventId:q.eventId,due:q.delayTurns,causalOrigin}]:
        c.burn?[{eventId:'bureau_evt_ash',due:3,causalOrigin}]:[]);
      assert.deepEqual(decodeTablet(encodeTablet(s,true)).state,s);
      offset+=o.weight??1;
    }
  }
});

test('权重临界点只取一份战报，未选分支不写标记，封顶按实际差额计算',()=>{
  for(const [roll,index] of [[0,0],[.4999,0],[.5,1],[.8,2],[.9999,2]]) {
    const s=fresh(),file=present(s,'daily_evt_mill');
    s.lord.stats.logistics=99;
    assert.ok(decide(s,file.eventId,0,()=>roll));
    const outcome=daily.find(e=>e.eventId===file.eventId).choices[0].randomOutcomes[index];
    assert.ok(file.result.startsWith(outcome.report));
    assert.equal(s.empire.worldFlags.includes('world_daily_mill_charter'),index===2);
    if(index===0) assert.match(file.result,/后勤 \+1，/);
  }
});

test('六份跨卷追报可跨代送达，未选择的墓穴分支不提前泄漏或入队',()=>{
  const chains=new Set();
  for(const e of daily) for(const [i,c] of e.choices.entries()) {
    for(const o of branches(c)) {
      if(!o.triggerAfter) continue;
      const {eventId,delayTurns}=o.triggerAfter;
      chains.add(eventId);
      assert.ok(CHAIN_EVENTS.some(t=>t.eventId===eventId));
      const s=fresh();
      present(s,e.eventId);
      assert.ok(decide(s,e.eventId,i,()=>.6));
      s.lord.stats.stability=1;
      s.files[1]={eventId:'harvest',choice:null};
      assert.ok(decide(s,'harvest',0,first));
      assert.ok(succeed(s,0,first));
      assert.deepEqual(s.lord.personalFlags,[]);
      while(s.empire.turn<delayTurns) {
        assert.ok(!s.files.some(f=>f.eventId===eventId));
        seal(s);
      }
      assert.equal(s.files.filter(f=>f.eventId===eventId).length,1);
      assert.ok(decide(s,eventId,0,first));
    }
  }
  assert.equal(chains.size,6);
  const s=fresh();
  const file=present(s,'daily_evt_excavate');
  Object.assign(s.empire.segmentums.obscurus,{isDarkImperium:true,darkLeft:2});
  assert.ok(decide(s,file.eventId,0,first));
  assert.equal(s.empire.delayedQueue.length,0);
  assert.ok(s.orders[0].includes('???') && !s.orders[0].includes(file.result));
  seal(s);
  assert.equal(s.empire.log.flatMap(r=>r.orders).filter(t=>t.includes(file.result)).length,1);
});

test('老兵家园凭据解锁后续撤离方案，换任后仍有效',()=>{
  const s=fresh();
  const ferry=present(s,'daily_evt_ferry');
  assert.ok(!decide(s,ferry.eventId,2,first));
  assert.equal(ferry.choice,null);
  s.lord.stats.stability=1;
  present(s,'daily_evt_homestead');
  assert.ok(decide(s,'daily_evt_homestead',0,()=>.7));
  assert.ok(!s.empire.worldFlags.includes('world_daily_homestead'));
  assert.ok(succeed(s,0,first));
  s.lord.stats.military=1;
  present(s,'daily_evt_homestead');
  assert.ok(decide(s,'daily_evt_homestead',1,first));
  assert.ok(succeed(s,0,first));
  present(s,ferry.eventId);
  assert.ok(decide(s,ferry.eventId,2,first));
});
