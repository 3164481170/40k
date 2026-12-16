import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE_EVENTS, CHAIN_EVENTS } from '../js/data/packs/pack_legends.js';
import { newGame, eligible, advance, decide, succeed, enact, load, save, EVENTS } from '../js/engine.js';
import { allowed } from '../js/warp.js';

const first=()=>0;
const starts=BASE_EVENTS.filter(e=>e.legendCharacter);
function scene(event) {
  const s=newGame(first);
  s.files[0]={eventId:event.eventId,choice:null};
  return s;
}
function finish(s) {
  // 仅隔离无关公文，保留被测故事的实际数值与全部标记。
  [...s.files,...s.routines].forEach(f=>f.choice??=0);
  assert.ok(advance(s,first));
}
function deliver(s,action) {
  const {eventId,delayTurns}=action.triggerAfter;
  const target=s.empire.turn+delayTurns;
  while (s.empire.turn<target) {
    assert.ok(!s.files.some(f=>f.eventId===eventId));
    finish(s);
  }
  assert.ok(s.files.some(f=>f.eventId===eventId && f.choice===null));
  return EVENTS.get(eventId);
}

test('传奇包六线各四幕，另有四份独立边境公文，数值与标记合规',()=>{
  assert.equal(starts.length,6);
  assert.equal(new Set(starts.map(e=>e.legendCharacter.name)).size,6);
  assert.equal(BASE_EVENTS.length,10);
  assert.equal(CHAIN_EVENTS.length,18);
  for(const e of [...BASE_EVENTS,...CHAIN_EVENTS]) {
    assert.match(e.eventId,/^legend_evt_/);
    if (e.phase) assert.ok(e.legendCharacter.name && e.legendCharacter.title && e.legendCharacter.factionTag);
    for(const c of e.choices) {
      for(const [k,n] of Object.entries({...c.effects,...c.favor,loyalty:c.loyaltyDelta??0,corruption:c.corruptionDelta??0})) {
        const [min,max]=e.phase===4?[-20,22]:[-12,15];
        assert.ok(n>=min && n<=max,e.eventId+' '+k);
      }
      for(const f of c.worldFlags??[]) assert.match(f,/^world_legend_/);
      for(const f of c.personalFlags??[]) assert.match(f,/^personal_legend_/);
      if(e.phase && e.phase<4) {
        const next=EVENTS.get(c.triggerAfter.eventId);
        assert.equal(next.phase,e.phase+1);
        assert.equal(next.legendCharacter,e.legendCharacter);
      } else assert.equal(c.triggerAfter,undefined);
    }
  }
});

test('六线分别走完两条路线，开局不可重入，凭据控制终局批示',()=>{
  for(const start of starts) for(const route of [0,1]) {
    const s=scene(start);
    assert.ok(eligible(start,s));
    assert.ok(decide(s,start.eventId,route));
    assert.ok(!eligible(start,s));
    const second=deliver(s,start.choices[route]);
    assert.equal(s.empire.worldFlags.includes(second.reply.flag),route===0);
    assert.ok(decide(s,second.eventId,0));
    const third=deliver(s,second.choices[0]);
    assert.ok(decide(s,third.eventId,0));
    const final=deliver(s,third.choices[0]);
    assert.equal(final.choices[2].requiresWorldFlag,second.reply.flag);
    assert.equal(allowed(s,final.choices[2]),route===0);
    if(route) assert.ok(!decide(s,final.eventId,2));
    const option=route?0:2;
    assert.ok(decide(s,final.eventId,option));
    assert.ok(!eligible(start,s));
    assert.ok(s.empire.worldFlags.includes(final.choices[option].worldFlags[0]));
    assert.equal(s.empire.delayedQueue.length,0);
    const order=s.orders.at(-1);
    assert.equal(order.kind,'legend');
    assert.equal(order.name,start.legendCharacter.name);
    assert.equal(order.decision,final.choices[option].label);
  }
});

test('致死批示、死亡读档、未批追报再次换届仍保留原凭据和唯一追报',t=>{
  let data;
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:()=>data,setItem:(_,value)=>{data=value;}
  }});
  t.after(()=>{
    if(old) Object.defineProperty(globalThis,'localStorage',old);
    else delete globalThis.localStorage;
  });
  for(const key of ['forge','escrow']) {
    const start=EVENTS.get('legend_evt_'+key+'_1');
    const s=scene(start);
    s.lord.stats.logistics=1;
    assert.ok(decide(s,start.eventId,0,first));
    assert.equal(s.ending,'logistics');
    assert.equal(s.empire.log[0].orders[0].name,start.legendCharacter.name);
    assert.ok(save(s));
    const r=load();
    assert.deepEqual(r,s);
    assert.ok(succeed(r,0,first));
    while(r.empire.turn<start.choices[0].triggerAfter.delayTurns) finish(r);
    const follow='legend_evt_'+key+'_2';
    assert.equal(r.files[0].eventId,follow);
    r.lord.stats.stability=1;
    assert.ok(enact(r,'tithe',first));
    assert.ok(succeed(r,1,first));
    assert.equal(r.files[0].eventId,follow);
    assert.equal(r.empire.delayedQueue.length,0);
    assert.ok(r.empire.worldFlags.includes(EVENTS.get(follow).reply.flag));
    assert.ok(!eligible(start,r));
    assert.ok(decide(r,follow,0));
    assert.equal(r.empire.delayedQueue.length,1);
  }
});

test('传奇低语严格检查腐化，个人印记随继任消失',()=>{
  for(const e of CHAIN_EVENTS) for(const [i,c] of e.choices.entries()) {
    if (!c.minCorruption) continue;
    const s=scene(e);
    s.lord.corruption=c.minCorruption-1;
    assert.ok(!decide(s,e.eventId,i));
    s.lord.corruption++;
    assert.ok(decide(s,e.eventId,i));
    assert.deepEqual(s.lord.personalFlags,c.personalFlags);
    assert.equal(s.lord.corruption,c.minCorruption+15);
    s.lord.stats.stability=1;
    enact(s,'tithe',first);
    assert.ok(succeed(s,0,first));
    assert.deepEqual(s.lord.personalFlags,[]);
    assert.ok([...s.files,...s.empire.delayedQueue].some(f=>f.eventId===c.triggerAfter.eventId));
  }
});

test('驱逐禁军统帅即使戒备充足也必定触发下季禁军质询',()=>{
  const e=EVENTS.get('legend_evt_vigil_4');
  const s=scene(e);
  s.empire.organs.custodes=100;
  decide(s,e.eventId,1);
  assert.equal(s.empire.organs.custodes,80);
  finish(s);
  assert.equal(s.files[0].eventId,'bureau_evt_vigil');
});
