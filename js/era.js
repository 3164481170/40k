import { powers } from './vault.js';

const ages=[
  {name:'I · 漫长守望',crisisChance:.25,note:'每季积压 +3',decay:3,backlog:3,corruption:0,pressure:0},
  {name:'II · 猩红大裂隙',crisisChance:.55,note:'每季腐化 +1，王座额外 −1',decay:4,backlog:0,corruption:1,pressure:0},
  {name:'III · 利维坦之影',crisisChance:.75,note:'每季全域防线 −2',decay:3,backlog:0,corruption:0,pressure:2}
];
export const era=turn=>ages[turn<16?0:turn<36?1:2];
export const decay=s=>Math.max(0,era(s.empire.turn).decay-powers(s.lord).decayShield);
export const throne=n=>Math.max(0,Math.min(n,100));
