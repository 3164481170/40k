export const RELIC_CLASSES={
  archaeotech:'黄金时代遗珍', ecclesiarchy:'国教与圣人遗骸',
  crusade:'远征军团与禁卫重器', forbidden:'禁忌与异形黑箱', archive:'档案馆隐藏传世圣物'
};

const relic=(category,id,name,inscription,effects,giftFrom)=>({category,id,name,inscription,effects,giftFrom});
const machine=(...args)=>relic('archaeotech',...args);
const saint=(...args)=>relic('ecclesiarchy',...args);
const legion=(...args)=>relic('crusade',...args);
const black=(...args)=>relic('forbidden',...args);

export const IMPERIAL_RELICS=[
  machine('stc','永燃STC标准模板核心','它仍在为一座死城排定明日的产量。',{stats:{logistics:2}}),
  machine('scribe','自动书吏圣机','最后一位操作员已化为墨水。',{backlog:-6},'administratum'),
  machine('phase','星炬相位谐振仪','两次心跳之间，机魂替王座守夜。',{decayShield:1},'mechanicus'),
  machine('kiln','无焰铸炉之心','炉膛冰冷，铸锭却烙有明日的日期。',{stats:{logistics:1,military:1}}),
  machine('loom','火星经纬仪','每校准一颗星，赤袍便多行一次礼。',{favor:{mechanicus:3}}),
  machine('census','末日人口算筹','它把死人计入产能，也计入选民。',{backlog:-3,favor:{administratum:2}}),

  saint('blood','殉道者金血圣瓶','分置万座圣堂，瓶中金血从未短少。',{stats:{faith:2}}),
  saint('codex','红衣主教律法书','每一页都留有一行判决的空白。',{favor:{ecclesiarchy:3}},'ecclesiarchy'),
  saint('candle','不灭圣烛','火苗只向说谎之人投下影子。',{corruptionShield:2},'inquisition'),
  saint('tongue','缄默圣徒的舌骨','无人领唱时，整座巢都唱得最齐。',{stats:{faith:1,stability:1}}),
  saint('censer','朝圣者灰烬香炉','每一炉都是一场未抵泰拉的朝圣。',{corruption:-2}),
  saint('shroud','告解者的殓布','千名告密者在布上留下同一个掌印。',{favor:{inquisition:2},stats:{faith:1}}),

  legion('banner','远征军团战旗残片','连队番号已被刮去，点名时仍有人应答。',{stats:{military:2}}),
  legion('splinter','帝皇之剑碎片','守卫们拒绝让它渡过宫墙的阴影。',{favor:{custodes:3}},'custodes'),
  legion('oath','泰坦誓言石板','誓词被凿去，守誓人依然赴约。',{favor:{grey_knights:3}},'grey_knights'),
  legion('standard','失落战团的铁十字','虚空中总有一艘船认得这枚纹章。',{favor:{astartes:3}},'astartes'),
  legion('seal','远征总监的调兵玺','令状比援军早到一千年。',{aidBonus:10},'munitorum'),
  legion('drum','凯旋灵车的铜鼓','败军也须按凯旋的步调回乡。',{stats:{military:1},favor:{munitorum:2}}),

  black('stone','灵族先知灵魂石','石中囚徒只肯指出歧路，不肯报出代价。',{revealDirection:true,corruption:2}),
  black('obelisk','黑石方尖碑碎片','它让王座安静，也让守卫听不见圣谕。',{decayShield:2,favor:{custodes:-4}}),
  black('dial','亚空间低语星盘','指针每转一周，便有一处叛乱从未发生。',{stats:{stability:5},corruption:4}),
  black('mirror','无面者的侍镜','它先于主人作答，随后擦掉主人的脸。',{revealDirection:true,favor:{inquisition:-3}},'assassinorum'),
  black('coffer','无底什一税匣','每次开匣，某颗行星的粮仓便空了。',{stats:{logistics:5},corruption:3}),
  black('choir','死星合唱器','它以阵亡者的嗓音向新兵致意。',{stats:{military:4},favor:{custodes:-3}}),

  {...relic('archive','sigil','马卡多之印','印蜡下藏着被抹去的第一个帝国法令。',{backlog:-5,corruptionShield:1}),milestone:5},
  {...relic('archive','auric','帝皇禁卫金徽','金甲上的刻痕，记着无名者替王座守过的长夜。',{favor:{custodes:2},decayShield:1}),milestone:10},
  {...relic('archive','atlas','远古泰拉星图','图上的海洋早已干涸，星辰却仍循着潮汐移动。',{revealDirection:true,aidBonus:8}),milestone:15}
];
export const STARTERS=['stc','blood','banner','stone'];
export const RELICS=new Map(IMPERIAL_RELICS.map(r=>[r.id,r]));
