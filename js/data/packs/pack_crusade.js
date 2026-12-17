// 《烈焰圣战与星海泥潭》。四部各六卷，追报与联动收束不参加常规抽签。
const file=(key,segmentum,source,title,text,...choices)=>({
  eventId:'crusade_evt_'+key,segmentum,source,title,text,choices
});
const order=(label,report,effects,extra={})=>({label,report,effects,...extra});
const lot=(weight,report,effects,extra={})=>({weight,report,effects,...extra});
const wager=(label,win,loss,extra={})=>({label,effects:{},randomOutcomes:[win,loss],...extra});
const later=(key,delayTurns,...flags)=>({
  triggerAfter:{eventId:'crusade_evt_'+key,delayTurns},worldFlags:['world_crusade_'+key,...flags]
});
const crisis=(...args)=>({...file(...args),isCataclysm:true});

export const BASE_EVENTS=[
  // 战斗修女与国教。第六卷为守灵追报。
  file('bones','solar','荆棘修道院','两座圣龛，一副遗骨',
    '战斗修女自失陷的修院夺回圣母遗骸。国教来迎，抬出的金棺里却已躺着一位圣母。两具遗骨在旧伤处严丝合缝。院长记得那道伤，她当年替圣母换过绷带。',
    order('命两院合棺守灵','两串钥匙各交一方。司铎用熔银封住了棺盖，临走时听见有人在试锁。',{faith:10,stability:-6},{...later('vigil',2),favor:{ecclesiarchy:6}}),
    wager('请年迈的院长辨认圣骸',
      lot(3,'院长从一具骨骸的袖口拆出一小片布。那是她缝坏的第一针。',{faith:12,stability:4}),
      lot(2,'她跪在两副遗骨中间，各喊了一声母亲。城中两口钟开始争鸣。',{faith:-10,stability:-6},{favor:{ecclesiarchy:-7}}))),

  file('cinders','tempestus','焦土教区 · 省长秘书','尚未签署的火刑状',
    '激进修女未经许可烧了总督府。院长在余烬里捡出一张未及签字的赈灾令，声称此物证明总督见死不救。楼下的幸存者说，钢笔是她亲手从总督手中打落的。',
    order('追认净化令，赐院长火炬','新的总督宣誓就职。他把墨水放在门口，免得来不及签字。',{faith:11,stability:-9},{personalFlags:['personal_crusade_firebrand'],favor:{ecclesiarchy:8,custodes:-8},loyaltyDelta:-6,gazeDelta:{khorne:5}}),
    order('押送院长受审，令修会赈灾','院长解下头盔，用它盛了最后一碗粥。修女们没有举枪。',{stability:10,logistics:-8},{favor:{inquisition:7,ecclesiarchy:-6}})),

  file('mitres','solar','圣座仲裁庭','伪圣人互证案',
    '两名大主教互指对方是伪圣人，各派大军护送证人来泰拉。两队人马都押着同一位老祭衣匠。老人向你解释，他每天上午给一边作证，下午再替另一边缝衣。',
    wager('准裁缝在晨祷时当众作证',
      lot(5,'裁缝当庭翻过两件祭袍。里子上都绣着他亡妻的姓名，信众推举她为主保圣人。',{faith:12,stability:6}),
      lot(3,'第一句证词还未说完，东西两座讲坛就同时开火了。',{stability:-12,faith:-6},{favor:{ecclesiarchy:-9}})),
    order('令两位主教各领半支远征军','礼拜日双方都来报捷。比对坐标后发现，彼此之间总算隔着一颗恒星。',{military:9,logistics:-9},{favor:{munitorum:6}})),

  file('mercy','ultramar','医护修会 · 血衣分院','圣餐要趁热',
    '修会把圣餐炉改成了野战灶。国教要求优先喂饱即将赴死的突击队，医护修女却坚持把第一碗肉汤送给逃兵。她说，逃兵正替大家背着那口锅。',
    order('依军法给突击队分食','突击队唱着赞歌出营。炊事班派了四个人，没人能把锅抬起来。',{military:10,stability:-7},{favor:{munitorum:6}}),
    order('让医护修女主持圣餐','回营的逃兵在门口排起长队。每个人都自带一把汤勺和一支枪。',{stability:9,logistics:-7},{favor:{ecclesiarchy:-4},loyaltyDelta:4})),

  file('bell','obscurus','战斗修女会 · 失声堂','不许钟声越过战壕',
    '守军听见对岸的叛教徒也在唱同一首圣歌。唱到第二段时，修女们愕然停口。那一段在原谱上已被挖去，只有战前在这所孤儿院长大的孩子才会唱。',
    wager('准许双方把歌唱完',
      lot(3,'黎明前，有人越过铁丝网送还一把小提琴。跟着他回来的还有整连步兵。',{military:11,faith:6}),
      lot(2,'歌声停了。阵地两侧同时响起院长的声音，命所有孩子回家。',{military:-10,faith:-8},{corruptionDelta:6,gazeDelta:{slaanesh:5}})),
    order('迁走圣钟，封存歌谱','修女们整夜默背经文。对岸那一段，每个人都已记熟。',{faith:9,stability:-7},{favor:{inquisition:7}})),

  // 帝国海军。第六卷为被扣船队的索赔。
  file('fuel','ultramar','联合军需会议','普罗米修姆的最后一桶',
    '星界军最后一列坦克停在栈桥尽头。海军的撤离舰也把油管伸到了这里。仓库看守夹在两位将军之间，反复申明同一桶燃料在账上确实有两桶。',
    order('先发陆军，命舰队等待','履带碾过栈桥。撤离舰的船员用空桶把最后一批伤兵推过了海峡。',{military:10,stability:-7},{favor:{munitorum:7}}),
    order('先发海军，拆下坦克作舰炮','飞船升空时，坦克手仍然站在原地，朝自己的炮塔敬礼。',{stability:10,military:-8},{favor:{munitorum:-6,administratum:5}}),
    wager('照两套账分别提货',
      lot(2,'另一套账竟通往战前的地底油库。看守的祖父至今还在值夜。',{logistics:14,faith:4}),
      lot(3,'一桶燃料分成两张收据。两军各自带回半张。',{logistics:-9,military:-8},{backlog:8}))),

  file('mutiny','ultima','暗面舰队 · 副官密报','舰长们熄灭了航灯',
    '大裂隙彼端，主力舰队的舰长集体哗变，拒绝再追随一束没人看得见的星炬。唯一未签名的舰长已被关进祈祷室。门外守着他亲生的女儿。',
    wager('遣战斗修女登舰接管',
      lot(3,'第一个开门的是女儿。她穿上初修服，在父亲的航海日志上写下新航向。',{military:14,faith:6},{favor:{ecclesiarchy:7}}),
      lot(2,'修女发现每艘船都有一间相同的祈祷室。门后的舰长们同时下令开火。',{military:-12,stability:-8},{corruptionDelta:6})),
    order('承认舰队自治，索回运输舰','归航的货船排成了一条笔直的线。没有一艘肯说那条线的另一端在哪里。',{logistics:10,military:-9},{favor:{administratum:-6}})),

  file('prize','ultima','海军捕获法庭','私舰即日充公',
    '提督扣押行商浪人船队，将礼拜堂改为炮舱。船主递上神皇亲授的特许状，要求提督指出上面哪一个字准许他把祖母的灵柩改装成炮闩。',
    order('准许征船，追授祖母军衔','炮口升起了王朝旗。船主在诉状的死者栏端正地填上了整支舰队。',{military:12,logistics:-9},{...later('salvage',3,'world_crusade_gunships'),favor:{munitorum:8,administratum:-8}}),
    order('归还船籍，以运力抵偿损失','祖母回到原位。舰队答应捎上军粮，另按祖母的军衔收取舱费。',{logistics:9,military:-7},{favor:{administratum:6}})),

  file('oxygen','obscurus','战列舰 · 下甲板','按军衔分配的空气',
    '护航舰的循环机魂已经奄奄一息。舰长拟按军衔分配空气。轮机长在报告下端补了一行，写明舰上唯一会修循环泵的人是刚刚被除名的囚徒。',
    order('给囚徒一副军官肩章','新任上尉修好了泵，先把风送到了牢房。舰长请求调往没有空气的岗位。',{military:8,stability:6},{favor:{munitorum:-8}}),
    order('封闭底舱，照册分配','舰桥获救。此后每逢点名，通气管里都会吹来整齐的一口气。',{military:11,faith:-9},{gazeDelta:{nurgle:6}})),

  file('convoy','tempestus','护航分署 · 寻船令','迟到的第一艘船',
    '末舰已经交粮，领航舰却迟迟未至。水手坚持他们始终跟着船头那盏灯。军港调出旧照，灯下分明是三百年前沉入恒星的帝国战旗。',
    wager('给灯下的旗手补发归港令',
      lot(4,'港口多了一艘披着白灰的船。卸货时，舱里的小麦还在发芽。',{logistics:14,faith:5}),
      lot(3,'整队货船又掉头跟了上去。水手的家属至今举着灯站在防波堤上。',{logistics:-12,faith:-7},{gazeDelta:{tzeentch:5}})),
    order('关闭航道，改由军舰运粮','舰炮卸上了岸，装卸工把炮弹腾出的空位塞满了面粉。',{logistics:10,military:-9},{favor:{mechanicus:-4}})),

  // 绞肉机防线。另两卷由征发罪囚和清查政委触发。
  file('trench','ultramar','永冬前线 · 工兵团','壕沟里的第九个春天',
    '九年来战线向前移动了半张行军床。工兵挖出一份盖有{{predecessorName}}印记的捷报，称此地早已收复。壕沟里的孩子请你准许他们去参观胜利。',
    wager('沿捷报标出的街道向前推进',
      lot(5,'脚下果真有一座城。守军在车站等了九年，始终替援军留着热饭。',{military:13,stability:7}),
      lot(4,'地图上的街名逐一对上了墓碑。新到的军官仍被要求签收这座城。',{military:-12,faith:-7},{gazeDelta:{khorne:6}})),
    order('注销捷报，准许全线换防','接防团带来了九年前寄出的慰问信。收信人的孩子们代为签收。',{stability:10,logistics:-9},{favor:{munitorum:-5}})),

  file('commissar','ultramar','政委总监 · 绝密','最后一个行刑队',
    '政委处决了所有拒绝冲锋的人，又处决了不肯继续处决的行刑队。前线发生哗变。幸存的士兵将军法典递过胸墙，书里夹着每一发子弹的领用单。',
    wager('派审判官整肃政委团',
      lot(3,'审判官合上军法典，命政委走在队首。战线在当天傍晚越过了山脊。',{military:12,stability:6}),
      lot(2,'政委们宣读了一份更早的处决令。审判官的侍从带回一只空枪套。',{military:-10,stability:-9},{favor:{inquisition:-9}}),
      later('rollcall',2)),
    order('赦免哗变者，撤换军官','士兵们领回自己的枪，枪托上还刻着上一个主人的遗言。',{stability:11,faith:-7},{favor:{munitorum:-9}})),

  file('penal','tempestus','赎罪军团 · 特赦呈请','罪囚的第一面军旗',
    '平叛军已无兵可征。监狱长请准释放整颗监狱卫星的罪犯，编成赎罪军团。囚徒们连夜缝好军旗，旗背是一张未经议会签署的空白赦免状。',
    wager('以赦令押注赎罪军的第一次冲锋',
      lot(3,'旧城在拂晓打开城门。囚徒把脚镣挂在旗杆上，叮当的声音传遍了省会。',{military:15,stability:5}),
      lot(2,'罪囚攻下军需处后便不肯再走。监狱长在新筑的营墙内找到了自己的牢房。',{military:-5,stability:-12},{gazeDelta:{khorne:7}}),
      later('plunder',3,'world_crusade_penal')),
    order('保留监禁，征调总督卫队','卫队离开官邸后，平叛军又接到一份来自官邸的平叛请求。',{military:9,stability:-8},{favor:{administratum:-6}})),

  file('bridge','ultramar','野战医院 · 桥头站','伤兵的过桥费',
    '军团规定过桥者必须携枪。抬担架要占用两只手，伤员便轮流用牙咬着步枪。桥头的政委请示，最后一名伤兵没有下颌，该怎样证明他愿为神皇效死。',
    order('派军官替伤员背枪','伤兵们一个不少地过了桥。军官们第一次知道每个人的枪有多沉。',{stability:10,military:-6},{loyaltyDelta:5}),
    order('将桥头划为最后防区','伤员获准原地服役至死。当天的阵地转移报告上没有一名掉队者。',{military:10,faith:-9},{gazeDelta:{khorne:6}}))
];

export const CHAIN_EVENTS=[
  file('vigil','solar','荆棘修道院 · 破晓','守灵者也成了遗物',
    '合棺的命令执行至今，守灵者寸步未离。今晨两院送回两串钥匙，每串都长在一只白骨手上。国教请求再次加封，修女们却听见棺内有人低声念着她们的乳名。',
    order('准修女开棺，送母亲回家','两个守灵人牵着手睡在空棺里。她们醒来时已不记得自己属于哪一院。',{stability:11,faith:-8},{favor:{ecclesiarchy:-6}}),
    order('封门，将修院改作共同圣地','两院从此只开一扇门。每晚熄灯后，门下都会滑出一把新钥匙。',{faith:12,logistics:-8},{corruptionDelta:5,gazeDelta:{tzeentch:5}})),

  file('salvage','ultima','行商法庭 · 阵亡抚恤案','请归还阵亡的祖母',
    '被征作炮舰的王朝旗舰已沉没。祖母既有军衔，便有权领受海军葬礼。依特许状细则，凡运送她最后一程的人都有继承权。幸存的水手正排队认祖。',
    order('准全舰继承，船契按人头分割','帝国一夜之间多出四千位行商浪人。最年轻的一位立即订购了一艘小艇。',{logistics:11,stability:-7},{backlog:14}),
    order('海军出资赎回全部继承权','葬礼上，每个水手都获准向祖母讲述自己打算怎样花掉这笔钱。',{military:10,logistics:-11},{favor:{munitorum:7}})),

  file('rollcall','ultramar','清军法庭 · 证人传票','阵亡者点名',
    '政委案的子弹领用单抄完了。每个被处决的人还在按季领饷。法庭当众点名时，胸墙那边接连有人应到。对岸的军服已缝上了叛军的徽记。',
    wager('请亲属到两军之间认领生者',
      lot(3,'第一位母亲领回自己的儿子，又把邻家的孩子也揪了回来。两边的枪声渐次停下。',{stability:13,military:6}),
      lot(2,'法庭把应到声记录为供认叛国。家属们翻过胸墙，再没回来。',{stability:-12,faith:-6})),
    order('保留死亡记录，追缴空饷','国库收到了一大袋阵亡牌。税吏逐一称过，按废铁计价。',{logistics:10,stability:-9},{loyaltyDelta:-5})),

  file('plunder','tempestus','解放区 · 第二份求援','赦免状的背面',
    '赎罪军团把借来的军旗插遍了解放区。他们挨户抢粮，沿用的恰好是前任总督的收税路线。市民请泰拉再解放他们一次，这回最好不要派人来。',
    order('收回军旗，安置愿意放下枪的人','旗背被剪成一张张地契。有人第一次试着从土里取得口粮。',{logistics:-12,stability:12},{favor:{administratum:-4}}),
    order('编入远征先遣队，限期出港','港口空了。下一座世界已接到公文，请它提前庆祝获救。',{military:11,faith:-8},{personalFlags:['personal_crusade_absolution'],loyaltyDelta:-6})),

  // 以下六卷只接受跨包规则派发，始终保留签署当时的来源。
  file('traitors','ultramar','圣战前线 · 叛旗通报','先任的旧部',
    '叛军今晨打出了{{predecessorName}}的私旗。前任的旧部带着整营炮手倒戈，把殉职录的末段印成传单。「{{predecessorCause}}」他们要求由宣读这段话的人出城谈判。',
    wager('带原始殉职录前去对质',
      lot(3,'旗手读完最后一页，解下旧旗，拿它包起了阵亡弟兄的名牌。',{stability:13,military:7},{loyaltyDelta:6}),
      lot(2,'双方的原件上都盖着真印。炮手转动了炮口，朝两边各打了一轮。',{military:-12,stability:-8})),
    order('赦免归队者，封存私旗','私旗交给修女看管。归队的炮手从此只肯听号音，不肯听人名。',{military:10,faith:-8},{favor:{inquisition:-7}})),

  crisis('misfire','ultramar','军务部 · 绝密补报','请凭此联领取炮弹',
    '弹药申请压在库房里发了霉。送到前线的是盖了「足额发放」的存根，真正的炮弹还在等存根寄回。敌军已攻进第二道防线，炮兵正把存根卷成弹筒塞进炮膛。',
    wager('征用舰队后备弹药，保住炮线',
      lot(3,'海军炮手扛着弹箱走上阵地。第一轮齐射过后，步兵从防空洞里爬了出来。',{military:19,logistics:-11}),
      lot(2,'箱中是同一批存根的副本。最后的炮台把炮口压平，等候敌人进门。',{military:-22,stability:-12},{backlog:18})),
    order('撤出炮兵，承认防线失守','新防线沿军需仓库筑起。军需官第一次亲眼看见自己拖欠的战争。',{stability:-19,military:10},{favor:{munitorum:-12}})),

  crisis('reliquary','obscurus','泰坦圣殿 · 封匣令','圣龛里面还有一座军营',
    '禁军查抄圣战军中的黑箱时，发现匣内也有一支圣战军。两支军队同时跪倒，争相把自己的姓名献给对方。灰骑士抵达了，却拒绝回答他们来自匣子的哪一边。',
    order('接受泰坦圣殿的见证者清洗','封条落下。修道院收回了所有军旗，找不到一位还能叫出团名的人。',{faith:16,stability:-21},{favor:{grey_knights:-14,custodes:8},corruptionDelta:-15}),
    wager('命两军分别背诵入伍时的誓词',
      lot(4,'匣中军队把你的名字念在了神皇之前。禁军立刻合上匣盖。',{faith:18,military:9},{loyaltyDelta:8}),
      lot(3,'两边齐声念出了同一句亵渎的话。只有一名新兵记得应该怎样开头。',{faith:-21,military:-12},{corruptionDelta:14,gazeDelta:{tzeentch:12}}))),

  file('seizure','solar','异端庭与修会 · 联署','空白供词上的手印',
    '审判官与战斗修女包围了圣战拨款署。库房里堆满盖过手印的空白供词，墙后是一条通往免税行宫的暗道。署长愿交代每一笔赃款，条件是最后一个签名永远不许填上。',
    order('查封全署，从最后一笔查起','最后一个签名属于一名文盲。顺着他的手印，修女找回了整支军团的冬粮。',{logistics:12,stability:-8},{favor:{inquisition:10,administratum:-10},backlog:12}),
    order('接受密供，保留拨款署','拨款照常发放。空白供词也照常发放，只是从此加盖了保密印。',{military:10,faith:-8},{loyaltyDelta:-8,favor:{administratum:9}})),

  file('manifest','obscurus','远航救济署 · 黑色名册','黑船与特许舰共用的灯',
    '星炬断联后失踪的黑船和行商船团传回同一份求救信号。商人说囚徒替他们领航，囚徒说商人已死。救援队只有一盏领航灯，只能回答其中一方。',
    wager('让静默修女用手势点名',
      lot(3,'囚徒认得手势，商人认得报价。两艘船贴着彼此的舷窗回到了港内。',{logistics:12,faith:6},{throneDelta:6}),
      lot(2,'所有舷窗里都伸出同一只手。领航灯跟着它走了。',{logistics:-11,faith:-8},{throneDelta:-8,corruptionDelta:6})),
    order('只准军舰拖回黑船','装卸声响了一整夜。失踪商船的货物从黑船的囚室里一件件搬了出来。',{military:-10,logistics:7},{throneDelta:9,favor:{custodes:6}})),

  crisis('knife','solar','刺客庭 · 退还委托','只差委托人的死讯',
    '圣战中被抹去的世界和部队寄来一份联名委托，预付的酬金恰抵泰拉一位高领主的身价。刺客庭退回了钱。随函附送一只仍在走动的怀表，刻着你的出生时间。',
    wager('公开委托书，传唤刺客庭大导师',
      lot(5,'大导师承认自己也收到了怀表。两只表同时停下时，卫士在屏风后找到了第三个人。',{stability:18,faith:9},{favor:{assassinorum:-15}}),
      lot(4,'大导师摘下你的怀表，问门外的替身是否已经准备就绪。',{stability:-20,faith:-10},{loyaltyDelta:-17,favor:{custodes:-15}})),
    order('交出私库，赎回整份名单','钱被原封送往前线。收据上写着「暂缓执行」，落款处还有明年的价目。',{logistics:-20,stability:12},{favor:{assassinorum:12}}))
];
