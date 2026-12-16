import { PURGE } from '../factions.js';

const file=(god,id,source,title,text,...choices)=>({
  eventId:'warp_evt_'+id,god,source,title,text,choices
});
const resist=(label,effects,extra={})=>({label,effects,loyaltyDelta:3,...extra});
const bargain=(god,label,effects,corruptionDelta,loyaltyDelta,extra={})=>({
  label,effects,corruptionDelta,loyaltyDelta,gazeDelta:{[god]:Math.ceil(corruptionDelta*.8)},...extra
});
const whisper=(god,label,effects,minCorruption=25)=>({
  label,effects,minCorruption,corruptionDelta:22,gazeDelta:{[god]:26},loyaltyDelta:-6,
  personalFlags:['personal_warp_'+god]
});
const omen=(id,delayTurns)=>({
  triggerAfter:{eventId:'warp_evt_'+id,delayTurns},worldFlags:['world_warp_'+id]
});

const K='khorne', T='tzeentch', N='nurgle', S='slaanesh';

export const BASE_EVENTS = [
  file(K,'arena','巢都裁判所','第八座角斗场',
    '下巢角斗场连续七夜座无虚席。第八夜，观众席被搬进了围栏。总督称，只须你在公文上画一个圈，明日整座巢都便能安静下来。',
    resist('封闭赛场，征用看守',{military:6,stability:-7}),
    bargain(K,'准许举办最后一场血祭',{stability:12,faith:-4},14,-8,omen('drums',2)),
    whisper(K,'把欢呼声铸成军团',{military:15,stability:10})),
  file(K,'frenzy','星界军政委处','拒不接受胜利',
    '敌军已经投降，阵地上的士兵却仍在冲锋。他们扯掉团旗，齐声呼喊一个只有八个音节的名字。政委请求你亲口宣布战争还没结束。',
    resist('撤回全团，隔离甄别',{faith:9,military:-10}),
    bargain(K,'延长战役，默许血狂',{military:13,stability:-5},12,-7),
    whisper(K,'命令阵亡者再冲锋一次',{military:15,faith:8})),
  file(K,'brass','军务部奖章局','会发热的黄铜勋章',
    '授勋典礼上，黄铜勋章在老兵胸前烙出八道裂纹。军医说每道裂纹都在搏动。征兵官说每一道都该算一名新兵。',
    resist('收回勋章，补发抚恤',{stability:8,logistics:-8}),
    bargain(K,'按心跳次数扩编',{military:10,faith:-4},10,-5),
    whisper(K,'向黄铜王座索取第九团',{military:14,logistics:9},35)),
  file(K,'edict','星区远征庭','一纸灭绝令',
    '某矿业世界拒绝上缴最后一批童工。远征庭递来一份灭绝令，早在叛乱发生前三个月便填妥了日期。刽子手们已在走廊排队领赏。',
    resist('撤销敕令，改派监察官',{stability:9,military:-8}),
    bargain(K,'批准灭绝令',{faith:8,stability:-9},6,-6,{exterminatus:true,gazeDelta:{khorne:5},favor:{munitorum:6}})),
  file(K,'count','前线伤亡统计署','第八列空格',
    '伤亡表多出一列，标题为「可献者」。前七列的数字越小，第八列就越长。书记官握着笔，问你是否需要一场大捷。',
    resist('焚表，按姓名核对遗属',{stability:7,logistics:-7}),
    bargain(K,'把可献者计入战果',{military:11,faith:-6},9,-5)),
  file(K,'silence','铸造世界纠察队','静音班次',
    '工人拒绝再为黄铜熔炉献血。厂主呈上两份复工方案，其中一份只有一行字。工人的孩子们已经学会背诵那一行。',
    resist('停炉，替换祭司',{faith:8,logistics:-10}),
    bargain(K,'批准血腥镇压',{logistics:11,stability:-8},6,-7,{gazeDelta:{khorne:5}})),

  file(T,'prophets','星语庭第九合唱团','疯癫者的明日颂',
    '星语者们预言了明日的风暴。为纠正一个音符，他们挖去了自己的记忆。现在九张嘴轮流唱出你尚未签署的死刑判决。',
    resist('解散合唱团，销毁唱片',{faith:8,stability:-6}),
    bargain(T,'依照预言提前判决',{stability:12,faith:-4},14,-8,omen('verdict',3)),
    whisper(T,'令昨日的我承担判决',{stability:14,faith:9})),
  file(T,'box','机械教时序院','黑箱里第二个昨天',
    '失踪舰队的黑箱仍在记录航行。技术贤者从中取出一张写着「切勿开箱」的纸条，墨迹未干，签名与你的一模一样。',
    resist('交由正统派封存',{faith:8,logistics:-7},{sect:'orthodox'}),
    bargain(T,'准予逆向试验',{logistics:12,faith:-5},12,-8,{sect:'cawl'}),
    whisper(T,'从未发生的战争中调兵',{military:14,logistics:10})),
  file(T,'quill','内政部密室','羽笔的第九位主人',
    '一枝蓝羽笔写下了九位议员谋反的证据。第九人的名字尚未出现，羽尖却已转向你的座位。',
    resist('折笔，撤销指控',{stability:7,faith:-5}),
    bargain(T,'替羽笔挑选一位政敌',{stability:10,military:-4},10,-9),
    whisper(T,'把证词改写成誓言',{stability:12,faith:12},35)),
  file(T,'map','导航者领航院','星图上的折痕',
    '领航员把星图对折，朝圣船竟提前四年靠港。乘客们都比出发时年轻，却一致坚称在途中养大了彼此。',
    resist('隔离旅客，重测航路',{faith:8,logistics:-9}),
    bargain(T,'授予折图术通航许可',{logistics:12,stability:-6},11,-6)),
  file(T,'library','禁书保管局','会借阅读者的书',
    '禁书库少了一名审判官。他的借阅卡上写着，某本无名典籍借走了他，逾期归还须付一颗记忆。',
    resist('焚毁索引，请恶魔庭查验',{faith:9,logistics:-7},{sect:'malleus'}),
    bargain(T,'把自己的梦借给藏书',{faith:10,stability:-4},13,-5)),
  file(T,'mirror','领主议会秘书厅','镜中多数票',
    '会议厅的镜子以九票对八票否决了现实中的议案。镜中议员愿意提供永久多数，交换条件是每年一次由他们主持正会。',
    resist('拆除银镜，重新表决',{stability:7,logistics:-7}),
    bargain(T,'缔结镜中同盟',{stability:11,faith:-5},9,-8)),

  file(N,'fever','下巢卫生署','第七日无新增病例',
    '底巢瘟疫已连续七日没有新增病例。统计员把病人全都划进了「园艺作物」一栏。隔离门后，有人在温柔地呼唤你的乳名。',
    resist('重开病册，派遣修女',{faith:8,logistics:-10}),
    bargain(N,'掩盖疫报，维持生产',{logistics:12,faith:-5},14,-8,omen('orchard',2)),
    whisper(N,'赐予全巢不死的安宁',{stability:15,logistics:9})),
  file(N,'cargo','什一税船队','抵港的腐烂圣粮',
    '运输舰的舱壁已与贡粮长在一起。水手们用勺子从墙上刮取晚餐，船长请准在泰拉港区播种剩下的半艘船。',
    resist('封港，销毁贡粮',{faith:9,logistics:-10}),
    bargain(N,'签发检疫合格证',{logistics:12,stability:-5},12,-8),
    whisper(N,'令空仓自行生长',{logistics:15,stability:8})),
  file(N,'hospice','战地医护团','永不出院的士兵',
    '第七病区已有百年无人阵亡。病床下生了根的士兵齐声唱起摇篮曲，恳请把战线向医院挪近几公里。',
    resist('迁走医护团，封锁病区',{stability:8,military:-8}),
    bargain(N,'让病区接管防线',{military:12,faith:-6},11,-7),
    whisper(N,'准许伤口结出新兵',{military:15,stability:8},35)),
  file(N,'flies','粮务监察处','长翅膀的配给券',
    '每张配给券都能孵出七只绿蝇。百姓捧着空碗排队，唯有负责核销的老书记官日渐丰腴。',
    resist('重印票券，收治书记官',{stability:8,logistics:-8}),
    bargain(N,'准绿蝇代为核销',{logistics:10,faith:-4},9,-5,{backlog:-7})),
  file(N,'garden','皇宫园艺署','御花园的慈父',
    '宫墙缝隙生出一片菌毯，每逢午夜便向禁军道晚安。园丁说，这是他两百年来第一次得到上级的关怀。',
    resist('交由禁军封闭花园',{faith:8,logistics:-7},{favor:{custodes:8}}),
    bargain(N,'留作园丁的退休居所',{stability:9,faith:-5},10,-8,{favor:{custodes:-9}})),
  file(N,'ink','档案院霉变科','档案的自我消化',
    '档案院呈报一项奇迹。积压的请愿书开始互相消化，纸堆下传来的满足叹息与请愿者本人完全一致。',
    resist('迁移卷宗，逐页消毒',{faith:8,logistics:-7},{backlog:5}),
    bargain(N,'批准自然销案',{logistics:9,stability:-4},10,-6,{backlog:-12})),

  file(S,'salon','泰拉上巢监察局','第六重帷幕后',
    '贵族沙龙拍卖被封存的感觉。今晚最后一件拍品是神皇登上王座前的最后一口呼吸。座次表上，你的名字排在第一位。',
    resist('查封沙龙，移交异端庭',{faith:9,stability:-7},{sect:'hereticus'}),
    bargain(S,'赴宴，收取入场贡金',{logistics:12,faith:-5},14,-8,omen('encore',3)),
    whisper(S,'竞得全泰拉的欢愉',{stability:15,logistics:9})),
  file(S,'penitents','国教苦修会','痛苦的第六种美德',
    '苦修者们排了十公里长的队，只为再听一次钟声落在伤口上的回响。告解师承认，队尾已经绕回了队首。',
    resist('勒令修会静默',{stability:9,faith:-7}),
    bargain(S,'将苦修列为每日圣课',{faith:12,stability:-6},12,-6),
    whisper(S,'让每声叹息化为赞歌',{faith:15,stability:9})),
  file(S,'velvet','宫廷税务署','紫绒奢侈税',
    '新税法按织物带来的愉悦征税。税吏请你亲手鉴定每一卷紫绒。他们已替你准备了一间没有时钟的房间。',
    resist('按重量重新核税',{stability:7,logistics:-5}),
    bargain(S,'搜刮奢侈税，私留一成',{logistics:12,stability:-6},9,-12),
    whisper(S,'以渴望本身支付什一税',{logistics:15,faith:8},35)),
  file(S,'music','圣堂管风琴厅','超出圣典的和声',
    '管风琴无人演奏却彻夜鸣响。听众把明日的口粮塞进琴管，请它再多奏一个音符。',
    resist('拆除琴管，归还口粮',{stability:8,faith:-6}),
    bargain(S,'设立永不闭幕的弥撒',{faith:12,logistics:-5},11,-6)),
  file(S,'perfume','王座香料署','闻得到的赦免',
    '一滴香水能使罪人闻到自己获赦那一刻的空气。试用者在药效消退后争先犯罪，只求再获一次宽恕。',
    resist('销毁配方，恢复告解',{faith:9,stability:-6}),
    bargain(S,'按瓶出售赦免',{logistics:10,faith:-5},10,-8)),
  file(S,'portrait','宫廷肖像院','完美的第六幅肖像',
    '画师交来五幅未完成的肖像。第六幅画上的你却已经开始办公，批复比你更快，微笑也比你更动人。',
    resist('封存肖像，亲阅公文',{faith:7,logistics:-6},{backlog:4}),
    bargain(S,'令画像代行晚间政务',{stability:10,faith:-6},11,-7,{backlog:-10}))
];

function aftermath(god,id,title,text) {
  return file(god,id,'泰拉紧急密报',title,text,
    resist('封闭辖区，调拨救济',{logistics:-11,stability:5}),
    bargain(god,'掩埋证词，维持现状',{faith:-8,logistics:6},9,-8),
    {...PURGE,crisisGod:god,corruptionDelta:-18,loyaltyDelta:5},
    {label:'请恶魔庭清剿涉案者',crisisGod:god,needsMalleus:true,
      effects:{stability:-10,faith:9},favor:{inquisition:-10},corruptionDelta:-15,loyaltyDelta:7});
}
export const CHAIN_EVENTS = [
  aftermath(K,'drums','八百万面战鼓','角斗场散场了。每个观众带回一面蒙皮战鼓。全巢第一次合奏时，轨道上的巡洋舰也开始流血。'),
  aftermath(T,'verdict','死刑判决的署名','合唱团的最后一句预言终于唱完。被你提前处决的人同时出现在议事厅，每人手里都捧着你的死刑判决。'),
  aftermath(N,'orchard','底巢丰收节','被你登记为作物的患者迎来了丰收。七层巢都垂满人形果实，卫生署请求把今年的死亡数字改报为亩产。'),
  aftermath(S,'encore','第六次返场','沙龙的拍卖师敲下最后一槌。上巢贵族同时失去呼吸，而你收藏的水晶瓶里传出整座城市的掌声。')
];
