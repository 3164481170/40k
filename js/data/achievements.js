import { IMPERIAL_RELICS, RELICS } from './relics.js';

const medal=(id,name,icon,hint,condition,test)=>({id,name,icon,hint,condition,test});
const collected=(s,category)=>IMPERIAL_RELICS.filter(r=>category?r.category===category:!r.milestone)
  .every(r=>s.unlockedRelicIds.includes(r.id));

export const ACHIEVEMENTS=[
  medal('seal','初次盖印','seal','让印玺第一次陷入火漆。','完成一次季度盖印。',(_,f)=>f.sealed),
  medal('mortal','凡人之躯比肩神明','crown','在同一把椅子上度过数个寒暑。','同一领主存活并完成 12 季执政。',s=>s.lord.reignQuarters>12),
  medal('beacon','星炬不灭','faith','挺过大裂隙，深入利维坦的阴影。','单条时间线进入第 45 季。',s=>s.empire.turn>=44),
  medal('tyrant','铁腕暴君','military','让数个世界从税册上消失。','单条时间线批准 5 次灭绝令。',s=>s.empire.exterminatus>=5),
  medal('clear','文山之巅','scroll','让内政部最后一张桌面露出木纹。','将公文积压降至零。',s=>s.empire.backlog===0),
  medal('edict','一言成法','book','让一道意志传遍帝国。','颁布一道全局政令。',s=>!!s.edict),
  medal('vigil','金座回春','gear','在星炬警报中挽救王座。','一次批示或政令使王座从 25 或以下恢复到 25 以上。',(s,f)=>f.throne<=25 && s.empire.throneStability>25),
  medal('bastion','泰拉壁垒','stability','令禁军亲自向你致敬。','皇宫戒备度达到 85。',s=>s.empire.organs.custodes>=85),
  medal('frontier','五域同辉','stability','让每一条战线都坚过初年。','五域防线同时达到 70。',s=>Object.values(s.empire.segmentums).every(z=>z.stability>=70)),
  medal('legend','传奇的见证者','book','为一段加密通讯写下终章。','完成一条四幕传奇人物线。',s=>s.empire.worldFlags.some(k=>/^world_legend_\w+_closed$/.test(k))),
  medal('walker','亚空间行者','seal','在堕落边缘行走一整年。','单任腐化 ≥75，连续存活盖印 4 季。',s=>s.lord.warpQuarters>=4),
  medal('pawn','四神玩物','cross','听见四种声音同时呼唤你的名字。','四神注视同时达到 30。',s=>Object.values(s.lord.warpGaze).every(n=>n>=30)),
  medal('martyr','泰拉殉道者','faith','让石匠在不同纪元反复刻下墓志铭。','跨时间线累计殉职 5 任。',s=>s.archive.martyrs>=5),
  medal('erased','无名之墓','cross','让审判庭抹去一位领主的真名。','经历一次彻底堕落。',s=>s.empire.worldFlags.includes('world_warp_scandal')),
  medal('loyal','至死效忠','crown','让忠诚仪表的指针触及尽头。','忠诚度达到 100。',s=>s.lord.loyalty===100),
  medal('machine','万机之神眷顾者','gear','重聚黄金时代的机魂。','收录全部 6 件黄金时代遗珍。',s=>collected(s,'archaeotech')),
  medal('trader','行商浪人之友','ship','让星港重逢的钟声响彻数个纪元。','跨时间线累计签收 6 份返航战报。',s=>s.archive.voyages>=6),
  medal('forbidden','禁忌收藏家','vault','用异形的秘密填满供桌，等候下季。','同时供奉 3 件禁忌圣物并存活盖印一季。',(s,f)=>f.sealed && s.lord.equippedRelics.filter(id=>RELICS.get(id)?.category==='forbidden').length===3),
  medal('fleet','两帆出港','ship','让两份特许状同时漂泊。','同时派出两支远征队。',s=>s.empire.expeditions.length===2),
  medal('keeper','圣物守藏人','vault','填满四座旧圣龛。','收录全部 24 件常规圣物。',s=>collected(s))
];
