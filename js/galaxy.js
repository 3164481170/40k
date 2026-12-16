import { powers } from './vault.js';
export const SECTORS = {
  solar:     {name:'太阳星域',detail:'神圣泰拉核心',yield:1,point:[48,50]},
  ultramar:  {name:'极限星域',detail:'东部边疆壁垒',yield:1.2,point:[79,76]},
  obscurus:  {name:'朦胧星域',detail:'恐惧之眼前线',yield:0.8,point:[21,24],risk:0.24},
  tempestus: {name:'暴风星域',detail:'铸造与农业腹地',yield:1.4,point:[21,76]},
  ultima:    {name:'远东边疆',detail:'星炬边缘地带',yield:0.6,point:[79,24],risk:0.18}
};
export const AID_COST=8;
export const AID_POWER=22;
export const STORM_FLAG='world_warp_storm';
const keys=Object.keys(SECTORS);
const clamp=n=>Math.max(0,Math.min(n,100));

export function galaxy() {
  return {
    segmentums:Object.fromEntries(keys.map(id=>[id,{
      stability:65,titheYield:SECTORS[id].yield,isDarkImperium:false,darkLeft:0,crisis:false
    }])),
    reinforced:null, pendingReports:[]
  };
}

export function validGalaxy(empire) {
  return keys.every(id=>{
    const z=empire.segmentums[id];
    return Number.isInteger(z.stability) && z.stability>=0 && z.stability<=100 &&
      Number.isFinite(z.titheYield) && z.titheYield>=0 && typeof z.crisis==='boolean' &&
      Number.isInteger(z.darkLeft) && z.darkLeft>=0 && z.darkLeft<=4 &&
      z.isDarkImperium===(z.darkLeft>0) && (!z.isDarkImperium || !!SECTORS[id].risk);
  }) && (empire.reinforced===null || keys.includes(empire.reinforced)) &&
    Array.isArray(empire.pendingReports) && empire.pendingReports.every(r=>Number.isInteger(r.due) && typeof r.summary==='string');
}

export const endangered=z=>z.stability<=15 || (z.crisis && z.stability<30);
export const yieldOf=z=>endangered(z)?0:z.titheYield*z.stability/65;
export function quarterBalance(empire) {
  const zones=Object.values(empire.segmentums);
  const tax=Math.round(zones.reduce((total,z)=>total+yieldOf(z),0));
  const crises=zones.filter(endangered).length;
  return {tax,logistics:tax-5,military:crises ? -2*crises : 0};
}

// 防线按本地批示中稳固、军力、后勤、信仰四项的加权变化结算。
export function defenseDelta({stability=0,military=0,logistics=0,faith=0}) {
  return Math.round(stability*0.8+military*0.5+logistics*0.25+faith*0.2);
}

export function changeDefense(z,amount) {
  const was=endangered(z);
  z.stability=clamp(z.stability+amount);
  z.crisis=z.stability<=15 || (was && z.stability<30);
}

export function reinforce(s,id,resource) {
  const {empire,lord}=s;
  if(s.ending || empire.reinforced || !keys.includes(id) || !['logistics','military'].includes(resource)) return false;
  const zone=empire.segmentums[id];
  if(zone.stability>=100 || lord.stats[resource]<=AID_COST) return false;
  const before=zone.stability;
  lord.stats[resource]-=AID_COST;
  changeDefense(zone,AID_POWER+powers(lord).aidBonus);
  empire.reinforced=id;
  s.orders.push('驰援'+SECTORS[id].name+' · '+(resource==='logistics'?'后勤':'军力')+' −'+AID_COST+'，防线 +'+(zone.stability-before));
  return true;
}

export function rotateGalaxy(empire,random) {
  empire.reinforced=null;
  const alarm=empire.throneStability<=25;
  const orders=[];
  empire.pendingReports=empire.pendingReports.filter(report=>{
    if(report.due>empire.turn) return true;
    orders.push(report.order,'暗面回执 · '+report.summary);
    return false;
  });
  for(const id of keys) {
    const z=empire.segmentums[id], region=SECTORS[id];
    if(!region.risk) continue;
    if(z.darkLeft>0) {
      z.darkLeft--;
      if(!z.darkLeft) orders.push(region.name+' · 星炬重现，链路恢复');
    } else if((alarm || empire.turn>=12 || empire.worldFlags.includes(STORM_FLAG)) && random()<region.risk*(alarm?2.5:1)) {
      z.darkLeft=2+Math.floor(random()*3);
      orders.push(region.name+' · 星炬黯淡，通讯干扰 '+z.darkLeft+' 季');
    }
    z.isDarkImperium=z.darkLeft>0;
  }
  if(orders.length) empire.log.unshift({turn:empire.turn,orders});
}
