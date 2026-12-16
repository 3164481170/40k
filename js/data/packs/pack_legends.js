import { DROP } from '../factions.js';

const choice=(label,effects,favor,extra={})=>({label,effects,favor,...extra});
const stage=(title,text,...choices)=>({title,text,choices});
const direct=(name,title,factionTag)=>({name,title,factionTag});
const secret=(minCorruption,god,flag)=>({
  minCorruption,corruptionDelta:15,loyaltyDelta:-8,gazeDelta:{[god]:15},
  personalFlags:['personal_legend_'+flag]
});

export const BASE_EVENTS=[];
export const CHAIN_EVENTS=[];

// 首次批复开启唯一卷宗。首项保留一项凭据，第二幕回信与终幕第三项读取同一凭据。
function arc(key,legendCharacter,delays,receipt,replies,stages) {
  const id=n=>'legend_evt_'+key+'_'+n;
  const opened='world_legend_'+key+'_opened';
  const proof='world_legend_'+receipt;
  stages.forEach(({title,text,choices},i)=>{
    const phase=i+1;
    const event={
      eventId:id(phase), legendCharacter, phase, source:legendCharacter.title, title, text,
      choices:choices.map((action,index)=>{
        if(phase===4) return {
          ...action, worldFlags:['world_legend_'+key+'_closed'],
          ...(index===2 ? {requiresWorldFlag:proof} : {})
        };
        return {
          ...action, triggerAfter:{eventId:id(phase+1),delayTurns:delays[i]},
          ...(phase===1 ? {worldFlags:index===0?[opened,proof]:[opened]} : {})
        };
      })
    };
    if(phase===1) event.excludedWorldFlags=[opened];
    if(phase===2) event.reply={flag:proof,yes:replies[0],no:replies[1]};
    (phase===1 ? BASE_EVENTS : CHAIN_EVENTS).push(event);
  });
}

arc('forge',direct('贝利撒留·考尔','火星大贤者 · 帝国摄政首席技师','mechanicus'),
  [2,1,2],'ledger',[
    '你们的双份账簿救了我的命。失踪的精金全都送到了同一座没有门的教堂。',
    '密账已经熔成了圣铃。现在我只能凭它的重量，推算被偷走的精金。'
  ],[
    stage('原铸计划的第零笔支出',
      '「高领主，我的左半脑负责拨款，右半脑负责追赃。昨夜它们同时指控对方叛教。」一批原铸新兵的维生舱耗尽了三颗卫星的预算。考尔从每张发票背面刮下了用于抑制亚空间活动的黑石粉末。',
      choice('启用双账，追加稽核费',{logistics:-12,military:9},{administratum:7,mechanicus:-5},{loyaltyDelta:4}),
      choice('特许激进派自行销账',{military:12,faith:-7},{mechanicus:9,inquisition:-7},{sect:'cawl',corruptionDelta:7,gazeDelta:{tzeentch:6}})),
    stage('没有门的黑石教堂',
      '正统派已将教堂逐出火星，激进派却在里面听见了婴儿的哭声。每当考尔念出一笔欠款，远在前线的一具维生舱便重新运转。',
      choice('交正统派拆检',{faith:10,military:-9},{mechanicus:6,astartes:-5},{sect:'orthodox'}),
      choice('用储备金维持运转',{logistics:-12,military:13},{astartes:8,mechanicus:5},{gazeDelta:{tzeentch:5}}),
      choice('向明日的国库借款',{logistics:15,military:9},{},secret(25,'tzeentch','debt'))),
    stage('第九声对账钟',
      '教堂终于打开。里面没有圣坛，只有一台以人名为算珠的机阵。考尔的两个半脑已达成共识，要求你在第九声钟响前指定谁来还债。',
      choice('撤空工坊，保护学徒',{stability:10,logistics:-11},{mechanicus:-9,administratum:6}),
      choice('授权激进派接管机阵',{military:12,faith:-9},{mechanicus:10,inquisition:-7},{sect:'cawl',loyaltyDelta:-8,corruptionDelta:10,gazeDelta:{tzeentch:11}})),
    stage('最后一名债务人',
      '机阵报出了泰拉的坐标。考尔把自己的姓名分作借贷两栏。「若你们还握有原账，请查第零行。那上面写着谁有权关停这台机器。」',
      choice('买断全部原铸契约',{logistics:-20,military:22},{astartes:15,mechanicus:8}),
      choice('熔毁教堂，断绝回声',{military:-18,faith:19},{inquisition:14,mechanicus:-16},{corruptionDelta:-10}),
      choice('凭双账撤销第零笔支出',{logistics:17,military:12},{administratum:14,mechanicus:-8},{legacyHint:'须保留双账'}))
  ]);

arc('escrow',direct('无尽者塔拉辛','索勒姆纳斯首席考古学家 · 太空死灵霸主','xenos'),
  [1,2,2],'writ',[
    '「贵方对死者的代理权已获承认。随函奉上生者拒绝继承的权利。」',
    '「既未委任代理人，本庭只得听取遗物本身的意愿。它选择了尖叫。」'
  ],[
    stage('致尚未死亡的继承人',
      '「谨向贵种的短暂寿命致以歉意。」塔拉辛从索勒姆纳斯寄来一封烫金讣告，随函附上了他藏品的图录。死者是一颗恒星。其遗产包括一份黄金时代 STC 碎片，抵押物却是一支迷失在亚空间里的星际战士连队。',
      choice('为失踪连队申请代理权',{logistics:-8,faith:6},{astartes:11,inquisition:6},{sect:'xenos'}),
      choice('以圣徒手骨抵付诉讼费',{logistics:9,faith:-10},{ecclesiarchy:-10,mechanicus:9},{loyaltyDelta:-6})),
    stage('证人仍在呼吸',
      '法庭按出生次序解冻了三名证人。第一人认得泰拉，第二人认得你的印玺，第三人说他的战团直到下个世纪才会成立。',
      choice('请求异形庭核验基因谱',{faith:9,logistics:-8},{inquisition:11,astartes:-6},{sect:'xenos'}),
      choice('准许战团领回证人',{military:10,stability:-6},{astartes:12,inquisition:-9})),
    stage('一件活着的圣遗物',
      '塔拉辛将一座静滞圣龛送入会议厅。「这是贵方以为已经殉道的那位圣徒。要他睁眼，只须请那一百名修士闭上眼睛。」',
      choice('拒绝交换，封存圣龛',{stability:8,faith:-7},{astartes:10,ecclesiarchy:-8}),
      choice('以全连的百年服役期换圣徒',{faith:14,military:-12},{astartes:-12,inquisition:-8},{loyaltyDelta:-10})),
    stage('恒星的遗嘱',
      '最后一条遗嘱只有一句话。「让我的光再照他们一次。」塔拉辛递来两份契约。星光抵达的那一刻，法庭将永久休庭。',
      choice('收下 STC，放弃连队追索权',{logistics:21,military:-16},{astartes:-20,mechanicus:18},{loyaltyDelta:-15}),
      choice('撤回圣物，赎还整支连队',{military:20,faith:-15},{astartes:18,inquisition:-10}),
      choice('凭授权书由连队自行裁决',{military:14,stability:14},{astartes:19,inquisition:8},{legacyHint:'须取得连队代理权'}))
  ]);

arc('hunger',direct('审判官克里普特曼','异端审判庭异形庭（Ordo Xenos）审判官','inquisition'),
  [1,1,2],'seeds',[
    '种子库已脱离地表。三十三名农夫留在轨道上，替三十三个世界保管春天。',
    '没有一粒种子获准登舰。幸存者把故乡的作物名刻在了牙齿内侧。'
  ],[
    stage('利维坦的晚餐清单',
      '利维坦的主力触须正沿三十三颗宜居世界逼近。克里普特曼曾签署这些世界的宜居证明，如今把它们按热量排成一列。「请把我的签名从出生证移到死亡证上。」',
      choice('抢运种子库，暂缓灭绝令',{logistics:-12,military:-7},{inquisition:-6,administratum:8},{loyaltyDelta:6}),
      choice('批准外环灭绝令',{stability:-12,military:12},{inquisition:10,ecclesiarchy:-9},{exterminatus:true,sect:'xenos',loyaltyDelta:-12,gazeDelta:{khorne:12}})),
    stage('正在迁徙的海洋',
      '虫群开始吞噬海水。海床上的城市露出穹顶，失联千年的总督发来求援。审判官说，清单里从未算过这批人。',
      choice('留舰固守，撤离海床居民',{military:-12,logistics:-10,stability:12},{munitorum:-8,astartes:9},{loyaltyDelta:8}),
      choice('把海床列入焦土区',{military:9,faith:-10},{inquisition:9,administratum:-7},{loyaltyDelta:-11,gazeDelta:{khorne:10}})),
    stage('饥饿学会了绕路',
      '虫群绕过荒芜的卫星，转向满载难民的船队。克里普特曼摘下审判玺，承认自己把求救信号误当成了虫群的哀鸣。',
      choice('调回星区最后的预备队',{military:-12,logistics:-9,stability:13},{munitorum:-8,astartes:10}),
      choice('关闭航路，舍弃外环',{stability:-11,logistics:9},{administratum:-10,inquisition:8},{loyaltyDelta:-10,gazeDelta:{khorne:8}}),
      DROP),
    stage('第三十三份死亡证',
      '「触须已经萎缩。最后一颗行星只剩一层肥沃的泥土。」克里普特曼把检疫印递给你。印面上还粘着当年勘察地表时的一粒麦壳。',
      choice('完成焦土令',{military:20,stability:-20},{inquisition:17,ecclesiarchy:-15},{loyaltyDelta:-18,gazeDelta:{khorne:20}}),
      choice('以舰队守住最后的土地',{military:-20,logistics:-16,faith:18},{astartes:15,munitorum:-10},{loyaltyDelta:15}),
      choice('以旧种重建隔离农场',{logistics:19,stability:15},{administratum:15,inquisition:-9},{legacyHint:'须抢运种子库'}))
  ]);

arc('beacon',direct('活圣人塞勒斯汀','国教活圣人 · 神皇之刃','ecclesiarchy'),
  [2,1,1],'lens',[
    '棱镜留下了一段未经剪裁的光谱。那双金翼由三千艘失踪船的舷窗拼成。',
    '光谱已被制成圣像出售。三千户人家声称在羽毛里看见了亲人的脸。'
  ],[
    stage('风暴中的金翼灯塔',
      '亚空间风暴即将吞没整条战线。活圣人塞勒斯汀击碎灯塔，金色碎片在虚空中张成双翼。溃军循光归队，敌军扑向无人驻守的旧阵地。国教当天便送来了她的圣诞日历。',
      choice('封存原始棱镜，核查神迹',{military:11,faith:-6},{inquisition:9,ecclesiarchy:-7},{sect:'hereticus'}),
      choice('宣告封圣，向全境转播',{faith:15,logistics:-9},{ecclesiarchy:12,inquisition:-8},{gazeDelta:{slaanesh:5}})),
    stage('没有影子的受审人',
      '听闻她屡次从死亡中复生，异端庭要求秘密拘禁这位疑似亚空间实体。塞勒斯汀在讯问椅上坐定，身后墙壁却投出成千上万道站立的人影。',
      choice('批准密审，疏散教众',{faith:-10,stability:9},{inquisition:12,ecclesiarchy:-11},{sect:'hereticus'}),
      choice('撤回手令，派修女守护',{faith:12,stability:-8},{ecclesiarchy:11,inquisition:-10}),
      choice('把金翼的美献给色孽',{faith:15,stability:12},{},secret(30,'slaanesh','wings'))),
    stage('金光里的求救信号',
      '「我不曾救过谁。」塞勒斯汀请书记员把圣歌倒过来放。每个和音里都有一组被困舰只的坐标，国教已把这些坐标定为祷词。',
      choice('停播圣歌，按坐标搜救',{logistics:-12,military:11},{munitorum:8,ecclesiarchy:-6}),
      choice('委托恶魔庭辨认信号',{faith:8,military:-8},{grey_knights:8,inquisition:10},{sect:'malleus'}),
      choice('把明日的神迹献给奸奇',{military:15,logistics:11},{},secret(30,'tzeentch','miracle'))),
    stage('黎明前的最后一盏灯',
      '风暴再次逼近。塞勒斯汀说灯塔只能再点亮一次，除非有人能把每束光准确送回它原来的舷窗。主教们正争夺她的遗物，她本人仍在等候答复。',
      choice('让圣人永驻灯塔',{faith:22,stability:-17},{ecclesiarchy:20,inquisition:-14}),
      choice('熄灯，批准最终隔离',{military:-18,stability:16},{inquisition:18,ecclesiarchy:-16},{corruptionDelta:-15}),
      choice('以原始棱镜分光引航',{military:19,faith:14},{ecclesiarchy:9,inquisition:8},{legacyHint:'须封存原始棱镜'}))
  ]);

arc('convoy',direct('指挥官但丁','圣血天使战团长 · 帝国暗面摄政','astartes'),
  [1,2,1],'hulls',[
    '三艘拆去纹章的贵族游艇已抵达暗面。舷窗很大，伤员久违地看到了星星。',
    '议会游艇仍在泰拉绕行。但丁送来一张手绘的星图，黑点是本季熄灭的避难站。'
  ],[
    stage('暗面来信按重量计费',
      '这封求援信刻在一截舱壁上，穿过大裂隙用了九年。统领圣血天使逾千年的但丁亲自称量每一份回信。「下一次，请送来同等重量的船。」',
      choice('征用议员私舰',{logistics:-11,military:9},{administratum:-12,astartes:12},{loyaltyDelta:5}),
      choice('保护泰拉近轨储备',{logistics:10,stability:-9},{administratum:9,astartes:-12},{loyaltyDelta:-6})),
    stage('一万名不识星炬的新兵',
      '暗面的孩子以为星炬是一句脏话。但丁请求补充一万名能读懂旧航图的星界军。军务部建议只寄送一万本识字课本。',
      choice('实额补员，调离本土驻军',{military:-12,faith:9},{astartes:12,munitorum:-7}),
      choice('只拨教材，授权本地征募',{logistics:-7,military:8},{administratum:8,astartes:-9}),
      choice('召集盟誓战团教官',{military:12,stability:6},{astartes:-9},{requires:{astartes:65}})),
    stage('大裂隙的过境费',
      '领航院开出天价，只肯引渡一半船队。但丁把自己的名字写在留守名单第一行。泰拉贵族则把他们的墓园列为了必保资产。',
      choice('售出墓园，支付领航费',{military:12,faith:-10},{administratum:-11,astartes:9}),
      choice('抽调海军为运输队护航',{military:-12,stability:10},{munitorum:-8,astartes:10}),
      choice('以战团誓约征集护航舰',{stability:12,logistics:6},{astartes:-12},{requires:{astartes:65}})),
    stage('归途的空位',
      '最后一艘船可以带回一座城的人，也可以带回整个战团的基因种子。但丁发来一份造船图纸，在奢华的观景厅旁画了一个小小的隔舱。',
      choice('先救平民',{military:-19,stability:21},{astartes:-18,administratum:10}),
      choice('保全战团血脉',{military:21,stability:-18},{astartes:19,ecclesiarchy:-8}),
      choice('改装私舰，分舱撤离',{military:16,stability:17},{astartes:16,administratum:-9},{legacyHint:'须征用议员私舰'}))
  ]);

arc('vigil',direct('图拉真·瓦罗里斯','帝国禁军统帅 · 泰拉高领主','custodes'),
  [1,1,2],'roll',[
    '原始名册比御前值勤表多出一个人。此人的薪饷从未迟发过一天。',
    '财务厅交出的誊本洁净无瑕。瓦罗里斯说，他一生从未见过如此可疑的东西。'
  ],[
    stage('血色游戏的第零名侍从',
      '万名禁军的统帅在皇宫周边发起新一轮血色游戏。瓦罗里斯把一只盛满清水的杯子放到高领主面前。「它已在这里三百年。请告诉我，谁每天替它换水？」',
      choice('交出议会原始薪册',{stability:-6,faith:6},{custodes:12,administratum:-9},{loyaltyDelta:9}),
      choice('为议员隐去私人支出',{logistics:8,faith:-6},{administratum:10,custodes:-12},{loyaltyDelta:-12})),
    stage('御前的一份空饷',
      '「每年都有人为一名不存在的侍从晋升。」禁军统帅读出六个家族的姓氏。刺客庭驻会代表起身，询问记录员今日是否当值。',
      choice('公开听证，追缴空饷',{logistics:10,stability:-9},{custodes:11,assassinorum:-9},{loyaltyDelta:7}),
      choice('请刺客庭抹去证人',{stability:10,faith:-8},{custodes:-12,assassinorum:12},{loyaltyDelta:-12,gazeDelta:{tzeentch:8}})),
    stage('谁在保卫空椅',
      '演习结束。禁军带回了七把椅子，六把刻着贪腐议员的家徽，最后一把从未离开过你的办公室。瓦罗里斯请你站起来接受宣誓审查。',
      choice('离席宣誓，交出私印',{faith:10,stability:-7},{custodes:12,administratum:-6},{loyaltyDelta:12}),
      choice('拒绝审查，援引议会特权',{stability:9,faith:-8},{custodes:-12,inquisition:-9},{loyaltyDelta:-12})),
    stage('玻璃杯中的皇宫',
      '瓦罗里斯将那杯水倾在地上。水迹恰好勾勒出一座缩小的皇宫。「游戏结束了。那名侍从，是议会代代相传的假身份。现在轮到你们交还钥匙。」',
      choice('解除涉案议员全部职权',{stability:-18,faith:16},{custodes:20,administratum:-19},{loyaltyDelta:16}),
      choice('封存调查，驱逐禁军统帅',{stability:15,faith:-16},{custodes:-20,inquisition:-14},{loyaltyDelta:-19,summonCustodes:true}),
      choice('以原册指证冒名者',{stability:16,faith:12},{custodes:19,inquisition:14},{legacyHint:'须交出原始薪册',loyaltyDelta:15}))
  ]);

function border(key,source,title,text,...choices) {
  return {eventId:'legend_evt_'+key,source,title,text,choices};
}
BASE_EVENTS.push(
  border('raiders','边境虚空港','科摩罗的空船票',
    '黑暗灵族劫掠舰队归还了全部运输船。乘客名册仍在，每一行后面都附有一张从科摩罗寄来的赎金账单。港务官问，空船返航能否算作准点抵达？',
    choice('调走护航队搜救',{military:-11,stability:10},{munitorum:-6,astartes:7}),
    choice('隔绝航线，请异形庭接管',{logistics:-10,faith:9},{inquisition:10},{sect:'xenos'})),
  border('green','航道监察所','七个星区同时开席',
    '兽人霸主「铁锅王」把七座星港叫成同一个宴会厅。横跨星域的 Waaagh! 正向七个地点同时集结。最后一名译员说，它们争论的是谁有资格当主菜。',
    choice('征用商船撤运居民',{logistics:-11,stability:10},{administratum:-7,munitorum:6}),
    choice('收拢守军保卫船坞',{stability:-10,military:11},{munitorum:9,astartes:5}),
    DROP),
  border('water','东部边疆总督府','水氏族的第一个免费词',
    '钛帝国水氏族捐赠了三百万本双语识字书。第一页的「邻居」译作「同胞」，最后一页已经没有帝国的文字。总督的子女要求担任翻译。',
    choice('收缴教材，恢复帝国学校',{logistics:-9,faith:10},{ecclesiarchy:8,inquisition:6}),
    choice('准许通商，保留双语课',{logistics:11,faith:-9},{administratum:8,inquisition:-10},{loyaltyDelta:-7})),
  border('cellar','泰拉下巢法务厅','赐福之手多了一双',
    '泰拉底巢的慈善食堂从不缺少帮手。异形庭在地下粮库发现了基因窃取者教派的族谱，最上方的空格写着「御前供货人」。',
    choice('请禁军复核御前名册',{stability:-9,faith:10},{custodes:11,inquisition:8},{sect:'xenos'}),
    choice('隐匿丑闻，继续供餐',{logistics:10,faith:-9},{custodes:-12,administratum:6},{loyaltyDelta:-10,corruptionDelta:6}))
);
