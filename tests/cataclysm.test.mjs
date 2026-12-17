import test from 'node:test';
import assert from 'node:assert/strict';
import { BASE_EVENTS, CHAIN_EVENTS } from '../js/data/packs/pack_cataclysm.js';
import { EVENTS, KEYS, advance, decide, eligible, newGame, succeed, valid, load, SAVE_KEY } from '../js/engine.js';
import { SECTORS, defenseDelta } from '../js/galaxy.js';
import { FACTIONS } from '../js/data/factions.js';
import { omen } from '../js/receipts.js';
import { encodeTablet, decodeTablet } from '../js/tablet.js';
import { ENDINGS } from '../js/data/endings.js';
import { visible } from '../js/warp.js';

const first=()=>0;
const all=[...BASE_EVENTS,...CHAIN_EVENTS];
const id=key=>'cataclysm_evt_'+key;
const high=s=>s.files.filter(f=>EVENTS.get(f.eventId).isCataclysm);
const fromTablet=s=>decodeTablet(encodeTablet(s,false)).state;
function present(key) {
  const s=newGame(first);
  s.empire.turn=6;
  s.files[0]={eventId:id(key),choice:null};
  return s;
}
function seal(s,random=first) {
  for(const f of [...s.files,...s.routines]) f.choice??=0;
  assert.ok(advance(s,random));
}

test('26 份灭绝警报均已注册，标记隔离，效果与赌局均在批示后揭示',()=>{
  assert.equal(all.length,26);
  assert.equal(CHAIN_EVENTS.length,4);
  assert.ok(all.filter(e=>e.choices.some(c=>c.randomOutcomes)).length>=16);
  const s=newGame(first);
  for(const e of all) {
    assert.equal(EVENTS.get(e.eventId),e);
    assert.ok(e.isCataclysm && SECTORS[e.segmentum]);
    assert.match(e.eventId,/^cataclysm_evt_/);
    for(const c of e.choices) {
      assert.doesNotMatch(c.label,/[0-9%％+−-]/);
      assert.equal(omen(s.lord,c,e.segmentum),'');
      const hint=omen({...s.lord,equippedRelics:['stone']},c,e.segmentum);
      assert.doesNotMatch(hint,/[0-9%％+−-]/);
      if(c.randomOutcomes) assert.equal(hint,'');
      for(const o of c.randomOutcomes??[c]) {
        const a={...c,...o};
        assert.ok(a.report && !e.text.includes(a.report));
        assert.ok(Object.keys(a.favor??{}).every(k=>Object.hasOwn(FACTIONS,k)));
        for(const flag of a.worldFlags??[]) assert.match(flag,/^world_cataclysm_/);
        for(const flag of a.personalFlags??[]) assert.match(flag,/^personal_cataclysm_/);
        const values=[...Object.values(a.effects),a.throneDelta??0,defenseDelta(a.effects)];
        assert.ok(values.every(n=>Number.isInteger(n) && n>=-28 && n<=22));
      }
    }
  }
});

test('全局前六季免抽危机，三时代临界值按入季时钟计算',()=>{
  const s=newGame(first);
  for(let turn=0;turn<6;turn++) {
    assert.equal(s.empire.turn,turn);
    assert.ok(BASE_EVENTS.every(e=>!eligible(e,s)));
    assert.equal(high(s).length,0);
    seal(s);
  }
  assert.equal(high(s).length,1);
  for(const [turn,rate] of [[6,.25],[15,.25],[16,.55],[35,.55],[36,.75],[80,.75]]) {
    for(const roll of [rate-.001,rate]) {
      const next=newGame(first);
      next.empire.turn=turn-1;
      seal(next,()=>roll);
      assert.equal(high(next).length,Number(roll<rate));
      assert.equal(next.files.length,3);
    }
  }
});

test('主危机与常规池独立洗牌，紧急送达的追报不受抽签挤占',()=>{
  const s=newGame(first),seen=new Set();
  s.empire.turn=5;
  for(let i=0;i<BASE_EVENTS.length+1;i++) {
    s.empire.throneStability=100;
    seal(s);
    assert.equal(high(s).length,1);
    const key=high(s)[0].eventId;
    if(i<BASE_EVENTS.length) assert.ok(!seen.has(key));
    else assert.ok(![...seen].slice(-4).includes(key));
    seen.add(key);
  }
  assert.equal(seen.size,22);
  const order=['echo','tomb',id('winter'),'pilots'];
  s.empire.delayedQueue=order.map(eventId=>({eventId,due:s.empire.turn+1}));
  seal(s);
  assert.deepEqual(s.files.map(f=>f.eventId),order.slice(0,3));
  assert.equal(s.empire.delayedQueue.length,1);
  seal(s);
  assert.equal(s.files[0].eventId,'pilots');
});

test('每个固定选项与每个赌局结果可执行、存档并保留命中回执',()=>{
  for(const e of all) for(const [index,c] of e.choices.entries()) {
    const outcomes=c.randomOutcomes??[c];
    for(const [i,o] of outcomes.entries()) {
      const s=present(e.eventId.slice('cataclysm_evt_'.length));
      for(const [key,n] of Object.entries(c.requires??{}))
        (key in s.empire.organs?s.empire.organs:s.empire.council)[key]=n;
      s.lord.corruption=c.minCorruption??0;
      assert.ok(decide(s,e.eventId,index,()=>i===0?0:.999),e.eventId);
      assert.ok(!decide(s,e.eventId,index,first));
      const file=s.files[0];
      assert.ok(file.result.startsWith(o.report+' · '));
      assert.ok(s.orders[0].endsWith(file.result));
      for(const k of KEYS) assert.equal(s.lord.stats[k],50+(o.effects[k]??0));
      assert.equal(s.empire.segmentums[e.segmentum].stability,65+defenseDelta(o.effects));
      assert.equal(s.ending,o.fatalEnding??null);
      assert.deepEqual(fromTablet(s),s);
    }
  }
});

test('四组余震在致死批示后保留，换届不改到期季度，不额外抽主危机',()=>{
  for(const [start,key,cost,target,delay] of [
    ['coolant',0,'stability','winter',2],
    ['patriarch',0,null,'genealogy',2],
    ['engine',0,'military','shards',3],
    ['defection',0,null,'arrears',3]
  ]) {
    let s=present(start);
    if(cost) s.lord.stats[cost]=1;
    const due=s.empire.turn+delay;
    assert.ok(decide(s,id(start),key,()=>.9));
    assert.ok(s.ending);
    assert.equal(s.archive.martyrs,1);
    s=fromTablet(s);
    const causalOrigin={sourceQuarter:7,sourceLordName:s.lord.name,sourceLabel:EVENTS.get(id(start)).choices[key].label};
    assert.deepEqual(s.empire.delayedQueue,[{eventId:id(target),due,causalOrigin}]);
    assert.ok(succeed(s,0,first));
    assert.ok(s.empire.worldFlags.includes('world_cataclysm_'+target));
    while(s.empire.turn<due) {
      assert.ok(!s.files.some(f=>f.eventId===id(target)));
      seal(s);
    }
    assert.deepEqual(high(s),[{eventId:id(target),due,causalOrigin,choice:null}]);
    assert.equal(s.empire.delayedQueue.length,0);
    assert.ok(decide(s,id(target),0,first));
  }
});

test('殉职不伪造四维归零，读档保留候选人，太阳或王座覆灭仍优先',t=>{
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  let saved;
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>k===SAVE_KEY?saved:null}});
  t.after(()=>{
    if(original) Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  });
  for(const [start,ending] of [['patriarch','patriarch'],['defection','frontline']]) {
    const s=present(start);
    assert.ok(decide(s,id(start),0,()=>.5));
    assert.equal(s.ending,ending);
    assert.ok(KEYS.every(k=>s.lord.stats[k]>0));
    assert.equal(s.candidates.length,3);
    assert.equal(s.empire.throneStability,77);
    assert.equal(s.empire.deadLordsHistory[0].title,ENDINGS[ending].title);
    saved=JSON.stringify(s);
    assert.deepEqual(load(),s);
    s.lastDecision='harvest';
    assert.ok(!valid(s));
  }
  for(const end of ['night','ruin']) {
    const s=present('patriarch');
    if(end==='night') s.empire.throneStability=3;
    else {s.empire.turn=36;s.empire.segmentums.solar.stability=2;}
    decide(s,id('patriarch'),0,first);
    assert.equal(s.ending,end);
    assert.ok(!succeed(s,0,first));
    assert.deepEqual(fromTablet(s),s);
  }
});

test('禁术与督战赌局的临界点，废码瘫痪，灰骑士代价与四神低语门槛',()=>{
  for(const roll of [.44999,.45]) {
    const s=present('tendril');
    decide(s,id('tendril'),0,()=>roll);
    assert.equal(s.lord.stats.military,roll<.45?72:36);
    assert.equal(s.empire.organs.custodes,roll<.45?50:30);
  }
  const win=present('defection');
  decide(win,id('defection'),0,()=>.4999);
  assert.ok(!win.ending && win.lord.loyalty===93);
  const virus=present('scrapcode');
  decide(virus,id('scrapcode'),0,()=>.99);
  assert.equal(virus.empire.backlog,68);
  assert.equal(virus.lord.stats.logistics,22);
  const titan=present('brass');
  titan.empire.organs.grey_knights=39;
  assert.ok(!decide(titan,id('brass'),0));
  titan.empire.organs.grey_knights=40;
  assert.ok(decide(titan,id('brass'),0));
  assert.equal(titan.lord.stats.stability,26);
  assert.equal(titan.empire.organs.grey_knights,22);
  for(const start of ['brass','hunger','pyre','procession']) {
    const s=present(start);
    const c=EVENTS.get(id(start)).choices[2];
    s.lord.corruption=34;
    assert.ok(!visible(s.lord,c) && !decide(s,id(start),2));
    s.lord.corruption=35;
    assert.ok(visible(s.lord,c) && decide(s,id(start),2));
    assert.equal(s.lord.corruption,61);
    assert.equal(Math.max(...Object.values(s.lord.warpGaze)),28);
  }
});
