// 真伪在来文时已定。随机数只决定追查代价，不能把同一份证词掷成另一种事实。
const id=key=>'forge_evt_'+key;
const order=(label,report,effects,extra={})=>({label,report,effects,...extra});
const lot=(weight,report,effects,extra={})=>({weight,report,effects,...extra});
const trap=(label,hit,miss,extra={})=>({label,effects:{},randomOutcomes:[hit,miss],...extra});
const later=(key,delayTurns)=>({triggerAfter:{eventId:id(key),delayTurns},worldFlags:['world_forge_'+key]});
const ask=(key,chance=1)=>({immediateFollowUp:chance===1?id(key):{eventId:id(key),chance}});
const file=(key,segmentum,source,title,text,...choices)=>({eventId:id(key),segmentum,source,title,text,choices});
const dispatch=(isForgery,origin,office,clueHint,e)=>({
  ...e,isForgery,clueHint,clueCheck:{origins:[origin],favor:{[office]:65},relics:['stone','mirror','atlas']}
});

export const BASE_EVENTS=[
  dispatch(true,'admin','administratum','两本秤簿用的是同一种吨。',file('grain','tempestus','清秤所','风干的余粮',
    '入库九千吨，虫蛀八百吨，起运仍有九千吨。总督请领足额运费。他特意在页脚保证，此季未向任何邻省借粮，连一只谷蠹都出自本乡。',
    order('按提单发足运费','税吏把空车皮也算作收成。谷蠹倒是如数抵达。',{logistics:-8},{...later('sacks',2)}),
    order('封仓，令税吏当众复秤','秤砣里掏出了总督的私印。军需官因误期拒付滞港金。',{logistics:9,stability:-5},{favor:{administratum:-5}}),
    trap('放出一列空车，等人来领粮',
      lot(3,'收货人带着八百吨谷物来填窟窿。你连车带人一并收下。',{logistics:12},{...ask('ledger')}),
      lot(2,'押车人的口粮也上了提单。内政部控告你拖欠运费。',{logistics:-6},{favor:{administratum:-8}})))),

  dispatch(true,'navy','custodes','请核对鸣钟台和航标的除役日期。',file('light','ultima','海军引航台','归航礼炮',
    '弥撒港报告航道已净，请撤下护航舰。证明人是该港鸣钟台值更官。随附的阵亡册记载，鸣钟台连同最后一名值更官，已在上季熔作舰首装甲。',
    order('准许商队单独入港','钟声来自一艘掠袭舰。引水员收走了每条船的识别码。',{military:-6},later('roadstead',2)),
    order('封锁进港水道，查验舰籍','引航艇抛下了敌军制服，也抛下了几千名等候撤离的伤员。',{military:8,stability:-7}),
    trap('令空载驳船鸣炮回礼',
      lot(2,'第一艘来抢货的船点亮了整条雷带。舰炮照着亮处齐射。',{military:12,faith:3}),
      lot(1,'敌人比驳船更熟悉礼炮次序。海军为这场葬礼扣了你的旗。',{military:-9},{favor:{munitorum:-7}})))),

  dispatch(true,'guard','inquisition','阵亡名册的末栏由谁签收？',file('ranks','ultramar','陆军司令部','无一缺席',
    '全团刺刀冲锋，无人阵亡，无人负伤，连裹尸布都原封退库。报捷的团长请准全员解甲。最末一页，他以本团唯一遗属的身份签收了抚恤金。',
    order('依战功准予解甲','团长卖掉了死者的番号。有人正在用它招募新兵。',{military:-9},later('colors',3)),
    trap('封营，令政委逐一点名',
      lot(4,'喊完第一排，整间军官食堂便空了。逃兵供出了假坟场。',{military:9,stability:4},{...ask('staff',.6)}),
      lot(1,'政委枪毙了最后一名认得团长的人。军务部要求补齐证人。',{military:-7},{favor:{munitorum:-9}})),
    order('只向亲自到场的遗属发饷','团长披着丧服排了七次队。第八次，队尾站着真正的寡妇。',{stability:8,logistics:-5}))),

  dispatch(false,'guard','inquisition','印章下有一圈冻住的血。',file('ice','ultramar','冻原要塞','死者要求换防',
    '要塞以一名殉职政委的名义求援。电文每段都换了笔迹，唯独签名从头到尾一样。末尾一行是个孩子写的，问援军能否带一把锯，老爷的手还冻在印柄上。',
    order('准予换防，随军带上医护修女','守军轮流扶起政委的手盖印。锯开冰层时，孩子终于肯松手了。',{military:11,logistics:-6}),
    order('隔离要塞，扣押冒名者','尸体的手掌仍有压痕。等验尸官承认真印，最后的防线已冻透。',{military:-10},{favor:{munitorum:-9}}),
    trap('索取只有守军才知道的口令',
      lot(2,'孩子唱起换岗的小调。护送你的老兵接上了下半阕。',{faith:9,military:5}),
      lot(3,'口令刚在后方换过。坚守阵地的人全被当作了逃兵。',{stability:-8},{favor:{munitorum:-6}})))),

  dispatch(true,'church','inquisition','卷末祝文没有用帝国通行的称颂。',file('chorus','obscurus','巡礼主教座','大合唱缺一席',
    '合唱团在风暴中保全了一船朝圣者。他们只求借用星语庭一刻钟，把救命的圣歌传遍教区。祝文末句写着，愿慈父赐您不朽的溃烂，愿众生分享您的恩典。',
    order('准许全境转诵','听众把咳出的牙齿捧作圣物。每一颗都在合唱。',{faith:-8},{corruptionDelta:7,gazeDelta:{nurgle:8},...later('echoes',2)}),
    order('切断星语，封存母谱','纸上的休止符正在孵化。焚经的修女此生再不能唱歌。',{faith:10,stability:-6}),
    trap('让唱诗班故意唱错末句',
      lot(3,'纠正唱词的人从听众中站起身。每排都有一位指挥。',{faith:12},{...ask('cantor')}),
      lot(2,'听众更喜欢你的版本。国教请你解释新添的神名。',{faith:-8},{favor:{ecclesiarchy:-7}})))),

  dispatch(true,'mars','administratum','耗油凭证盖的是封存铅印。',file('kiln','tempestus','铸造圣所','从不熄灭的炉火',
    '铸炉连续满负荷运转，请补拨燃料。随卷送来的圣迹是一条完好的铅封，神甫夸耀它自开炉之日便横跨唯一的进料口，至今无人破坏。',
    order('照耗量补拨燃料','冷炉的烟囱直通神甫的私库。装油的列车循原路消失。',{logistics:-10},later('sacks',3)),
    order('拆封验炉，扣下司炉神甫','炉里存放着会众的冬衣。火星仍要追究破坏圣迹之罪。',{logistics:10},{favor:{mechanicus:-8}}),
    trap('在油中掺入发光的圣灰',
      lot(3,'总督的御车整夜放着金光。神甫天明便交出了账簿。',{logistics:12,faith:3}),
      lot(2,'圣灰堵死了真正的发电机。神甫要求以你的脂膏润滑。',{stability:-8},{favor:{mechanicus:-8}})))),

  dispatch(false,'mars','administratum','机魂同时打印了两份不同的工时。',file('shift','tempestus','铸造世界夜班','工人多活了一天',
    '昼夜各记足一天工时，工头却只请领一份口粮。两份交接簿都说自己从未见过太阳。附图是一台升降机，最下方有两座相隔一层岩壳的厂房。',
    order('按两座厂房增发口粮','两班人隔着岩壁敲响餐铃。工头始终把自己那份分给楼下。',{logistics:-6,stability:11}),
    order('扣下重领口粮的夜班','升降机停了，两个车间都没能出工。火星寄来一截饿死的传动臂。',{logistics:-8},{favor:{mechanicus:-10}}),
    trap('发给两班同号的餐券',
      lot(2,'餐券在井底拼成了整张。背面是矿工失散多年的家书。',{stability:9,faith:4}),
      lot(1,'门卫按重号处决了先到的一班。另一班拒绝再上井。',{stability:-9},{favor:{mechanicus:-6}})))),

  dispatch(true,'ordo','custodes','内廷不收带有回邮地址的密令。',file('seal','solar','宫墙内务所','请归还空白敕书',
    '宫中查出空白敕书流失。为免奸人仿制，请将尚未失窃的敕书盖印送还。信使在门外等候，胸前挂着一块涂过三次的门牌，最下层是当铺的秤。',
    order('盖印交还信使','当铺今日开张，第一件抵押品是你的官邸。',{stability:-8},{loyaltyDelta:-8,...later('colors',2)}),
    order('拘捕信使，请禁军验印','信使的舌下藏着一枚微缩玺印。禁军问它为何与你的毫无分别。',{stability:7},{...ask('gate'),favor:{custodes:5}}),
    trap('交出一份只在黄昏生效的敕书',
      lot(3,'黄昏时分，三座当铺同时派人接收皇宫。',{stability:10},{personalFlags:['personal_forge_watch']}),
      lot(2,'等禁军弄明白你的计策，西门已经换了主人。',{stability:-10},{favor:{custodes:-9}})))),

  dispatch(true,'navy','inquisition','舱外真空，录音里却有拍岸声。',file('reef','ultima','救生艇队','沉船的潮汐',
    '幸存者挤在舰壳外等候拖救。舰长报告通讯器已毁，只能贴着船板敲击。背景里有人喊涨潮了，接着传来木桨不断碰撞码头的声音。',
    order('派出全部拖船','求救者在一座沿海刑场播放旧录音。拖船正驶入交叉火网。',{military:-8},later('roadstead',3)),
    order('隔离残骸，以无人艇探路','空艇捞回一架留声机。海军为损失的艇员举行了一场空葬。',{military:9,logistics:-5}),
    trap('假称拖船满载赎金',
      lot(2,'抢先出港的海盗挤在防波堤上，恰好排成一列。',{military:11,logistics:4}),
      lot(1,'绑匪向同一艘拖船卖了三遍俘虏。',{logistics:-9},{favor:{administratum:-5}})))),

  dispatch(true,'admin','administratum','救济院至公墓的里程只有去程。',file('widows','solar','抚恤总局','寡妇们的第二次婚礼',
    '辖内所有遗孀均已改嫁，请将停发的抚恤金转作婚宴补助。礼车的终点为公墓。每一栏新郎姓名，都与相邻的阵亡通知书分毫不差。',
    order('核销抚恤，照拨喜钱','总局把合葬登记作新婚。遗属从此连墓地也得租用。',{stability:-8,logistics:-5},later('sacks',2)),
    order('封存婚册，重查死亡日期','掘墓人交出了半年的席面钱。总局停办了活人的婚事。',{logistics:9,stability:-4}),
    trap('赐新郎觐见，限本人到场',
      lot(4,'到场的全是抚恤官。请柬背面恰好印着传票。',{stability:10},{...ask('ledger',.5)}),
      lot(1,'他们真的运来了新郎。内政部向你追索防腐费。',{logistics:-7},{favor:{administratum:-8}})))),

  dispatch(false,'navy','custodes','求援电文的纪年早于本舰下水。',file('keel','obscurus','船坞救助站','尚未诞生的旗舰',
    '旗舰求援，日期比下水礼早了整整一代。旧船名已从舷侧磨去，龙骨上却还刻着前一艘船的施洗铭文。呼救者自称是一直没能退役的轮机长。',
    order('派遣救捞舰，按龙骨编号接引','老轮机长在舱底服役两朝。他的怀表和旧船钟分秒不差。',{military:11,logistics:-6}),
    order('封锁船坞，审讯冒名艇员','旧舰只换过舰壳。你扣押了唯一知道怎样停炉的人。',{military:-9},{favor:{mechanicus:-8}}),
    trap('传去旧船的弃舰暗号',
      lot(2,'舱门全开，连已封存的救生舱也弹出了活人。',{military:8,faith:5}),
      lot(2,'新舰长将弃舰视为兵变，朝救生艇开了火。',{stability:-10},{favor:{munitorum:-6}})))),

  dispatch(true,'church','inquisition','忏悔者称呼神皇时用了复数。',file('pardon','solar','教区赦罪庭','四份赦免',
    '四座礼拜堂同日归顺，请准保留祭坛。降书上只有一句誓词反复誊写，臣民将一心一意，永远侍奉黄金王座上的诸位。',
    order('接受归顺，照旧开放礼拜','四座祭坛各自等来了主顾。第五座正在王座下动工。',{faith:-9},{corruptionDelta:8,...later('echoes',3)}),
    trap('隔堂讯问，令各自补全神名',
      lot(3,'四间告解室传出了四个不同的名字。修女依次点火。',{faith:12},{...ask('cantor',.6)}),
      lot(1,'听完神名的书记员跪倒了。你不得不再修一间告解室。',{faith:-6},{corruptionDelta:8})),
    order('拆除祭坛，分散安置教众','祭坛共用一条脐带。割断它时，整片城区同时啼哭。',{faith:9,stability:-9}))),

  dispatch(true,'guard','custodes','战壕从未配发过这批黑底军旗。',file('flank','ultramar','右翼观察哨','请向友军开火',
    '友军确认越过山脊的是叛军，急请炮击。辨识图把帝国军旗涂黑，注明夜间仍清晰可辨。哨长在末行祝愿炮兵早日挣脱尸皇的枷锁。',
    order('照坐标放列炮击','友军信号在弹坑里熄灭。敌军随即用相同口令申请补员。',{military:-11},later('colors',2)),
    order('冻结射表，重派观察员','哨长死了很久。他的声带仍被接在发报器上。',{military:8,faith:-4}),
    trap('请哨所升旗引导空投',
      lot(3,'黑旗升起时，炮兵已经认出了自己的哨所。',{military:13}),
      lot(2,'两边山头都升起了黑旗。炮兵团长交出了佩枪。',{military:-7},{favor:{munitorum:-7}})))),

  dispatch(true,'mars','administratum','损耗单逐行重复了同一道裂纹。',file('lenses','tempestus','仪器修造厅','千眼失明',
    '一批瞄准镜齐告破损。为节省纸张，神甫将全部镜片的裂纹拓在同一张薄纸上。隔着它仍能读清祷词，只有左下角一线漆黑。请拨整批替换件。',
    order('拨齐镜片，旧件就地销毁','同一枚碎镜被盖了一千次印。前线很快就会遇上用新镜瞄准的人。',{logistics:-9},later('colors',3)),
    order('封存备件，分炉号验伤','只有一枚坏镜。工场因侮辱机魂拒交下一批货。',{logistics:11},{favor:{mechanicus:-7}}),
    trap('在备用镜中刻下军械所私记',
      lot(2,'贵族猎场上的第一头鹿替你带回了证物。',{stability:9,logistics:4}),
      lot(1,'私记挡住了准星。投诉来自真正在打仗的那一连。',{military:-8},{favor:{munitorum:-7}})))),

  dispatch(false,'church','inquisition','祷文少了一句，纸边没有刀口。',file('breath','solar','矿区小堂','无人称颂的圣名',
    '受困矿工用余气念完祈祷，独缺圣名。神甫求准凿穿祭坛搭救他们。录音中，每到该念圣名的时候，石壁上便传来一长两短的敲击，孩子也跟着敲。',
    order('撬开祭坛，放下风管','矿工怕用污浊的气息说出圣名。那是当地哑修会的钟语。',{faith:11,logistics:-5}),
    order('封井，拘押传教神甫','审判官在教堂的钟架上找到了同一段敲法。井下已经安静了。',{faith:-10},{favor:{ecclesiarchy:-10}}),
    trap('敲回半句祷词，等人接续',
      lot(3,'石壁后响起一整场晚祷。救援队循声掘进。',{faith:9,stability:5}),
      lot(2,'矿工敲完了最后一节。救援队迟了那一节。',{stability:-9},{favor:{ecclesiarchy:-6}})))),

  dispatch(true,'ordo','custodes','告密人用的是密审结束后才发的假名。',file('witness','solar','密审庭书记处','明日的证人',
    '密告人申请连夜取走囚犯。信中逐字引述了明晨密审的判词，连审判官在午膳后更正的一处拼写也已圈出。书记处担保，庭上绝无灵能者。',
    order('放行囚车，免验面容','判词和证人出自同一间印刷铺。囚车开往了卫戍营。',{stability:-10},later('colors',2)),
    order('封闭法庭，分审书记官','书记官全都背得出明日的判词。正本是从你的案头偷走的。',{stability:9},{...ask('staff'),loyaltyDelta:-4}),
    trap('在副本上改写囚车的去向',
      lot(2,'伏兵在假地址等来了禁军。你把印刷铺的钥匙缝进袖口。',{stability:12},{personalFlags:['personal_forge_watch']}),
      lot(1,'假地址恰好是审判官的私宅。他拒绝承认这是巧合。',{faith:-6},{favor:{inquisition:-10}}))))
];

export const CHAIN_EVENTS=[
  file('sacks','tempestus','内政部追赃处','库门上挂着国玺',
    '冒领者用拨款买下了核查自己的衙门。库内只剩空袋，袋口的铅封是你签过的那一枚。新任署长请你按袋数支付保管费。',
    order('抄没衙门，变卖署长的椅子','椅子里塞满了不记名息票。多少够追回一半。',{logistics:9,stability:-7}),
    order('先给前线补齐亏空','补给到了。保管费从押运队的俸禄里扣。',{logistics:-10,military:7})),
  file('roadstead','ultima','护航中队','航标亮在舰腹里',
    '敌军照着旧回电抄下的识别码混进锚地。值更官看见海军信标一盏盏从敌舰的投弹口掉下来。第一盏已经触到了旗舰。',
    order('割断锚链，全舰散开','旗舰逃出了雷场。它的锚链拖走了半座船坞。',{military:7,logistics:-11}),
    order('命卫队登舰夺回信标','水兵们在阵亡前关掉了最后一盏灯。',{military:-10,stability:8})),
  file('colors','ultramar','卫戍军 · 二次求援','换岗的人提着你的手令',
    '突击队持泰拉批过的旧公文入营，口令与签字都对。第一班哨兵安静地交出了枪。第二班来接岗时，第一班已被吊在了营门上。',
    order('封营逐帐清剿','军旗重新升起。旗手请求准许他先认领营门上的父亲。',{military:-9,stability:8}),
    order('撤换全部口令和守军','换防耗尽了预备队的军粮。来接岗的人终于会说本乡话了。',{logistics:-11,military:6})),
  file('echoes','obscurus','寂静修会','传声筒里的人口普查',
    '被放行的祷文开始逐户点名。每有一位教民应声，星语官舌下便多长一枚乳齿。修女已备好钳子，等候你的最后一道口谕。',
    order('准许修女执行缄默刑','最后一颗牙落地时，远方有人谢绝了下一次弥撒。',{faith:9,stability:-10}),
    order('封死发报室，焚毁点名册','整片教区从此没有名字。有人在空白纸上重新排起了座次。',{faith:-8,stability:5},{corruptionDelta:6}))
];

// 同季传票沿用强制公文注册表，不进入随机或跨季队列。
const hearing=(key,source,title,text,...choices)=>({
  ...file(key,'solar',source,title,text,...choices),isInterrogation:true,canDefer:false
});
export const INTERVENTIONS=[
  hearing('gate','帝国禁军','请把双手放在桌面',
    '金甲卫士将两枚相同的玺印按进热蜡。其中一枚还带着你的体温。「是哪只手准许旁人替神皇开门？」',
    order('交出印玺，接受临时监护','卫士收走玺印，留下了你的双手。',{stability:-5},{favor:{custodes:9},loyaltyDelta:6}),
    order('要求禁军先向议会宣誓','卫士反锁了门。他身后的书记官翻到誓约的最后一页。',{faith:6},{loyaltyDelta:-10,...ask('oath')})),
  hearing('staff','异端审判庭','你的幕僚就站在身后',
    '审判官将一副镣铐推过长桌。「我不需要替罪羊。我需要那个知道您每晚把钥匙放在哪里的人。」身后的呼吸声停了。',
    order('让幕僚自行戴上镣铐','镣铐正合尺寸。他早晨来时就量过了。',{stability:6},{favor:{administratum:-8,inquisition:6}}),
    order('将自己的钥匙交给审判官','钥匙打开了证物匣。匣中躺着你的第一份任命书。',{faith:-5},{loyaltyDelta:-6,...ask('oath')})),
  hearing('ledger','摄政核算使','只算活人的账',
    '密使把算盘上的骨珠一颗颗挑出来。「账已平了，大人。现在请告诉我，用来补差额的这些人，该列在哪一栏？」',
    order('列入抚恤，开私库偿付','他在末行写下一个从未用过的词，偿清。',{logistics:-9,stability:8}),
    order('列为耗材，令密使签收','密使签了名，顺手把你的名字也拨过了算梁。',{logistics:7},{loyaltyDelta:-9,favor:{administratum:-5}})),
  hearing('cantor','审判庭 · 告解席','谁教你改动经文',
    '老司铎从袖里掏出一张童声唱片。那句有误的祷词，唱片里年幼的你也唱过。他让你自己摇动唱机。',
    order('供出幼时的听告解者','司铎把自己的名字写进了口供。',{faith:8},{favor:{ecclesiarchy:-7}}),
    order('接着唱完，盯着司铎的嘴','你们在同一个地方停住了。房里还有第三个声音。',{faith:-6},{corruptionDelta:9,...ask('oath',.5)})),
  hearing('knock','刺客庭 · 夜班','葬礼上少了一具尸体',
    '刺客失手了。如今他堵在卧室门口，身后站着活生生的目标。「委托书写的是替身，没说是谁的替身。」',
    order('用私金买断契约','两人沿不同的走廊退去。你听见同一扇门关了两次。',{logistics:-10},{favor:{assassinorum:-8},loyaltyDelta:5}),
    order('命两人互相验明正身','只回来了一人。他自称奉命向你核实身份。',{stability:-8},{...ask('oath'),favor:{assassinorum:7}})),
  hearing('regent','摄政密使','还缺一艘船',
    '密使在星图上摆满铅制舰模，从你的袖口取出了最后一艘。「这艘算您的座舰，还是算作仍在等船的那个团？」',
    order('摘下私人旗号，交船','密使把舰模推过裂隙。船腹里有一整团人的名字。',{military:10,logistics:-8}),
    order('宣告座舰享有皇宫豁免','密使划掉了那个团。星图上多出一块空地。',{logistics:6},{loyaltyDelta:-8,favor:{astartes:-9}})),
  hearing('reverse','内务审校官','第一份伪报是谁教的',
    '你抓到的报务员要求反过来审问你。他把一张旧训令摊在桌上。教他如何仿制印玺的习题，末尾有你的亲笔评语。',
    order('承认旧令，公布全部习题','报务员放下笔。供词里第一次出现了你的真名。',{stability:-6},{loyaltyDelta:8,personalFlags:['personal_forge_confessed']}),
    order('命他照旧笔迹写一封自白','他写得很快。自白的第一行是你的官衔。',{stability:5},{...ask('staff'),loyaltyDelta:-7})),
  hearing('oath','御前书记官','圣誓的最后一个字',
    '书记官只读到「效忠」便停笔。金甲卫士握住了长戟。剩下的那个名字，必须由你亲口说出。',
    order('向黄金王座跪下','长戟移开了。膝下的大理石上有许多相同的凹痕。',{faith:8,stability:-6},{loyaltyDelta:8}),
    order('报出自己的名字','书记官写完句号，划去了你的尊称。',{stability:5},{loyaltyDelta:-12,favor:{custodes:-10}}))
];

// 旧包按稳定 ID 与零基选项挂载，不改卷宗原件。
export const FOLLOW_UPS={
  bureau_evt_vigil:{2:id('gate')},
  bureau_evt_blacklist:{1:id('knock')},
  crusade_evt_seizure:{1:id('staff')},
  crusade_evt_knife:{1:{eventId:id('knock'),chance:.65}},
  legend_evt_convoy_1:{1:{eventId:id('regent'),chance:.5}},
  forge_evt_witness:{2:id('reverse')},
  forge_evt_widows:{1:{eventId:id('reverse'),chance:.45}}
};
