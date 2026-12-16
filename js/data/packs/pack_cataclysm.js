// 《灭顶之灾与泰拉至暗时刻》。赌局只在批示时抽取，父项的追报无论胜负均送达。
const id=key=>'cataclysm_evt_'+key;
const crisis=(key,segmentum,source,title,text,...choices)=>({
  eventId:id(key),isCataclysm:true,segmentum,source,title,text,choices
});
const order=(label,report,effects,extra={})=>({label,report,effects,...extra});
const lot=(weight,report,effects,extra={})=>({weight,report,effects,...extra});
const wager=(label,win,loss,common={})=>({label,effects:{},randomOutcomes:[win,loss],...common});
const echo=(key,delayTurns)=>({
  triggerAfter:{eventId:id(key),delayTurns},worldFlags:['world_cataclysm_'+key]
});
const whisper=(god,label,report,effects)=>order(label,report,effects,{
  minCorruption:35,corruptionDelta:26,gazeDelta:{[god]:28},loyaltyDelta:-12,
  personalFlags:['personal_cataclysm_'+god]
});

export const BASE_EVENTS=[
  crisis('coolant','solar','御座机房 · 赤袍总监','圣座之下，沸海之上',
    '黄金王座的冷却回路成片爆裂。白汽从万圣殿的圣像眼中喷出，石阶上已能煮熟朝圣者的膝盖。最后一位通晓旧制的神甫把两份相反的祷文贴在胸前，请你选一份相信。',
    wager('准许唤醒地宫里的寒冬机魂',
      lot(3,'泰拉下了雪。王座的震颤缓了下来，冷凝水中有盐，有远古海鱼的卵。',{faith:15,logistics:-9},{throneDelta:20}),
      lot(2,'白霜爬上了御座。所有温度计都已冻裂，只有圣者的脉搏还在给时间计数。',{stability:-18},{throneDelta:-24,favor:{mechanicus:-15}}),
      echo('winter',2)),
    order('拆去月球船坞的恒温圣所','月面万舰停工。最后一车圣材抵达时，祭司们正用自己的袍袖擦拭金座。',{logistics:-21,military:-8},{throneDelta:12,favor:{mechanicus:8}}),
    order('封锁下殿，等候火星裁示','火星的答复准时抵达。请示上的每一个人都已煮死在红袍里。',{faith:-12,logistics:12},{throneDelta:-20,loyaltyDelta:-9})),

  crisis('pyre','solar','星炬山 · 盲眼座师','万人合唱的最后一息',
    '星炬灵能合唱团同时自燃。外环舰队报告星炬前所未有地明亮。座师跪在一万座空椅之间，问能否让死者唱完最后一个长音。',
    wager('让座师接过亡者的长音',
      lot(5,'一个人的声音托住了银河。最后一艘失航船归港时，他才准许自己换气。',{faith:20,military:8},{throneDelta:8}),
      lot(4,'空椅一齐转向泰拉。远方的舰队跟着一盏伪造的星炬驶进了风暴。',{military:-23,faith:-12},{throneDelta:-14,gazeDelta:{tzeentch:10}})),
    order('征空黑船，立刻补席','名册从头念到了尾。一名押运官抱着最后一副小小的镣铐坐了上去。',{stability:-19,logistics:-10},{throneDelta:15,favor:{custodes:8}}),
    whisper('tzeentch','让星炬借用明天的声音','众星重新有了方位。每位导航者都在海图尽头签下了你的名字。',{faith:17,military:16})),

  crisis('patriarch','solar','议事厅 · 内环哨卫','请家父入席',
    '底巢苏醒的基因窃取者族长已穿过皇宫下层。沿路守卫纷纷跪下，喊它父亲。掌礼官说门外只是递交请愿书的矿工。他戴了两双白手套，四只手都很镇定。',
    order('亲自开门，接受矿工的效忠','门还没开，议席下面便响起了亲切的问候。御前医师宣告你当场殉职。',{},
      {...echo('genealogy',2),fatalEnding:'patriarch'}),
    order('舍弃外厅，请禁军接管内廷','金甲卫士抬回族长的遗骸。只有一位卫士问起那些真正来请愿的矿工。',{stability:-18,faith:15},{requires:{custodes:45},favor:{custodes:-20}}),
    wager('撤往旧议院，以摄政席作饵',
      lot(3,'族长向空椅深鞠一躬。异形庭循着同一声心跳，找到了整座巢群。',{stability:19,faith:8},{favor:{inquisition:9}}),
      lot(2,'旧议院早已坐满你的亲眷。族长替你合上了眼，宣布休会。',{faith:-9},{fatalEnding:'patriarch'}),
      echo('genealogy',2))),

  crisis('scrapcode','solar','泰拉核心阵列 · 第零抄录房','请赦免此行以下的一切',
    '黑暗机械教的废码沿祷告链传入核心沉思者。每抄一张调运令，便有一座仓库供认自己从未存在。书记官仍在抄，他们停笔的许可也已感染。',
    wager('请火星贤者与阵列共梦',
      lot(4,'贤者醒来时只记得一个字。他写下「有」，数千座粮仓一齐开门。',{logistics:21,faith:-7},{backlog:-22,favor:{mechanicus:10}}),
      lot(3,'阵列给贤者编了页码。帝国全部运单被装订成一册永远翻不到头的赦罪经。',{logistics:-28,stability:-9},{backlog:48,favor:{mechanicus:-14},corruptionDelta:9})),
    order('断绝圣网，恢复羊皮调令','书记官蘸了第一笔墨。船队司令看完预计送达的年份，遣散了全体舰员。',{logistics:-18,military:-10,faith:12},{backlog:32,favor:{administratum:8}}),
    order('启封火星的初版金册','初版里没有宽恕一词。机魂重读第一卷，抹去了此后的全部注释。',{logistics:15,stability:-10},{requires:{mechanicus:70},favor:{mechanicus:-20},backlog:-18})),

  crisis('webway','solar','月球背面 · 银门守卫','网道里的谢幕礼',
    '月球的影子被人从中间拉开。黑暗灵族的劫掠舟贴着泰拉边境滑行，丑角剧团在门槛上演一出哑剧。扮演神皇的演员已向观众鞠躬，台下坐满了失踪的禁军。',
    wager('接受丑角邀请，派替身走上舞台',
      lot(4,'替身拒绝谢幕。丑角大笑着收起布景，连同整支劫掠舰队卷进了袖口。',{stability:18,military:8},{favor:{assassinorum:12}}),
      lot(3,'替身摘掉面具，露出你的脸。泰拉三座轨道港在掌声中空无一人。',{stability:-23,faith:-12},{favor:{custodes:-18},gazeDelta:{slaanesh:12}})),
    order('撤回月面守军，封闭银门','守卫最后传来的声音是敲门。门内的禁军依照你的敕令，没有答应。',{military:-21,faith:12},{favor:{custodes:7},loyaltyDelta:4})),

  crisis('blackfleet','obscurus','恐惧之眼 · 最后海军部','黑色远征越过碑群',
    '叛变军团的主力舰队驶过卡迪亚残骸。每块刻着守军姓名的碎石都在替敌舰播报番号。堡垒司令摘下耳机，听见自己的牙齿还在接着念。',
    wager('把远征舰队的指挥权交给残军',
      lot(11,'残军认出了敌军队列里一艘被俘的老船。旧舰应召回头，仿佛从未离队。',{military:22,faith:11},{favor:{munitorum:10}}),
      lot(9,'舰队最后一次齐声宣誓，效忠的是早已叛变的军团。防线上的星星逐一熄灭。',{military:-26,stability:-16},{favor:{astartes:-10},gazeDelta:{khorne:9}})),
    order('撤出要塞群，护送难民舰','从此帝国海图少了一道边境。幸存者把旧界碑挂在船头。',{stability:-18,logistics:-9,faith:14},{loyaltyDelta:6}),
    order('召集守望战团，重立古誓','战团付清了万年前的血债。归来的军士将一枚空肩甲放在你的席前。',{military:16,logistics:-13},{requires:{astartes:65},favor:{astartes:-21}})),

  crisis('brass','tempestus','铸造世界 · 钟炉大教堂','现实裂开，黄铜在流血',
    '铸造世界的铸模中裂开一道猩红帷幕。恐虐的血潮军团踏着报工钟声走出，工人每喊一次神皇在上，便有一头恶魔回喊血神在上。钟声就要传到下一座铸造城。',
    order('请灰骑士降临，交出全部见证者','泰坦圣殿归还了一颗洁净的星球。军务部问，为何星球上没有一个活人来签收。',{stability:-24,faith:18},{requires:{grey_knights:40},favor:{grey_knights:-18},corruptionDelta:-15}),
    wager('让铸工敲响最后一次收工钟',
      lot(9,'钟声落下，百万铸工同时松开双手。失去鼓点的军团被帷幕卷了回去。',{stability:20,logistics:-7},{favor:{mechanicus:8}}),
      lot(11,'恶魔接过钟绳。全星每一座熔炉都在浇铸同一张长角的脸。',{military:-24,logistics:-19},{gazeDelta:{khorne:15},corruptionDelta:8})),
    whisper('khorne','领血潮去叛军的世界享用盛宴','帷幕在彼岸重新张开。你听见恶魔喊出你的官衔，像在向将军致敬。',{military:22,logistics:15})),

  crisis('tendril','ultramar','极限星域 · 边陲战区','最后一颗绿色行星',
    '泰伦主力触须已经吃掉外围六个星系。最后一座巢都挤满撤离者，头顶的云层正在咀嚼。地下有一件黄金时代的禁物，铭文只剩「愿后人原谅」。',
    wager('解除封印，诉诸失落时代的禁术',
      lot(9,'一瞬的白昼过后，轨道上只剩盐粒。巢都的孩子们第一次看见星空。',{military:22,stability:13},{favor:{mechanicus:9}}),
      lot(11,'星球连同虫群一并消失。审判庭把那片空白拓在纸上，禁军要你亲自署名。',{stability:-25,military:-14},{favor:{inquisition:-22,custodes:-20},loyaltyDelta:-15})),
    order('抽调内环守军，争取撤离时间','最后一班船按时离港。列队送行的守军仍在码头上，直到海洋被吸干。',{military:-21,logistics:-10,faith:14},{favor:{astartes:10}}),
    order('请阿斯塔特兑现护民之誓','天使归来时，战团旗帜裹着最后一批熟睡的孩子。',{stability:18,military:-8},{requires:{astartes:65},favor:{astartes:-20}})),

  crisis('engine','tempestus','暴风星域 · 海军残讯','世界引擎不曾减速',
    '太空死灵的世界引擎碾过整支帝国海军舰队。船坞收到一块扭曲的船首，上面压着七艘主力舰的名字。引擎刚刚转向本星域最大的粮仓。',
    wager('倾尽星区舰队，赌引擎会停下',
      lot(2,'引擎静止了。它的地壳像蛋壳一样裂开，碎片随运粮船飘向内环。',{military:19,logistics:-10},{favor:{astartes:9}}),
      lot(3,'第二支舰队也只寄回了一块船首。引擎脱落的碎片已落入粮仓。',{military:-28,logistics:-13},{favor:{munitorum:-12}}),
      echo('shards',3)),
    order('放弃粮仓，保全最后的护航队','收获季结束。粮船载着农民，在一颗没有土地的卫星上等候分田。',{logistics:-23,stability:-9,military:12},{backlog:15}),
    order('准火星启用沉睡的方舟','方舟留在原地。引擎却偏转了航向，仿佛为一位更古老的君主让路。',{logistics:15,faith:-11},{requires:{mechanicus:65},favor:{mechanicus:-20},corruptionDelta:7})),

  crisis('defection','ultramar','军务部 · 东线统帅部','全军向后转',
    '粮饷被克扣了整整一代。星界军集团军群今晨集体倒戈，数千面团旗在泰拉的方向展开。叛军送来一把空勺，请签署过足额配给令的人到阵前尝尝。',
    wager('亲赴阅兵台，与士兵共食',
      lot(1,'你把空勺送进嘴里。沉默良久，老军士替你擦去嘴角的泪，下令全军转身。',{military:21,faith:9},{loyaltyDelta:18}),
      lot(1,'你刚念到「足额」二字便中弹倒下。叛军将空勺和印玺一起送回泰拉。',{military:-12},{fatalEnding:'frontline'}),
      echo('arrears',3)),
    order('开帝国储备，补发历年欠饷','叛军放下团旗。内环世界的配给队伍从此排到了城外。',{logistics:-24,stability:-8,military:16},{favor:{munitorum:9}}),
    order('让刺客庭带回侵吞军饷者的首级','三百只粮箱送抵军营。每只箱子都附着一位财政大臣亲笔写下的认罪书。',{military:15,faith:-10},{requires:{assassinorum:60},favor:{assassinorum:19,administratum:-17},loyaltyDelta:-9})),

  crisis('hunger','ultima','远东边疆 · 圣粮船团','饥饿有了航海图',
    '四十个世界的最后一顿晚餐同时长出了牙齿。检疫官在谷壳内壁找到一幅星图，每一粒麦子都指向下一座尚未染疫的粮仓。',
    wager('托医护修会辨认尚能食用的谷种',
      lot(7,'修女们用一整夜挑出没有星图的麦粒。黎明时，第一锅粥冒出了热气。',{logistics:18,faith:8}),
      lot(4,'修女们逐一报出自己的姓名。谷粒从锅底逐一应答。',{logistics:-22,stability:-14},{corruptionDelta:10,gazeDelta:{nurgle:14}})),
    order('全数封存，征收教区的冬粮','圣堂的地窖空了。主教宣布今年的斋戒从去年开始。',{faith:-19,stability:9},{favor:{ecclesiarchy:-13}}),
    whisper('nurgle','准许谷种在信徒体内过冬','没有人再挨饿。全星的婴儿都在梦里轻声背诵航道。',{logistics:22,stability:14})),

  crisis('procession','obscurus','星炬远望台','另一支朝圣队伍',
    '大裂隙中走出一支横跨星系的送葬队。棺上是帝皇的尊号，扶棺者是早已阵亡的帝国将士。前线所有教堂都在自己敲响丧钟。',
    wager('命总主教向棺中人宣读复活福音',
      lot(3,'棺盖翻开，里面只剩一件褪色的龙袍。扶棺者跪下，重新宣誓效忠。',{faith:21,military:7}),
      lot(2,'棺中人把整部福音倒背如流。总主教摘下冠冕，走进送葬的队伍。',{faith:-26,stability:-9},{gazeDelta:{tzeentch:12}})),
    order('交由恶魔庭封存全部目击证词','大教堂获准重新报时。数以亿计的信徒从今天开始没有昨天。',{stability:-20,faith:12},{favor:{inquisition:10},corruptionDelta:-9}),
    whisper('slaanesh','坐上送葬者为你预留的肩舆','哭声变成了欢呼。你从未听过如此温柔的万岁。',{faith:20,stability:14})),

  crisis('eclipse','ultima','边疆导航院','所有航线止于此处',
    '远东诸星同时失去星炬。导航者家族的幼子在黑暗中画出一条路，终点是他尚未出生的女儿。船长们的求救声已从祷告变成了遗嘱。',
    wager('把全境船团的领航权交给孩子',
      lot(5,'虚空深处，一个女孩点亮了灯。数千条老船带着崭新的船名返乡。',{logistics:20,military:9}),
      lot(5,'孩子长成白发老人，船团还停在同一个夜晚。远东失去了全部税船。',{logistics:-24,military:-12},{favor:{administratum:-13}})),
    order('召回军用领航员，逐港摆渡','每座港口都等到了一艘船。远征军从此只能守在出发地。',{military:-19,stability:11},{favor:{munitorum:-8}}),
    whisper('tzeentch','准许孩子带我们走从未发生的路','船团全部归来。每一本航海日志都把你的登基写在了第一页。',{military:18,logistics:18})),

  crisis('tithe','ultramar','铸币大教堂 · 赎罪庭','铸在钱币上的叛乱',
    '全星域的钱币都在开口说话。每一枚都用神皇的声音宣布免除什一税。总督们把耳朵贴在金库门上，等候下一道圣谕。',
    wager('召集忏悔师，听完金库里的下一句话',
      lot(3,'钱币供出了铸造它们的叛徒。总督们争相用真金赎回清白。',{logistics:19,faith:8},{favor:{inquisition:7}}),
      lot(2,'下一道圣谕要求泰拉倒缴万年赋税。十七位总督同时升起叛旗。',{stability:-24,logistics:-12},{gazeDelta:{tzeentch:10}})),
    order('废止旧币，以军粮代饷','钱币仍在讲话。市场里只剩一片嚼咽声。',{logistics:-18,military:11},{backlog:18})),

  crisis('titan','tempestus','泰坦军团 · 神机灵堂','山脉屈膝之时',
    '整支泰坦军团在同一瞬间屈膝。座舱里的机长都在哭泣，他们共同梦见了第一位机长战死的那一天。敌军正从钢铁巨膝之间通过。',
    wager('接通第一位机长的遗言蜡筒',
      lot(3,'遗言只有「站起来」。地震仪绘出了一个军团重新立正的瞬间。',{military:22,faith:7},{favor:{mechanicus:9}}),
      lot(2,'蜡筒里的声音请求他们一同殉葬。铸造城在巨大的俯身礼下消失了。',{military:-20,stability:-20},{favor:{mechanicus:-16}})),
    order('允诺神机守丧，放弃铸造城','撤退的工人从一座座钢铁拱门下穿过。最后一个人走过时，神机垂下了头。',{logistics:-20,stability:10},{favor:{mechanicus:11}})),

  crisis('stillness','solar','禁军 · 御前值房','心跳停在门槛外',
    '永恒之门外的时间停止了。禁军的一只脚还悬在半空，另一只脚已陷入几千年积下的尘埃。王座深处传来越来越慢的叩门声。',
    wager('请钟表修会交还被历法删除的日子',
      lot(2,'被删去的岁月同时落地。禁军迈完那一步，鬓边多了一抹银色。',{faith:15,stability:7},{throneDelta:18}),
      lot(1,'皇宫错过了整整一个冬天。御前值房里摆着一排端坐的枯骨。',{stability:-12},{throneDelta:-22,favor:{custodes:-16}})),
    order('撤下火星驻防，延续御前值守','金座恢复了脉动。火星送到的抗议信已有三百年历史。',{military:-18,logistics:-7},{throneDelta:10,favor:{mechanicus:-9}})),

  crisis('mask','solar','刺客庭 · 封缄急报','今夜有两位高领主',
    '另一位你刚刚主持完晚祷。刺客庭承认曾替历任领主准备替身，却拒绝说明今日坐在沉思者前的是哪一个。金甲卫队正在门外等待裁决。',
    wager('在万民面前同时宣读就任誓词',
      lot(3,'替身在应当念出神皇之名的地方念出了你的名字。禁军单膝下跪。',{faith:17,stability:10},{loyaltyDelta:16}),
      lot(2,'你们都在同一个字上迟疑。禁军宣布两份任命书一并作废。',{stability:-21,faith:-9},{loyaltyDelta:-22,favor:{custodes:-14}})),
    order('承认共同摄政，分割议会','两个声音交替发布敕令。第一道相同的命令，是各自索取全部预算。',{logistics:-20,stability:9},{backlog:24,favor:{assassinorum:14}}),
    order('请禁军出示御前誓约原件','金页上留着一个指印。替身看完，默默归还了你的童年记忆。',{stability:16,faith:-6},{requires:{custodes:65},favor:{custodes:-17},loyaltyDelta:8})),

  crisis('debt','ultima','行商王朝 · 紧急遗嘱','一纸契约卖掉了远东',
    '古老的行商特许状到期。债权人从网道深处递来签收单，要求接收抵押的整个边疆。三颗殖民星已被搬空，屋里的汤还热着。',
    wager('让遗嘱法庭向债权人宣读附录',
      lot(4,'对方漏读了继承条款。帝国收回疆域，还继承了失踪数千年的贸易船团。',{logistics:21,stability:8}),
      lot(3,'附录是另一张抵押单。签字官惊恐地发现，自己也在交割清单上。',{stability:-22,logistics:-16},{favor:{administratum:-12}})),
    order('以边疆全部特许船队赎回居民','舰船在一道细缝里逐艘消失。居民们抱着彼此，徒步向内环出发。',{military:-18,logistics:-9,faith:12},{loyaltyDelta:6})),

  crisis('silence','obscurus','战团守墓人','先祖拒绝承认我们',
    '修道院要塞里的无畏机甲一齐醒来，谴责现役战团为冒名者。基因种子库从内部封闭。正向恐惧之眼进发的战团舰队掉头回来了。',
    wager('让最年轻的新兵为战团作证',
      lot(7,'新兵背出了入团时的第一句训诫。沉默许久，先祖纠正了他的乡音。',{military:20,faith:8},{favor:{astartes:12}}),
      lot(5,'先祖听出了叛徒军团的古老方言。前线一夜之间失去了整支战团。',{military:-25,faith:-10},{favor:{astartes:-15}})),
    order('请审判庭接管要塞，扣留舰队','守墓人独自留在前线。最后一封电报请求将他的名字也刻进墓墙。',{military:-19,faith:14},{favor:{inquisition:12,astartes:-10}})),

  crisis('spores','ultramar','战地医护修会','全境同一颗心脏',
    '数十亿难民的脉搏逐渐同步。军医在一颗已被虫群吸干的卫星上传回同样的心音。避难所的门一起打开，所有人望向天顶。',
    wager('让星语者向那颗心脏呼唤故乡',
      lot(3,'人群中响起数十亿个不同的地名。军医第一次为心律不齐而欢呼。',{stability:22,faith:8}),
      lot(2,'卫星回答了。难民们齐声说出泰拉的坐标，随即陷入漫长的安睡。',{stability:-22,faith:-14},{favor:{inquisition:-12}})),
    order('封闭避难带，转移主力','守军离去时，门后仍传来整齐的敲击声。没有人愿意替它计数。',{stability:-18,military:13},{loyaltyDelta:-8})),

  crisis('salt','tempestus','农业世界联合主教座','大海上升，圣粮沉没',
    '亚空间风暴把一颗海洋世界倒扣在三片粮区上空。海面距麦穗只剩一掌。收割队跪在泥里，望着鲸群从头顶掠过。',
    wager('请导航者带着整片海洋返乡',
      lot(5,'潮汐沿着星炬退去。谷物丰收，田间留下了数不清的银鱼。',{logistics:22,faith:7}),
      lot(4,'海水落地时几乎没有声音。此后海军从麦田坐标收到过一次求救。',{logistics:-26,stability:-12})),
    order('撤离农工，征用远征军的储粮','舰队熄灯，农工登船。最后一个孩子的靴底藏着一小撮干土。',{military:-20,stability:11},{favor:{munitorum:-12}})),

  crisis('saints','obscurus','清算庭 · 圣骸库','诸圣一致通过',
    '大裂隙张开以来，圣骸库中的每一具遗骨都举起了右手。国教刚查到表决原文。历代圣徒一致要求帝国在日落前解散。',
    wager('请最古老的圣徒陈述理由',
      lot(3,'老人缓慢地写下「休会」。书记官带着一千年前的错译本投案自首。',{faith:21,stability:8},{backlog:-12}),
      lot(2,'圣徒开始逐一宣读帝国背弃的誓言。念到天明，才念完第一页。',{faith:-25,stability:-10},{loyaltyDelta:-10})),
    order('封闭圣骸库，暂停全境朝圣','遗骨在黑暗中继续表决。国教宣布从即日起，所有圣人都在休眠。',{faith:-18,logistics:12},{favor:{ecclesiarchy:-15}}))
];

export const CHAIN_EVENTS=[
  crisis('winter','solar','御座机房 · 失温追报','泰拉欠下的冬天',
    '寒冬机魂送来了账单。宫城之下，每一口古井都结了冰。冰层里冻着一座旧泰拉的城市，市民举着写有今日日期的求救牌。旧命令上只有议会的印，没有姓名。',
    order('解冻旧城，归还它的热量','井底传来第一声汽笛。王座上空的白汽也随之再度升起。',{faith:18,stability:9},{throneDelta:-18}),
    wager('让机魂从火星的熔炉收取欠款',
      lot(3,'冰层消融。旧城的人带来一份比机械教还古老的供热图。',{logistics:17,faith:6},{throneDelta:12,favor:{mechanicus:-9}}),
      lot(2,'火星拒付。欠款从御座的余温中悉数扣除，所有井口同时封死。',{faith:-14},{throneDelta:-22})),
    order('停供贵族尖塔，保住御座','最先献出壁炉的是最穷的宫奴。最后一户贵族递来了叛乱宣言。',{stability:-19,logistics:-8},{throneDelta:13})),

  crisis('genealogy','solar','异形庭 · 殉职档案复审','四臂家谱的最后一栏',
    '议席下的巢群已被挖开。族谱末页写满了候任高领主的姓名，字迹与继任敕书出自同一只手。异形庭要求暂扣整座宫殿的子嗣，包括尚未出生的人。',
    order('交出皇宫族谱，准予清查','宫中一半的灯熄灭了。天亮时，幸存的孩子们只肯互称编号。',{stability:-22,faith:16},{favor:{inquisition:12},loyaltyDelta:8}),
    wager('请禁军核验历代持印者的血样',
      lot(3,'血样全部吻合。伪造者藏在纸浆厂，千百年来只换过一次墨水。',{stability:19,faith:11},{favor:{custodes:10}}),
      lot(2,'核验结束，金甲卫士默默摘去了半数议员的名牌。宫外升起四臂旗。',{stability:-24,faith:-10},{favor:{custodes:-18}})),
    order('请刺客庭找回书写族谱的手','刺客带回一具书写机仆。它还在不停地写，纸上只剩你的名字。',{stability:15,faith:-8},{requires:{assassinorum:60},favor:{assassinorum:18},loyaltyDelta:-10})),

  crisis('shards','tempestus','粮区守军 · 引擎残片追报','每一粒麦子都有轨道',
    '世界引擎剥落的碎片已经随粮船遍布腹地。仓中的麦粒绕着绿色碎屑公转。第一座粮仓升上了天，舍不得放手的饥民还吊在门上。',
    order('废弃受染粮区，划作死寂星带','迁徙者一路回望。天上多出了一颗由面包和泥土组成的月亮。',{logistics:-23,faith:12},{favor:{inquisition:9}}),
    wager('准许贤者与新生的引擎交涉',
      lot(2,'贤者竟讨回了第一支舰队。舰员坚称，离港至今只过了一顿饭的工夫。',{military:22,logistics:10},{favor:{mechanicus:10}}),
      lot(3,'新生引擎征用了腹地的每一座船坞。它正在为自己造一副更大的躯壳。',{military:-23,logistics:-16},{corruptionDelta:9,gazeDelta:{tzeentch:10}})),
    order('征用异形庭的静滞圣所','麦粒停住了。圣所原先收容的东西，现已移交当地教区看管。',{logistics:16,stability:-9},{requires:{inquisition:65},favor:{inquisition:-18}})),

  crisis('arrears','ultramar','东线 · 赈饷追报','空勺敲响了宫门',
    '亲征那天的演说传遍了东线。各军团都派了一位母亲，带着阵前那把空勺来领欠饷。泰拉的军需大臣已经把自己的住址改成了一座阵亡纪念碑。',
    order('从皇宫私库支付全军欠饷','母亲们把空勺留在了国库。很多年后，那里仍只有这一件东西。',{logistics:-22,military:17},{loyaltyDelta:9,favor:{munitorum:12}}),
    wager('把历年的配给账本交给母亲们',
      lot(3,'她们从账本里认出了自家孩子的笔迹。失踪的粮船一艘接一艘回到军港。',{logistics:20,stability:10},{favor:{administratum:-12}}),
      lot(2,'最后一张领粮单盖着高领主的印。空勺敲击声沿着每一条军用频道传开。',{military:-24,stability:-12},{loyaltyDelta:-15})),
    order('宣布此前的誓言随演说结束','所有军团都听懂了这道命令。当天夜里，他们也结束了自己的誓言。',{military:-25,logistics:12},{loyaltyDelta:-12,gazeDelta:{khorne:8}}))
];
