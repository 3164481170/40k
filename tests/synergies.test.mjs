import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, advance, launch, succeed, decide, enact, EVENTS, valid, load, SAVE_KEY } from '../js/engine.js';
import { BASE_EVENTS, CHAIN_EVENTS, ROUTINE_EVENTS } from '../js/data/events.js';
import { SYNERGY_RULES } from '../js/data/synergies.js';
import { ENDINGS } from '../js/data/endings.js';
import { sectFlag } from '../js/data/factions.js';
import { SCANDAL_FLAG, ERASED } from '../js/warp.js';
import { schedule, matches, narrate, origin, drawLinked } from '../js/causality.js';
import { omen } from '../js/receipts.js';
import { decodeTablet, encodeTablet } from '../js/tablet.js';

const first=()=>0, last=()=>.999;
const copy=s=>decodeTablet(encodeTablet(s,true)).state;
const fresh=()=>{
  const s=newGame(first);
  s.empire.turn=10;
  s.lord.reignQuarters=11;
  return s;
};
function sign(s,eventId,index=0,random=first) {
  s.files[0]={eventId,choice:null};
  assert.ok(decide(s,eventId,index,random),eventId);
}
function seal(s) {
  for(const f of [...s.files,...s.routines]) f.choice??=0;
  assert.ok(advance(s,last));
}

test('联动的全部源、标记和目标均能从注册表及分支实际产生',()=>{
  const all=[...EVENTS.values(),...ROUTINE_EVENTS];
  const actions=all.flatMap(e=>e.choices.flatMap(c=>[c,...c.randomOutcomes??[]]));
  const world=new Set([SCANDAL_FLAG,...actions.flatMap(c=>[...c.worldFlags??[],...c.sect?[sectFlag(c.sect)]:[]])]);
  const personal=new Set(actions.flatMap(c=>c.personalFlags??[]));
  assert.equal(new Set(SYNERGY_RULES.map(r=>r.id)).size,SYNERGY_RULES.length);
  assert.ok(SYNERGY_RULES.length>=14);
  for(const r of SYNERGY_RULES) {
    for(const id of r.anySourceEvents??[]) assert.ok(all.some(e=>e.eventId===id),id);
    for(const f of r.requiredWorldFlags??[]) assert.ok(world.has(f),f);
    for(const f of r.requiredPersonalFlags??[]) assert.ok(personal.has(f),f);
    const deck=r.action==='weight'?BASE_EVENTS:CHAIN_EVENTS;
    assert.ok(deck.includes(EVENTS.get(r.targetEventId)),r.id);
  }
});

test('逐条触发联动，检查路径、年龄、冷却、急令、延迟与抽中才生效的权重',()=>{
  for(const r of SYNERGY_RULES) {
    const s=fresh(),e=s.empire;
    assert.equal(matches(s,r),false,r.id);
    if(r.requiresDeadLord) {
      const key=({fallen:'fallen_nurgle',collapse:'stability'})[r.requiresDeadLord]??r.requiresDeadLord;
      e.deadLordsHistory.push({name:'前任',turn:4,key,...ENDINGS[key]});
    }
    if(r.anySourceEvents) e.eventHistory[r.anySourceEvents[0]]=origin(s,'批复');
    e.worldFlags.push(...r.requiredWorldFlags??[]);
    s.lord.personalFlags.push(...r.requiredPersonalFlags??[]);
    for(const [path,c] of Object.entries(r.stateChecks??{})) {
      if(path==='equipped.forbidden') s.lord.equippedRelics=['stone'];
      else if(path==='expeditions.ultima') assert.ok(launch(s,'ultima',first));
      else {
        const fields=path.split('.'),key=fields.pop(),o=fields.reduce((v,k)=>v[k],s);
        assert.ok(Object.hasOwn(o,key),path);
        o[key]=c.min??c.max??c;
        if(key==='isDarkImperium') o.darkLeft=2;
        if(key==='crisis') o.stability=15;
      }
    }
    assert.ok(matches(s,r),r.id);
    let file;
    if(r.action==='weight') {
      const pool=[EVENTS.get('harvest'),EVENTS.get(r.targetEventId)];
      assert.equal(drawLinked(s,pool,first).eventId,'harvest');
      assert.deepEqual(e.triggeredSynergyIds,[]);
      file=drawLinked(s,pool,()=>.3);
    } else {
      schedule(s,EVENTS);
      file=e.delayedQueue[0];
      assert.ok(r.delayTurns>=1 && r.delayTurns<=4);
      assert.equal(file.due,e.turn+r.delayTurns,r.id);
      assert.equal(!!file.urgent,r.action==='urgent');
    }
    assert.equal(file.synergyId,r.id);
    assert.equal(file.eventId,r.targetEventId);
    assert.equal(file.causalOrigin.sourceQuarter,r.requiresDeadLord?5:11);
    assert.equal(matches(s,r),false);
    e.turn+=(r.cooldownQuarters??100)-1;
    assert.equal(matches(s,r),false);
    e.turn++;
    assert.equal(matches(s,r),!r.oncePerTimeline,r.id);
  }
});

test('圣战全卷逐项批示，概率分支、迷雾、数值界限及四条追报',()=>{
  const all=[...EVENTS.values()].filter(e=>e.eventId.startsWith('crusade_evt_'));
  let gambles=0,branches=0;
  const targets=new Set();
  assert.equal(all.length,24);
  for(const e of all) for(const [i,c] of e.choices.entries()) {
    assert.doesNotMatch(c.label,/[+−%％]|-\d/);
    assert.equal(omen(fresh().lord,c,e.segmentum),'');
    assert.doesNotMatch(omen({equippedRelics:['stone']},c,e.segmentum),/[0-9％%]/);
    if(c.randomOutcomes) gambles++;
    for(const [n,branch] of (c.randomOutcomes??[c]).entries()) {
      const s=fresh();
      sign(s,e.eventId,i,n?last:first);
      assert.ok(s.files[0].result.includes(branch.report),e.eventId);
      assert.ok(valid(s));
      for(const delta of [...Object.values(branch.effects),...Object.values(branch.favor??{}),
        ...Object.values(branch.gazeDelta??{}),branch.corruptionDelta,branch.loyaltyDelta,branch.throneDelta,branch.backlog]) {
        if(delta!=null) assert.ok(e.isCataclysm?Math.abs(delta)<=22:delta>=-12 && delta<=15,e.eventId);
      }
      if(c.triggerAfter) {
        const {eventId,delayTurns}=c.triggerAfter;
        targets.add(eventId);
        for(let j=0;j<delayTurns;j++) seal(s);
        assert.equal(s.files[0].eventId,eventId);
        assert.equal(s.files[0].causalOrigin.sourceLabel,c.label);
      }
      branches++;
    }
  }
  assert.deepEqual([targets.size,gambles,branches],[4,15,64]);
});

test('叛国急令优先于旧追报，再次换任仍指向被处决者，缺少前任用通称',()=>{
  let s=fresh();
  const id='crusade_evt_traitors',text=EVENTS.get(id).text;
  assert.match(narrate(s,null,text),/先任高领主.*封存/);
  s.lord.name='塞维琳';
  s.lord.loyalty=12;
  s.empire.delayedQueue.push({eventId:'brood',due:10});
  assert.ok(enact(s,'shadow_order',first));
  assert.equal(s.ending,'treason');
  s=copy(s);
  assert.ok(succeed(s,0,last));
  const f=s.files[0];
  assert.equal(f.eventId,id);
  assert.equal(f.causalOrigin.sourceLordName,'塞维琳');
  s.lord.stats.stability=1;
  s.files[1]={eventId:'harvest',choice:null};
  assert.ok(decide(s,'harvest',0,first));
  assert.equal(s.ending,'stability');
  s=copy(s);
  assert.ok(succeed(s,1,last));
  assert.deepEqual(s.files[0].causalOrigin,f.causalOrigin);
  const rendered=narrate(s,s.files[0],text);
  assert.ok(rendered.includes('塞维琳') && rendered.includes(ENDINGS.treason.cause));
  assert.doesNotMatch(rendered,/\{\{/);
  assert.ok(decide(s,id,0,first));
  assert.match(s.files[0].result,/因果关联/);
  assert.ok(valid(s));
});

test('恶魔庭与低语组合跨代兑现，死者私交清零，已签发追报仍附带隐藏修正',()=>{
  const s=fresh();
  sign(s,'bureau_evt_ink');
  assert.deepEqual(s.empire.triggeredSynergyIds,[]);
  s.lord.corruption=30;
  sign(s,'warp_evt_prophets',2);
  assert.deepEqual(s.empire.triggeredSynergyIds,['titan']);
  s.lord.stats.military=1;
  assert.ok(decide(s,'shadow',0,first));
  assert.ok(succeed(s,0,last));
  assert.deepEqual(s.lord.personalFlags,[]);
  seal(s);seal(s);
  const f=s.files[0];
  assert.equal(f.synergyId,'titan');
  assert.equal(f.causalOrigin.sourceLabel,EVENTS.get('warp_evt_prophets').choices[2].label);
  assert.ok(decide(s,f.eventId,0,first));
  assert.match(f.result,/因果关联.*信仰 \+18/);
  assert.equal(EVENTS.get(f.eventId).choices[0].effects.faith,16);
});

test('旧卷征船令影响圣战候选，编年史记入实收，不改写普通批示',()=>{
  const s=fresh();
  s.empire.council.munitorum=60;
  sign(s,'legend_evt_convoy_1');
  const id='crusade_evt_fuel';
  s.files[1]=drawLinked(s,[EVENTS.get(id)],first);
  assert.equal(s.files[1].causalOrigin.sourceLabel,'征用议员私舰');
  assert.ok(decide(s,id,0,first));
  assert.match(s.orders.at(-1),/因果关联.*军力 \+12/);
  assert.equal(EVENTS.get(id).choices[0].effects.military,10);
  assert.deepEqual(copy(s),s);
});

test('暗面黑船须有已签批的档案才会失联，急令在途时不会重复排队',()=>{
  const s=fresh();
  Object.assign(s.empire.segmentums.obscurus,{darkLeft:3,isDarkImperium:true});
  s.lord.seenBaseEventIds.push('throne_evt_blind');
  schedule(s,EVENTS);
  assert.deepEqual(s.empire.delayedQueue,[]);
  sign(s,'throne_evt_blind',1);
  const q=s.empire.delayedQueue[0];
  assert.equal(q.synergyId,'lostships');
  assert.deepEqual(q.causalOrigin,s.empire.eventHistory.throne_evt_blind);
  schedule(s,EVENTS);
  assert.equal(s.empire.delayedQueue.length,1);
  seal(s);
  assert.equal(s.files[0].eventId,'crusade_evt_manifest');
});

test('堕落抹名同步覆盖已排队追报、批示和标记出处',()=>{
  const s=fresh();
  sign(s,'crusade_evt_bones');
  s.lord.corruption=80;
  sign(s,'warp_evt_prophets',2);
  assert.equal(s.ending,'fallen_tzeentch');
  const e=copy(s).empire;
  assert.equal(e.eventHistory.crusade_evt_bones.sourceLordName,ERASED);
  assert.equal(e.flagOrigins.world_crusade_vigil.sourceLordName,ERASED);
  assert.ok(e.delayedQueue.every(q=>q.causalOrigin.sourceLordName===ERASED));
  assert.ok(e.delayedQueue.some(q=>q.synergyId==='erasure'));
});

test('旧版存档和晶板只补空表，旧追报不追造来源，篡改规则目标无效',()=>{
  const s=fresh(),prev=globalThis.localStorage;
  s.empire.delayedQueue.push({eventId:'brood',due:11});
  const old=structuredClone(s);
  for(const key of ['triggeredSynergyIds','synergyTurns','eventHistory','flagOrigins']) delete old.empire[key];
  try {
    globalThis.localStorage={getItem:k=>k===SAVE_KEY?JSON.stringify(old):null};
    assert.deepEqual(load(),s);
    assert.deepEqual(copy(old),s);
  } finally { globalThis.localStorage=prev; }
  seal(s);
  assert.equal(s.files[0].eventId,'brood');
  assert.equal(s.files[0].causalOrigin,undefined);
  s.files[0].synergyId='regent';
  assert.ok(!valid(s));
});
