import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, decide, defer, canDefer, ready, advance, succeed, valid, pendingHearing,
  EVENTS, load, SAVE_KEY } from '../js/engine.js';
import { ORIGINS } from '../js/data/origins.js';
import { FACTIONS } from '../js/data/factions.js';
import { RELICS } from '../js/data/relics.js';
import { BASE_EVENTS, CHAIN_EVENTS, INTERVENTIONS, FOLLOW_UPS } from '../js/data/packs/pack_forgeries.js';
import { clueFor, insightFor, ORIGIN_INSIGHTS } from '../js/data/origin_insights.js';
import { encodeTablet, decodeTablet } from '../js/tablet.js';
import { omen } from '../js/receipts.js';

const first=()=>0,last=()=>.999;
const copy=s=>decodeTablet(encodeTablet(s,false)).state;
function stage(id) {
  const s=newGame(first);
  s.files[0]={eventId:id,choice:null};
  return s;
}
function finish(s) {
  for(const f of [...s.files,...s.routines]) f.choice??=0;
  assert.ok(advance(s,last));
}
const sign=(s,index,random=first)=>assert.ok(decide(s,(pendingHearing(s)??s.files[0]).eventId,index,random));

test('真假同版，所有卷宗的实际分支、数值、签批结果与晶板一致',()=>{
  assert.equal(BASE_EVENTS.filter(e=>e.isForgery).length,12);
  assert.equal(BASE_EVENTS.filter(e=>e.isForgery===false).length,4);
  const all=[...BASE_EVENTS,...CHAIN_EVENTS,...INTERVENTIONS];
  let outcomes=0;
  for(const e of all) {
    assert.equal(EVENTS.get(e.eventId),e);
    assert.match(e.eventId,/^forge_evt_/);
    for(const [i,c] of e.choices.entries()) {
      assert.doesNotMatch(c.label,/伪造瞒报|真实急报|%|％|[+−-]\d/);
      assert.doesNotMatch(omen({equippedRelics:['stone']},c,e.segmentum),/\d|%|％/);
      for(const [j,b] of (c.randomOutcomes??[{}]).entries()) {
        if(c.randomOutcomes) outcomes++;
        const a={...c,...b};
        for(const key of Object.keys(a.favor??{})) assert.ok(FACTIONS[key]);
        for(const k of a.personalFlags??[]) assert.match(k,/^personal_forge_/);
        for(const k of a.worldFlags??[]) assert.match(k,/^world_forge_/);
        const s=stage(e.eventId);
        assert.equal(s.files[0].result,undefined);
        sign(s,i,j?last:first);
        const result=s.files[0].result;
        assert.ok(result.includes(a.report),e.eventId);
        if(typeof e.isForgery==='boolean'){
          assert.ok(result.startsWith(e.isForgery?'伪造瞒报':'真实急报'));
          assert.ok(s.orders[0].includes(result));
          assert.deepEqual(copy(s),s);
        }
        for(const [k,n] of Object.entries(a.effects)) assert.equal(s.lord.stats[k],50+n);
        assert.ok(!decide(s,e.eventId,i));
      }
    }
  }
  assert.equal(outcomes,32);
});

test('六种实际出身各八条可命中旁注，线索按出身、机构或已供奉圣物独立放行',()=>{
  assert.deepEqual(Object.keys(ORIGIN_INSIGHTS),ORIGINS.map(o=>o.id));
  for(const {id:origin} of ORIGINS) {
    const hits=new Set([...EVENTS.values()].map(e=>insightFor({origin},e)));
    const notes=ORIGIN_INSIGHTS[origin];
    assert.equal(notes.length,8);
    for(const r of notes) {
      assert.ok(hits.has(r.text) && r.text.length>=15 && r.text.length<=45);
      assert.doesNotMatch(r.text,/[0-9％%]/);
    }
  }
  for(const e of BASE_EVENTS) {
    const c=e.clueCheck,s=stage(e.eventId);
    s.lord.origin=c.origins[0];
    assert.ok(ORIGINS.some(o=>o.id===s.lord.origin));
    assert.equal(clueFor(s,e),e.clueHint);
    s.lord.origin=ORIGINS.find(o=>!c.origins.includes(o.id)).id;
    assert.ok(!clueFor(s,e));
    for(const id of c.relics) {
      assert.ok(RELICS.get(id).effects.revealDirection);
      s.lord.equippedRelics=[id];
      assert.equal(clueFor(s,e),e.clueHint);
    }
    s.lord.equippedRelics=[];
    for(const [k,n] of Object.entries(c.favor)) {
      const group=Object.hasOwn(s.empire.council,k)?s.empire.council:s.empire.organs;
      assert.ok(Object.hasOwn(group,k));
      group[k]=n-1;assert.ok(!clueFor(s,e));
      group[k]++;assert.equal(clueFor(s,e),e.clueHint);
    }
  }
});

test('四条追报保留批准时的来源，暗面批后揭晓，编年史按期回执',()=>{
  const targets=new Set();
  for(const e of BASE_EVENTS.filter(e=>e.isForgery)){
    const s=stage(e.eventId);
    if(e.segmentum==='obscurus')
      Object.assign(s.empire.segmentums.obscurus,{darkLeft:2,isDarkImperium:true});
    sign(s,0);
    const q=s.empire.delayedQueue[0];
    targets.add(q.eventId);
    assert.equal(q.causalOrigin.sourceLabel,e.choices[0].label);
    if(e.segmentum==='obscurus') {
      assert.match(s.orders[0],/回执待收/);
      assert.match(s.files[0].result,/伪造瞒报/);
    }
    while(s.empire.turn<q.due) finish(s);
    assert.equal(s.files[0].eventId,q.eventId);
    assert.match(JSON.stringify(s.empire.log),/伪造瞒报/);
  }
  assert.deepEqual(targets,new Set(CHAIN_EVENTS.map(e=>e.eventId)));
});

test('搁置不会提前批示、抽签或暴露真伪，每季限一次，重复延议仅在重呈时恶化',()=>{
  const id='forge_evt_grain';
  let s=stage(id);
  s.empire.backlog=96;
  assert.ok(defer(s,id));
  assert.equal(s.empire.backlog,100);
  assert.ok(!decide(s,id,0) && !defer(s,'shadow'));
  assert.deepEqual(s.empire.eventHistory,{});
  assert.deepEqual(s.empire.delayedQueue,[]);
  assert.doesNotMatch(s.orders.join(),/伪造瞒报/);
  s=copy(s);
  assert.ok(!defer(s,'shard'));
  s.files[1].choice=s.files[2].choice=0;
  assert.ok(ready(s) && advance(s,first));
  assert.equal(s.files.filter(f=>f.eventId===id).length,1);
  assert.match(s.files[0].causalOrigin.sourceLabel,/搁置自第 1 季/);
  assert.ok(defer(s,id));
  assert.equal(s.empire.council.administratum,50);
  finish(s);
  assert.equal(s.files[0].deferCount,2);
  assert.equal(s.empire.council.administratum,45);
  assert.match(s.orders.join(),/旧账终于腐烂/);
  s=copy(s);
  sign(s,0);
  assert.equal(s.empire.delayedQueue[0].due,s.empire.turn+2);
});

test('紧急、强制与高危公文不能延议，三席满额仍按期交还延议卷',()=>{
  for(const id of ['cataclysm_evt_mask','bureau_evt_vigil','rogue_evt_ark','forge_evt_gate']){
    const s=stage(id);
    assert.ok(!canDefer(s,s.files[0]) && !defer(s,id));
  }
  const s=stage('forge_evt_ice');
  s.files[0].urgent=true;
  assert.ok(!defer(s,s.files[0].eventId));
  delete s.files[0].urgent;
  assert.ok(defer(s,s.files[0].eventId));
  s.empire.expeditions=['rogue_evt_ark','rogue_evt_bell'].map(eventId=>({eventId,due:1,region:'solar',roll:.4}));
  s.empire.summons=true;
  finish(s);
  assert.equal(s.files.length,4);
  assert.equal(s.files[3].eventId,'forge_evt_ice');
  assert.deepEqual(copy(s),s);
});

test('跨代退回未批延议卷，保留原追报，换任与读档均不复制卷宗',()=>{
  let s=stage('harvest');
  sign(s,0);
  finish(s);finish(s);finish(s);
  assert.equal(s.files[0].eventId,'brood');
  const source=s.files[0].causalOrigin;
  assert.ok(defer(s,'brood'));
  for(let i=0;i<2;i++){
    s.lord.stats.stability=1;
    s.files[1]={eventId:'harvest',choice:null};
    assert.ok(decide(s,'harvest',0,first));
    assert.equal(s.ending,'stability');
    s=copy(s);
    assert.ok(succeed(s,0,first));
    assert.equal(s.files.filter(f=>f.eventId==='brood').length,1);
    assert.deepEqual(s.files[0].originalOrigin,source);
    assert.ok(valid(s));
  }
});

test('最后一件触发两步质询，未答不能盖印，刷新后仍先答，第三层截断',()=>{
  let s=stage('forge_evt_witness');
  s.files[1].choice=s.files[2].choice=1;
  sign(s,2);
  assert.equal(pendingHearing(s).eventId,'forge_evt_reverse');
  assert.ok(!ready(s) && !advance(s) && !defer(s,'forge_evt_reverse'));
  s=copy(s);
  sign(s,1);
  assert.equal(pendingHearing(s).eventId,'forge_evt_staff');
  assert.ok(!advance(s));
  s=copy(s);
  sign(s,1); // 幕僚案的第二项本可追问 oath，已达上限。
  assert.equal(pendingHearing(s),undefined);
  assert.equal(s.files.length,5);
  assert.ok(ready(s) && advance(s,last));
  assert.equal(s.files.length,3);
});

test('独立挂载表逐条触发，概率未命中不追问，质询不抢走原卷连锁',()=>{
  for(const [id,row] of Object.entries(FOLLOW_UPS)) for(const [i,link] of Object.entries(row)){
    const s=stage(id);
    sign(s,Number(i));
    assert.equal(pendingHearing(s).eventId,link.eventId??link);
    assert.ok(!decide(s,'shadow',0));
    assert.ok(!defer(s,'shadow'));
    assert.deepEqual(copy(s),s);
    if(id==='legend_evt_convoy_1') assert.equal(s.empire.delayedQueue[0].eventId,'legend_evt_convoy_2');
    if(link.chance){
      const t=stage(id);
      sign(t,Number(i),last);
      assert.ok(!pendingHearing(t));
    }
  }
  const s=stage('forge_evt_chorus');
  sign(s,2);
  assert.equal(pendingHearing(s).eventId,'forge_evt_cantor');
  const other=stage('forge_evt_chorus');
  sign(other,2,last);
  assert.ok(!pendingHearing(other));
});

test('质询触发叛国时立即停问，读档后可继任，不把传票带给下一任',()=>{
  let s=stage('forge_evt_seal');
  s.lord.loyalty=19;
  sign(s,1);sign(s,1);
  assert.equal(s.ending,'treason');
  assert.equal(s.files.length,4);
  assert.ok(!pendingHearing(s) && !advance(s));
  s=copy(s);
  assert.ok(succeed(s,1,first));
  assert.equal(s.empire.deadLordsHistory.length,1);
  assert.equal(s.empire.turn,1);
  assert.ok(s.files.every(f=>!f.hearingDepth));
});

test('M11 存档及晶板只补延议队列，异常传票深度、伪造延议记录不通过',t=>{
  const s=stage('harvest');
  sign(s,0);
  const old=structuredClone(s);
  delete old.empire.deferredQueue;
  const prev=globalThis.localStorage;
  t.after(()=>{globalThis.localStorage=prev;});
  globalThis.localStorage={getItem:k=>k===SAVE_KEY?JSON.stringify(old):null};
  assert.deepEqual(load(),s);
  assert.deepEqual(copy(old),s);
  const bad=stage('forge_evt_seal');
  sign(bad,1);
  bad.files[1].hearingDepth=3;
  assert.throws(()=>copy(bad));
  s.files[1].choice='deferred';
  assert.throws(()=>copy(s));
});
