import { ENDINGS } from './endings.js';
import { RELICS } from './relics.js';
import { packs } from './pack-registry.js';
import { DROP, PURGE } from './factions.js';

// 位置参数只在此处使用。引擎读取带字段名的普通 JSON 对象。
const file = (eventId, source, title, text, choices, extra = {}) =>
  ({ eventId, source, title, text, choices, ...extra });
const order = (label, effects, extra = {}) => ({ label, effects, ...extra });
const defer = (eventId, delayTurns, flag, personalFlags = []) => ({
  triggerAfter: { eventId, delayTurns }, worldFlags: [flag], personalFlags
});

const originalBase = [
  file('harvest', '内政部 · 什一税司', '饥馑星域的什一税',
    '农业世界赫利俄斯已连续三季歉收。总督跪求宽免圣税，然而卡迪亚遗军的粮秣仅够维持十七日。税吏呈上两本账簿，一本以吨计，另一本以人计。', [
      order('照额征粮，军需优先', {logistics:14, stability:-10}, defer('brood', 3, 'grain_taken')),
      order('准予缓征，开仓赈济', {stability:10, logistics:-9},{favor:{administratum:-6,ecclesiarchy:5}}),
      order('令国教以圣餐代赈', {faith:6, stability:-5, logistics:-4})
    ]),
  file('shard', '火星机械教', '失落的 STC 碎片',
    '下巢矿工掘出一枚仍在运转的标准建造模板碎片。两支贤者会众已为其归属互判对方犯下技术异端。铸造总监请准秘密试机，唯欧姆尼赛亚可旁观。', [
      order('准许密试，封存记录', {military:13, faith:-8}, {...defer('tomb', 2, 'trial', ['mars_favor']),loyaltyDelta:-7,corruptionDelta:8,gazeDelta:{tzeentch:5}}),
      order('移交审判庭圣物库', {faith:9, logistics:-10},{favor:{inquisition:8,mechanicus:-7}})
    ]),
  file('shadow', '帝国海军 · 远望哨', '虫巢舰队的阴影',
    '星炬在东部边缘逐点熄灭。最后一名星语者在咬断舌头前，传回了数以万计的进食声。哨站判定泰伦虫巢舰队的前哨生物已抵达外轨。', [
      order('抽调护航舰队守住航道', {stability:11, military:-12},{favor:{astartes:9,munitorum:6}}),
      order('放弃外环，收拢舰阵', {military:8, stability:-9, faith:-3}),
      DROP
    ]),
  file('choir', '星语庭', '第十三声晚祷',
    '巢都下层的工人每日听见十三声钟响。当地圣堂只有十二口钟。告解师循声找到一座混沌邪教礼拜堂，唱诗班却能逐字背诵明日的敕令。', [
      order('收编唱诗班为御用先知', {stability:12, faith:-10}, {...defer('echo', 2, 'choir_kept'),loyaltyDelta:-6,corruptionDelta:10,gazeDelta:{tzeentch:5}}),
      order('封闭下巢，逐户听取告解', {faith:10, military:-10}),
      PURGE
    ]),
  file('house', '导航者领航院', '三眼家族的血债',
    '两大导航者家族在婚礼上互宣绝嗣。如今三百艘满载朝圣者的运输舰停泊虚空，等待一位肯睁开第三只眼的贵胄。', [
      order('垄断航权，赐予胜者', {logistics:13, stability:-9}, {...defer('ransom', 3, 'charter', ['navigator_patron']),gazeDelta:{tzeentch:4}}),
      order('以王座金库清偿血债', {stability:9, logistics:-11})
    ]),
  file('lock', '异端审判庭', '缄默星系封锁令',
    '维斯帕星系的居民在同一个清晨梦见了泰拉皇宫的内部。异端审判庭要求无限期封锁星系，并将此申请从您的记忆中抹去。', [
      order('批准封锁，注销航线', {faith:12, logistics:-12}),
      order('维持通商，派驻监誓官', {logistics:8, faith:-10})
    ]),
  file('muster', '军务部', '空荡的征兵广场',
    '星界军第九次补员令下达时，广场上只剩退伍者的遗孀与书记员。军务部坚称，盖过印的兵源数字不容现实驳回。', [
      order('将文书官列入现役', {military:12, logistics:-11}),
      order('准许残团归乡整编', {stability:10, military:-12})
    ]),
  file('waaagh', '极限星域总督府', '绿潮越过防线',
    '兽人 Waaagh! 的咆哮盖过了全频段的求援圣歌。三颗工业卫星已被涂成红色，最后一座船坞仍在催问本季产量定额。', [
      order('停产疏散船坞劳工', {stability:9, logistics:-11}),
      order('征用民船增援防线', {military:10, stability:-8, logistics:-5}),
      DROP
    ]),
  file('strike', '铸造世界 · 格里亚', '无声的万座熔炉',
    '因润滑圣油遭克扣，铸造世界的劳工集体停工。技术神甫拒绝承认罢工一词，呈报的故障类别为「肉体部件疲劳」。', [
      order('恢复圣油与口粮配给', {stability:11, logistics:-12}),
      order('准许全面机仆化', {logistics:11, stability:-13},{gazeDelta:{khorne:4}})
    ]),
  file('beacon', '星炬庭', '熄灭的烛席',
    '星炬的光芒又黯淡了一分。空缺的烛席等待灵能者入座，黑船的货舱里却只有一纸加盖四十道印章的延期证明。', [
      order('优先供给黑船航路', {faith:11, military:-10}),
      order('隐匿读数，照常通航', {logistics:8, faith:-11})
    ]),
  file('storm', '虚空港务局', '风暴中的归航者',
    '被亚空间风暴吞噬了四百年的运粮船今日归港。谷粒尚温，船员的姓名却全都刻在港口的殉道碑上。', [
      order('卸粮，追认死者服役', {logistics:12, faith:-12},{worldFlags:['world_warp_storm']}),
      order('隔离船员，举行安魂弥撒', {faith:8, stability:-10},{favor:{grey_knights:8,ecclesiarchy:6}}),
      PURGE
    ]),
  file('saint', '国教圣座', '流泪的黄铜圣像',
    '圣像眼窝渗出黑油。数百万朝圣者堵塞军用铁路，只求将额头贴上冰冷的轨枕。机械教的检修申请已被列为亵渎证物。', [
      order('册封神迹，开放朝圣', {faith:12, logistics:-11},{favor:{ecclesiarchy:9,mechanicus:-6},gazeDelta:{slaanesh:4}}),
      order('驱散人群，恢复军列', {military:9, faith:-10})
    ]),
  file('fuel', '燃料统筹署', '冰海下的黑金',
    '冰海钻井大教堂发现普罗米修姆富矿。开采势必融毁三座圣徒陵寝。枢机主教要求给死者保留否决权。', [
      order('批准开采，迁葬圣骨', {logistics:13, faith:-14}),
      order('划为圣地，驻军看守', {faith:9, military:-10})
    ]),
  file('plague', '医护修会', '灰肺症的账单',
    '灰肺症夺去了下层巢都半数工头。修女们献出最后的药箱，贵族尖塔的宴会厅仍在用净化空气吹奏管风琴。', [
      order('征用尖塔净化设备', {stability:12, faith:-5, logistics:-9}),
      order('隔断升降梯，保全上巢', {logistics:8, stability:-11},{corruptionDelta:5,gazeDelta:{nurgle:5}})
    ]),
  file('mutiny', '舰队政委处', '哗变者的口粮',
    '战列舰「恒忍」号的水手扣押了配给官。他们愿为神皇赴死，但请先发还被拖欠六年的尸淀粉。', [
      order('补足配给，赦免全舰', {military:11, logistics:-12}),
      order('宣读军法，解散舰员', {faith:9, military:-12})
    ]),
  file('ledger', '帝国档案院', '一颗不存在的行星',
    '书记员在誊抄时遗漏了一颗矿业世界。依照圣法，该星已不存在。然而她仍在按时缴纳精金，且不断请求救援。', [
      order('重开卷宗，承认臣民', {stability:9, logistics:-10}),
      order('接收无主贡物', {logistics:10, stability:-12},{favor:{administratum:6,custodes:-7},loyaltyDelta:-8,gazeDelta:{slaanesh:4}})
    ]),
  file('relic', '战斗修女会', '殉道者的归途',
    '失守要塞中尚存一截圣女指骨。修会请求抽调最后的预备队迎回圣物。要塞中另有四万伤兵，未列入请求。', [
      order('迎回圣骨，鸣钟七日', {faith:12, military:-13}),
      order('优先撤回伤兵', {military:10, faith:-12})
    ]),
  file('pirate', '行商浪人王朝', '私掠状上的空白',
    '一位行商浪人愿献出整支私掠舰队。作为回报，他只求您在一份尚未写上行星名称的割让状上用印。', [
      order('签署空白割让状', {military:12, stability:-14}),
      order('吊销特许，没收货物', {logistics:8, military:-10})
    ]),
  file('water', '巢都水务厅', '圣泉配给公报',
    '底层居民正在争抢冷凝管上的水珠。国教坚持，洗礼池中每一滴水都已献给神皇，不应再被凡人饮用。', [
      order('开放圣池，按户分水', {stability:12, faith:-11}),
      order('以军用储备维持配给', {stability:8, military:-9})
    ]),
  file('march', '朝圣军总司令部', '赤足的远征军',
    '百万信徒赤足抵达集结点，背负自备的棺木与三日口粮。统帅部只肯承认其中一项符合军需规格。', [
      order('发放军需，编入辅军', {military:12, logistics:-14}),
      order('令其沿途宣讲圣言', {faith:9, stability:-11})
    ]),
  file('audit', '法务部', '粮册上的第六指',
    '重征之后，赫利俄斯的纳税指印多了一枚。税吏请示，应按手掌还是按指头追缴欠额？', [
      order('拨款清查户籍', {faith:8, logistics:-9}),
      order('依指计征，不得减免', {logistics:9, stability:-11})
    ], {requiredWorldFlags:['grain_taken']}),
  file('audience', '火星 · 私密谒见', '贤者的私人馈赠',
    '一名贤者为答谢你当年的密试许可，献上一枚从未登记的记忆齿轮。他声称，旧主人的尖叫只在午夜才会响起。', [
      order('交予军务部译码', {military:9, faith:-10}),
      order('献给圣堂以证清白', {faith:8, logistics:-8})
    ], {requiredPersonalFlags:['mars_favor']}),
  file('dowry', '领航院 · 家族私函', '星图上的姻亲',
    '受你庇护的家族送来一纸婚约。新娘尚在静滞舱中沉睡，嫁妆却是七条航线未来百年的通行税。', [
      order('签下家名，收纳嫁妆', {logistics:10, stability:-11}),
      order('以终身侍奉王座为由辞婚', {faith:8, logistics:-9})
    ], {requiredPersonalFlags:['navigator_patron']}),
  file('debt', '泰拉铸币局', '王座币的末日',
    '国库贮备已低于法定警戒线。铸币官建议刮取圣堂穹顶的金箔，保证神皇的侧影仍会留在每一枚新币上。', [
      order('准予熔金，支付军饷', {logistics:16, faith:-12}),
      order('以荣誉勋章抵偿军饷', {logistics:9, military:-9})
    ], {conditions:{logistics:{max:30}}})
];

const originalChains = [
  file('brood', '赫利俄斯 · 失联前夕', '谷仓下的四臂圣父',
    '您征空的粮仓露出了地底孵化室。饥民追随基因窃取者揭竿而起，广播中仍反复播放着您亲署的征粮令。', [
      order('调兵护送税船撤离', {military:-13, logistics:6}, defer('refugees', 1, 'evacuated')),
      order('焚毁存粮，隔绝疫区', {logistics:-14, faith:8}, defer('refugees', 2, 'scorched')),
      DROP
    ]),
  file('refugees', '边境检疫署', '难民船上的摇篮',
    '赫利俄斯的逃难船挤满星港。摇篮里传出整齐划一的哭声。检疫官请求一道足以免除其身后罪责的命令。', [
      order('逐船筛查，安置幸存者', {logistics:-13, stability:10}),
      order('永久拒绝靠港', {faith:8, stability:-12})
    ]),
  file('tomb', '火星 · 禁密频段', '墓穴世界苏醒',
    '密试成功了。碎片在一息间唤醒了整颗墓穴世界。贤者们在绿光中消失，最后一条二进制祷文仍在索取追加预算。', [
      order('掩护贤者撤回数据', {military:-14, logistics:7}, defer('cipher', 2, 'data_saved')),
      order('隔离星球，追责火星', {faith:7, logistics:-13}, defer('cipher', 1, 'mars_accused')),
      DROP
    ]),
  file('cipher', '机械教 · 逻辑圣所', '会祈祷的异形算式',
    '墓穴传回的算式已潜入铸造圣典。每当神甫念诵欧姆尼赛亚尊名，流水线就多造出一个没有用途的零件。', [
      order('停机重录圣典', {faith:12, logistics:-14}),
      order('默许改写，维持产能', {military:10, faith:-14})
    ]),
  file('echo', '星语庭 · 逆时回声', '明日的死刑判词',
    '您留下的唱诗班唱出了高领主议会的死刑判词。抄本已在下巢流传，刽子手正排队申请加班津贴。', [
      order('宣布判词乃信仰试炼', {faith:7, stability:-12}, defer('bells', 2, 'prophecy')),
      order('撤换全部记录官', {stability:6, logistics:-12}, defer('bells', 1, 'purged')),
      PURGE
    ]),
  file('bells', '圣堂区', '万钟齐鸣之日',
    '判决之日到了。议会安然无恙，巢都的每一口钟却都长出了舌头，开始逐个念出告密者的姓名。', [
      order('封锁圣堂，撤走证人', {military:-12, stability:9}),
      order('宣布名单皆为殉道者', {faith:10, stability:-13}),
      PURGE
    ]),
  file('ransom', '导航者领航院', '独眼者的过路税',
    '蒙您恩准独占航权的家族关闭了航道。他们索要星区税收的一半，作为继续眺望深渊的报酬。', [
      order('照付赎金，保全军运', {logistics:-15, military:8}, defer('pilots', 2, 'paid')),
      order('撤销特许，征用领航员', {military:-12, stability:5}, {...defer('pilots', 1, 'revoked'), favor:{administratum:-9,munitorum:7}})
    ]),
  file('pilots', '海军航道署', '盲航者的遗产',
    '家族内战最后的幸存者献上亡母的航海图。图中有一条直达泰拉的捷径，沿途标记全是失踪舰只的名字。', [
      order('列为御用补给线', {logistics:13, military:-14}),
      order('销毁星图，举行追思礼', {faith:9, logistics:-11})
    ])
];

const collect = key=>packs.flatMap(pack=>pack[key] ?? []);
export const BASE_EVENTS = [...originalBase,...collect('BASE_EVENTS')];
export const CHAIN_EVENTS = [...originalChains,...collect('CHAIN_EVENTS')];
export const INTERVENTIONS = collect('INTERVENTIONS');
export const ROUTINE_EVENTS = collect('ROUTINE_EVENTS');
export const FOLLOW_UPS = Object.assign({},...collect('FOLLOW_UPS'));

const ids = new Set();
for (const e of [...BASE_EVENTS,...CHAIN_EVENTS,...INTERVENTIONS,...ROUTINE_EVENTS]) {
  if (ids.has(e.eventId)) throw Error('重复公文编号 '+e.eventId);
  ids.add(e.eventId);
  const outcomes=e.choices.flatMap(({randomOutcomes:pool})=>{
    if(pool===undefined) return [];
    if(!Array.isArray(pool) || pool.length<2 || pool.some(o=>
      !Number.isSafeInteger(o.weight) || o.weight<=0 || !o.effects || !o.report?.trim()))
      throw Error('无效概率分支 '+e.eventId);
    return pool;
  });
  for(const {grantRelicId,fatalEnding} of [e,...e.choices,...outcomes]) {
    if(fatalEnding!==undefined && (!e.isCataclysm || !Object.hasOwn(ENDINGS,fatalEnding)))
      throw Error('无效危机死因 '+fatalEnding+' · '+e.eventId);
    if(grantRelicId!==undefined && (!RELICS.has(grantRelicId) || RELICS.get(grantRelicId).milestone))
      throw Error('未知或档案馆专属圣物 '+grantRelicId+' · '+e.eventId);
  }
}

// 在合并处补齐老卷宗的来源。新包可在事件上直接声明 segmentum。
const sectors={
  solar:'shard choir beacon saint ledger audience debt cipher echo bells bureau_evt_seal bureau_evt_queue bureau_evt_lift bureau_evt_veto bureau_evt_vigil bureau_evt_blacklist warp_evt_garden warp_evt_salon warp_evt_mirror legend_evt_cellar',
  ultramar:'shadow muster waaagh relic march bureau_evt_boots bureau_evt_titheboat bureau_evt_ration warp_evt_frenzy warp_evt_edict warp_evt_hospice legend_evt_green',
  obscurus:'lock storm pirate tomb bureau_evt_ink bureau_evt_choirmaster bureau_evt_vaults bureau_evt_bell warp_evt_prophets warp_evt_box warp_evt_verdict warp_evt_library warp_evt_drums warp_evt_penitents legend_evt_raiders',
  tempestus:'harvest strike fuel plague water audit brood refugees bureau_evt_starch bureau_evt_servitors bureau_evt_candles bureau_evt_pensions bureau_evt_wax warp_evt_fever warp_evt_cargo warp_evt_orchard warp_evt_silence',
  ultima:'house mutiny dowry ransom pilots bureau_evt_sausage bureau_evt_clock bureau_evt_specimen warp_evt_map warp_evt_arena warp_evt_count warp_evt_ink legend_evt_water'
};
const byId=new Map(Object.entries(sectors).flatMap(([key,list])=>list.split(' ').map(id=>[id,key])));
const arcs={forge:'solar',escrow:'ultima',hunger:'ultramar',beacon:'obscurus',convoy:'ultima',vigil:'solar'};
for(const e of [...BASE_EVENTS,...CHAIN_EVENTS,...INTERVENTIONS]) {
  const region=byId.get(e.eventId) ?? arcs[e.eventId.match(/^legend_evt_(\w+)_\d+$/)?.[1]];
  if(region && !e.segmentum) e.segmentum=region;
}

// 质询不参加普通抽签，原卷挂载与概率分支都须指向已注册的面圣传票。
const hearings=new Set(INTERVENTIONS.filter(e=>e.isInterrogation).map(e=>e.eventId));
const sources=new Map([...BASE_EVENTS,...CHAIN_EVENTS,...INTERVENTIONS].map(e=>[e.eventId,e]));
function checkLink(source,link) {
  const {eventId,chance=1}=typeof link==='string'?{eventId:link}:link;
  if(!hearings.has(eventId) || !Number.isFinite(chance) || chance<0 || chance>1)
    throw Error('无效面圣质询 '+source+' → '+eventId);
}
for(const [source,choices] of Object.entries(FOLLOW_UPS)) {
  for(const [i,link] of Object.entries(choices)) {
    if(!sources.get(source)?.choices[i]) throw Error('无效质询来源 '+source+' '+i);
    checkLink(source,link);
  }
}
for(const [id,e] of sources) for(const c of e.choices) {
  for(const a of [c,...c.randomOutcomes??[]]) if(a.immediateFollowUp) checkLink(id,a.immediateFollowUp);
}
