import test from 'node:test';
import assert from 'node:assert/strict';
import { EVENTS, newGame, advance, decide, load, reinforce, succeed } from '../js/engine.js';
import { changeDefense, endangered, quarterBalance, rotateGalaxy, yieldOf } from '../js/galaxy.js';

const first=()=>0;
const fresh=()=>newGame(first);
function readBack(t,s) {
  const old=globalThis.localStorage;
  const data=JSON.stringify(s);
  globalThis.localStorage={getItem:()=>data};
  t.after(()=>{if(old) globalThis.localStorage=old; else delete globalThis.localStorage;});
  return load();
}
function seal(s) {
  for(const f of [...s.files,...s.routines]) f.choice??=0;
  assert.ok(advance(s,first));
}

test('五域初始收支相抵，增援受资源、上限与季度额度约束',t=>{
  const s=fresh(), z=s.empire.segmentums;
  assert.deepEqual(Object.keys(z),['solar','ultramar','obscurus','tempestus','ultima']);
  assert.ok(Object.values(z).every(r=>r.stability===65 && !r.isDarkImperium));
  assert.deepEqual(quarterBalance(s.empire),{tax:5,logistics:0,military:0});
  assert.ok(!reinforce(s,'solar','faith'));
  assert.ok(!reinforce(s,'terra','military'));
  s.lord.stats.logistics=8;
  assert.ok(!reinforce(s,'ultima','logistics'));
  s.lord.stats.logistics=50;
  assert.ok(reinforce(s,'tempestus','military'));
  assert.equal(s.lord.stats.military,42);
  assert.equal(z.tempestus.stability,87);
  assert.ok(!reinforce(readBack(t,s),'solar','military'));
  seal(s);
  assert.ok(reinforce(s,'tempestus','logistics'));
  assert.equal(z.tempestus.stability,100);
  seal(s);
  assert.ok(!reinforce(s,'tempestus','military'));
});

test('防线到 15 停税，29 仍受围，30 解围，季度合并扣费',()=>{
  const s=fresh(), z=s.empire.segmentums.tempestus;
  changeDefense(z,-50);
  assert.equal(yieldOf(z),0);
  assert.deepEqual(quarterBalance(s.empire),{tax:4,logistics:-1,military:-2});
  seal(s);
  assert.match(s.empire.log[0].orders[0],/后勤 -1，军力 -2/);
  changeDefense(z,14);
  assert.ok(endangered(z));
  changeDefense(z,1);
  assert.ok(yieldOf(z)>0 && !endangered(z));
  changeDefense(z,-22);
  assert.ok(reinforce(s,'tempestus','logistics'));
  assert.equal(z.stability,30);
  assert.equal(quarterBalance(s.empire).military,0);
});

test('断联有时间或风暴门槛，只影响两域，分别持续 2 和 4 季',()=>{
  const {empire}=fresh();
  const z=empire.segmentums;
  empire.turn=11;
  rotateGalaxy(empire,first);
  assert.ok(Object.values(z).every(r=>!r.isDarkImperium));
  empire.turn++;
  const rolls=[0,0,0,.999];
  rotateGalaxy(empire,()=>rolls.shift());
  assert.deepEqual(Object.values(z).map(r=>r.darkLeft),[0,0,2,0,4]);
  for(let i=1;i<=4;i++) {
    empire.turn++;
    rotateGalaxy(empire,()=>.95);
    assert.equal(z.obscurus.isDarkImperium,i<2);
    assert.equal(z.ultima.isDarkImperium,i<4);
  }
  const s=fresh();
  s.files[0]={eventId:'storm',choice:null};
  assert.ok(decide(s,'storm',0));
  seal(s);
  assert.equal(s.empire.segmentums.obscurus.darkLeft,2);
  assert.ok(s.empire.worldFlags.includes('world_warp_storm'));
});

test('暗面直连即时生效，回执按实际变化记录，跨殉职读档只投递一次',t=>{
  const s=fresh(), id='legend_evt_convoy_1';
  s.files[0]={eventId:id,choice:null};
  Object.assign(s.empire.segmentums.ultima,{darkLeft:3,isDarkImperium:true});
  s.lord.stats.logistics=7;
  assert.ok(decide(s,id,0,first));
  assert.equal(s.ending,'logistics');
  assert.equal(s.empire.segmentums.ultima.stability,67);
  assert.match(s.empire.log[0].orders[0],/\?\?\?/);
  assert.equal(s.empire.pendingReports[0].due,1);
  const next=readBack(t,s);
  assert.ok(succeed(next,0,first));
  assert.equal(next.empire.segmentums.ultima.stability,67);
  assert.equal(next.empire.segmentums.ultima.darkLeft,2);
  assert.ok(next.files.some(f=>f.eventId==='legend_evt_convoy_2'));
  assert.ok(next.empire.worldFlags.includes('world_legend_hulls'));
  const [order,summary]=next.empire.log.find(row=>row.orders[0]?.kind==='legend').orders;
  assert.equal(order.name,'指挥官但丁');
  assert.match(summary,/暗面回执.*后勤 -7.*防线 \+2/);
  assert.equal(next.empire.pendingReports.length,0);
  seal(next);
  assert.equal(next.empire.log.flatMap(row=>row.orders).filter(m=>String(m).startsWith('暗面回执')).length,1);
});

test('太阳星域沦陷优先于支柱崩溃，刷新后也不能继任或增援',t=>{
  const s=fresh(), id='legend_evt_vigil_1';
  s.files[0]={eventId:id,choice:null};
  s.empire.segmentums.solar.stability=1;
  s.lord.stats.stability=1;
  assert.ok(decide(s,id,0));
  const restored=readBack(t,s);
  assert.equal(restored.ending,'ruin');
  assert.deepEqual(restored.candidates,[]);
  assert.ok(!succeed(restored,0) && !advance(restored) && !reinforce(restored,'solar','military'));
});

test('版本 4 迁移保留批示、历史与进度，回填现任通讯人名',t=>{
  const s=fresh();
  s.version=4;
  for(const k of ['segmentums','reinforced','pendingReports']) delete s.empire[k];
  s.empire.turn=17;
  s.orders.push({kind:'legend',eventId:'legend_evt_forge_2',name:'旧署名',decision:'原批复'});
  s.empire.log.push({turn:2,orders:[{kind:'legend',eventId:'legend_evt_vigil_4',decision:'封存调查，驱逐巡察使'}]});
  const restored=readBack(t,s);
  assert.equal(restored.version,6);
  assert.equal(restored.empire.turn,17);
  assert.deepEqual(restored.empire.segmentums,fresh().empire.segmentums);
  assert.equal(restored.orders[0].name,'贝利撒留·考尔');
  assert.equal(restored.orders[0].decision,'原批复');
  assert.equal(restored.empire.log[0].orders[0].decision,'封存调查，驱逐禁军统帅');
});

test('全部传奇直连均有固定署名、职衔和星域',()=>{
  const contacts={
    forge:['贝利撒留·考尔','火星大贤者 · 帝国摄政首席技师','solar'],
    escrow:['无尽者塔拉辛','索勒姆纳斯首席考古学家 · 太空死灵霸主','ultima'],
    hunger:['审判官克里普特曼','异端审判庭异形庭（Ordo Xenos）审判官','ultramar'],
    beacon:['活圣人塞勒斯汀','国教活圣人 · 神皇之刃','obscurus'],
    convoy:['指挥官但丁','圣血天使战团长 · 帝国暗面摄政','ultima'],
    vigil:['图拉真·瓦罗里斯','帝国禁军统帅 · 泰拉高领主','solar']
  };
  for(const [key,expected] of Object.entries(contacts)) {
    for(let i=1;i<=4;i++) {
      const {legendCharacter:c,segmentum}=EVENTS.get('legend_evt_'+key+'_'+i);
      assert.deepEqual([c.name,c.title,segmentum],expected);
    }
  }
});
