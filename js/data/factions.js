export const COUNCIL = {
  administratum:['内政与导航联盟','内政','scroll'],
  munitorum:['帝国军务部','军务','military'],
  mechanicus:['火星机械神教','火星','gear'],
  ecclesiarchy:['帝国国教','国教','faith'],
  inquisition:['异端审判庭','审判','cross']
};
export const ORGANS = {
  custodes:['帝国禁军','禁军','crown','皇宫戒备度','低于 15，下季强制质询'],
  astartes:['阿斯塔特修士','战团','stability','战团响应度','达到 65，可在战线危机请求空降'],
  grey_knights:['灰骑士','灰骑士','military','泰坦圣殿默契','达到 40，可代行驱魔，须清洗见证者'],
  assassinorum:['刺客庭','刺客庭','seal','暗影掌控度','政令可清除政敌，超过 80 招致反噬']
};
export const FACTIONS = {...COUNCIL,...ORGANS};
export const SECTS = {
  malleus:'Ordo Malleus 恶魔庭', xenos:'Ordo Xenos 异形庭',
  hereticus:'Ordo Hereticus 异端庭', orthodox:'机械教正统派', cawl:'机械教激进考尔派'
};
export const sectFlag = sect=>'world_bureau_'+sect;
export const influence = (empire,key)=>empire.council[key] ?? empire.organs[key];

export const DROP = {
  label:'请求阿斯塔特空降', effects:{military:12,stability:6},
  favor:{astartes:-12,munitorum:4}, requires:{astartes:65}
};
export const PURGE = {
  label:'召灰骑士，清洗见证者', effects:{faith:15,stability:-12},
  favor:{grey_knights:-10,inquisition:5}, requires:{grey_knights:40}
};
