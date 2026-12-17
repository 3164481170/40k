import test from 'node:test';
import assert from 'node:assert/strict';
import { eligible, EVENTS, newGame, save, load, decide, advance, enact, succeed, remaining, KEYS, SAVE_KEY } from '../js/engine.js';
import { ORIGINS, originOf } from '../js/data/origins.js';

const first = ()=>0;
const last = ()=>.99999;

test('致命批复保留后果，跨年继任与二度殉职',()=>{
  const s = newGame(first);
  const {empire,lord} = s;
  empire.turn=3;
  lord.reignQuarters=4;
  lord.stats.faith=1;
  enact(s,'tithe');
  decide(s,'shard',0,first);
  assert.equal(s.ending,'faith');
  assert.equal(s.candidates.length,3);
  assert.equal(new Set(s.candidates.map(c=>c.origin)).size,3);
  assert.equal(new Set(s.candidates.map(c=>c.name)).size,3);
  assert.deepEqual(lord.personalFlags,['mars_favor']);
  assert.deepEqual(empire.worldFlags,['trial']);
  assert.equal(empire.deadLordsHistory[0].reignQuarters,4);
  assert.equal(empire.log[0].orders.length,3);
  assert.ok(!succeed(s,-1) && !decide(s,'harvest',0) && !advance(s));
  assert.equal(empire.deadLordsHistory.length,1);
  const successor=s.candidates[1];
  assert.ok(succeed(s,1,last));
  assert.equal(s.lord.name,successor.name);
  assert.equal(empire.turn,4);
  assert.equal(remaining(s,'tithe'),1);
  assert.deepEqual(s.lord.personalFlags,[]);
  assert.equal(s.lord.reignQuarters,1);
  assert.deepEqual(s.lord.seenBaseEventIds,s.files.map(f=>f.eventId));
  assert.deepEqual(empire.delayedQueue,[{eventId:'tomb',due:5,
    causalOrigin:{sourceQuarter:4,sourceLordName:lord.name,sourceLabel:'准许密试，封存记录'}}]);
  assert.ok(!succeed(s,1));
  s.lord.stats.faith=1;
  enact(s,'vault');
  assert.equal(empire.deadLordsHistory.length,2);
  assert.ok(succeed(s,0,first));
  assert.equal(s.files[0].eventId,'tomb');
  assert.equal(empire.log.length,4);
});

test('未批追报顺延，已批追报不复发，新追报接续',()=>{
  const s=newGame(first);
  s.files=['brood','echo','tomb'].map(eventId=>({eventId,due:0,choice:null}));
  s.lord.stats.military=1;
  decide(s,'brood',0);
  succeed(s,0);
  assert.deepEqual(s.files.map(f=>f.eventId),['echo','tomb','refugees']);
  assert.deepEqual(s.lord.seenBaseEventIds,[]);
  assert.equal(s.empire.delayedQueue.length,0);
});

test('出身修正与盖印被动，归零时不能靠特质续命',()=>{
  assert.ok(ORIGINS.length>=6);
  for(const o of ORIGINS) {
    const s=newGame(first);
    s.lord.stats.stability=1;
    enact(s,'tithe');
    s.candidates[0].origin=o.id;
    succeed(s,0,first);
    for(const k of KEYS) assert.equal(s.lord.stats[k],38+o.modifiers[k]);
    for(const f of s.files) decide(s,f.eventId,1);
    const stats={...s.lord.stats};
    stats[o.bonus]++;
    assert.ok(advance(s,first));
    assert.deepEqual(s.lord.stats,stats);
    assert.ok(!advance(s));
    assert.equal(s.lord.reignQuarters,2);
  }
});

test('私人馈赠只限密试许可者本人',()=>{
  const s=newGame(first);
  decide(s,'shard',0);
  decide(s,'harvest',1);
  decide(s,'shadow',1);
  advance(s,last);
  assert.ok(eligible(EVENTS.get('audience'),s));
  s.lord.stats.faith=1;
  enact(s,'vault');
  succeed(s,0,last);
  assert.ok(!eligible(EVENTS.get('audience'),s));
  assert.ok(s.empire.worldFlags.includes('trial'));
});

test('旧版活档及结局档迁移，死亡刷新不重抽且只入册一次',t=>{
  const store=new Map();
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)
  }});
  t.after(()=>{
    if(original) Object.defineProperty(globalThis,'localStorage',original);
    else delete globalThis.localStorage;
  });
  const old={turn:11,flags:['trial'],queue:[{eventId:'echo',due:12}],log:[],cooldowns:{fleet:13},
    stats:{logistics:42,military:61,faith:17,stability:59},recent:['brood','house','storm'],
    files:[{eventId:'brood',choice:null},{eventId:'house',choice:1},{eventId:'storm',choice:null}],
    orders:['清偿血债'],edict:null,ending:null};
  store.set(SAVE_KEY,JSON.stringify(old));
  const living=load();
  assert.equal(living.lord.reignQuarters,12);
  assert.deepEqual(living.files,old.files);
  assert.deepEqual(living.lord.seenBaseEventIds,['house','storm']);
  assert.ok(originOf(living.lord.origin));
  old.stats.faith=0;
  old.ending='faith';
  store.set(SAVE_KEY,JSON.stringify(old));
  const dead=load();
  assert.equal(dead.empire.deadLordsHistory.length,1);
  assert.ok(save(dead));
  assert.deepEqual(load(),dead);
  succeed(dead,0);
  assert.deepEqual(dead.files.slice(0,2).map(f=>f.eventId),['brood','echo']);
  assert.ok(save(dead));
  assert.deepEqual(load(),dead);
});
