import { SYNERGY_RULES } from '../js/data/synergies.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE_EVENTS, CHAIN_EVENTS, INTERVENTIONS } from '../js/data/events.js';
import { GLOBAL_EDICTS } from '../js/data/edicts.js';
import { ENDINGS } from '../js/data/endings.js';
import { eligible, newGame, decide, enact, advance, EVENTS, KEYS, date, remaining } from '../js/engine.js';

test('公文、政令与连锁引用完整',()=>{
  assert.equal(EVENTS.size, BASE_EVENTS.length+CHAIN_EVENTS.length+INTERVENTIONS.length);
  assert.ok(BASE_EVENTS.length>=20 && CHAIN_EVENTS.length>=8);
  const targets=new Set(['bureau_evt_ash',...SYNERGY_RULES.filter(r=>r.action!=='weight').map(r=>r.targetEventId)]);
  for(const e of EVENTS.values()) {
    assert.ok([2,3].includes(e.choices.length) || (e.choices.length===4 && e.choices[3].needsMalleus));
    for(const c of e.choices) {
      assert.ok(Object.keys(c.effects).every(k=>KEYS.includes(k)));
      if(c.triggerAfter) targets.add(c.triggerAfter.eventId);
    }
  }
  assert.deepEqual(targets,new Set(CHAIN_EVENTS.map(e=>e.eventId)));
  assert.ok(GLOBAL_EDICTS.length>=6 && GLOBAL_EDICTS.every(e=>e.cooldown>=2 && e.cooldown<=4));
});
function finish(s,random=()=>0) {
  for(const f of s.files) {
    if(f.choice===null) assert.ok(decide(s,f.eventId,0));
    // 排除数值耗尽，单独验证队列行为。
    for(const k of KEYS) s.lord.stats[k]=50;
  }
  assert.ok(advance(s,random));
}
test('初始状态、批复幂等、政令冷却与跨年',()=>{
  const s=newGame(()=>0);
  assert.equal(date(0),'001.M42 · 第1季度');
  assert.deepEqual(Object.values(s.lord.stats),[50,50,50,50]);
  assert.ok(!advance(s));
  assert.ok(enact(s,'tithe'));
  assert.ok(!enact(s,'vault'));
  assert.ok(decide(s,'harvest',0));
  assert.deepEqual(s.empire.worldFlags,['grain_taken']);
  assert.equal(s.lord.stats.logistics,82);
  assert.ok(!decide(s,'harvest',1));
  finish(s);
  assert.equal(s.empire.log[0].orders.length,4);
  assert.equal(remaining(s,'tithe'),1);
  assert.ok(!enact(s,'tithe'));
  finish(s);
  assert.ok(enact(s,'tithe'));
  assert.equal(s.files[0].eventId,'tomb');
  finish(s);
  assert.equal(s.files[0].eventId,'brood');
  finish(s);
  assert.ok(s.empire.log[0].review);
  assert.equal(date(s.empire.turn),'002.M42 · 第1季度');
  assert.deepEqual(s.files.map(f=>f.eventId),['ransom','cipher','refugees']);
});
test('溢出顺延且同季不重复',()=>{
  const s=newGame(()=>0);
  s.empire.delayedQueue=['echo','ransom','echo','pilots','bells'].map(eventId=>({eventId,due:1}));
  finish(s);
  assert.deepEqual(s.files.map(f=>f.eventId),['echo','ransom','pilots']);
  finish(s);
  assert.deepEqual(s.files.map(f=>f.eventId),['echo','bells','tomb']);
});
test('常规公文四季去重，旗标与数值控制候选池',()=>{
  const last=()=>.99999;
  const s=newGame(last);
  for(const id of ['debt','audit']) assert.ok(!eligible(EVENTS.get(id),s));
  for(let i=0;i<4;i++){
    const old=s.lord.seenBaseEventIds.slice();
    finish(s,last);
    assert.ok(s.files.every(f=>!old.includes(f.eventId)));
  }
  const t=newGame(()=>0);
  decide(t,'harvest',0);
  decide(t,'shard',1);
  decide(t,'shadow',1);
  t.lord.stats.logistics=30;
  advance(t,last);
  for(const id of ['debt','audit']) assert.ok(eligible(EVENTS.get(id),t));
});
test('支柱封顶，四种崩溃均立即锁定',()=>{
  for(const key of KEYS) {
    const s=newGame(()=>0);
    const e=GLOBAL_EDICTS.find(e=>e.effects[key]<0);
    s.lord.stats[key]=1;
    enact(s,e.id);
    assert.equal(s.lord.stats[key],0);
    assert.ok(ENDINGS[s.ending]);
    assert.equal(s.ending,key);
    assert.ok(!decide(s,'harvest',0) && !advance(s));
  }
  const s=newGame(()=>0);
  s.lord.stats.logistics=99;
  s.lord.stats.stability=10;
  decide(s,'harvest',0);
  assert.equal(s.lord.stats.logistics,100);
  assert.equal(s.ending,'stability');
  assert.ok(!enact(s,'purity'));
});
