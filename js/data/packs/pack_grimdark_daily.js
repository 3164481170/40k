// 《银河百态与战火众生相》。每份来电均可独立抽出，追报沿用已有的专卷。
const dispatch=(key,segmentum,source,title,text,...choices)=>({
  eventId:'daily_evt_'+key,segmentum,source,title,text,choices
});
const order=(label,report,effects,extra={})=>({label,report,effects,...extra});
const lot=(weight,report,effects,extra={})=>({weight,report,effects,...extra});
const risk=(label,...randomOutcomes)=>({label,effects:{},randomOutcomes});
const later=(eventId,delayTurns)=>({triggerAfter:{eventId,delayTurns}});

export const BASE_EVENTS=[
  dispatch('mill','solar','灰阶巢都 · 夜班领工','明日原料，今日在岗',
    '底巢变异人占领了尸体淀粉生产线。他们肯复工，只求将原料清单贴在厂门。附卷首尾两页，一页是明天的投料单，一页是今晚的点名册。姓名一字不差。',
    risk('令法务部进厂核名',
      lot(5,'领工虚报了九代死者的工钱。追回的款项够买一季真粮。',{logistics:9,stability:5},{favor:{administratum:-6},backlog:5}),
      lot(3,'执法官照投料单点名。最后一名工人应声后，整座巢都罢工。',{stability:-10,logistics:-6},{gazeDelta:{khorne:5}}),
      lot(2,'一名变种抄写员认出了失传的工人豁免敕书。底巢开始传诵你的名字。',{stability:12,faith:-5},{worldFlags:['world_daily_mill_charter'],favor:{inquisition:-6}})),
    order('停线，开皇宫口粮库','御膳厅取消了第七道甜点。下巢第一次领到带皮的食物。',{logistics:-10,stability:10},{favor:{custodes:-4},loyaltyDelta:3}),
    order('照单收料，追认殉职','税船满载。夜班交接簿上只剩领工一人的指印。',{logistics:12,stability:-10},{loyaltyDelta:-6,gazeDelta:{khorne:6}})),

  dispatch('cameo','solar','异形庭 · 海关密函','夫人的吊坠正在请愿',
    '一箱走私灵族灵魂石在泰拉上巢失窃。异形庭循着哭声找到了贵族沙龙。诸位夫人正将石中的临终遗言灌入水晶瓶，准备在慈善晚宴上逐瓶拍卖。',
    order('封存珠宝，公开宾客名册','三位议员以远征为由辞职。审判官替他们挑了同一艘船。',{faith:9,stability:-6},{favor:{inquisition:9,administratum:-6},loyaltyDelta:5}),
    order('许可拍卖，留下压轴的水晶瓶','拍卖师请你回府后再拔瓶塞。里面有人已经学会了鼓掌。',{logistics:11,faith:-6},{...later('warp_evt_encore',2),personalFlags:['personal_daily_patron'],corruptionDelta:10,gazeDelta:{slaanesh:9}}),
    risk('委托刺客庭暗中追回',
      lot(3,'翌晨，每只首饰盒里都多了一张没写名字的讣告。赃物悉数交还。',{stability:9,logistics:-5},{favor:{assassinorum:7}}),
      lot(1,'账单先到了。委托人一栏填着你的真名，旁边附有沙龙会员证。',{faith:-6,stability:-5},{loyaltyDelta:-8,favor:{inquisition:-8}}))),

  dispatch('stair','solar','皇宫外垣 · 朝圣路署','跪完最后一级的人',
    '从巢底跪行至永恒之门只需一生。石阶被磨去一尺后，测绘僧宣布历代信徒皆少走了最后一级。死者的子孙已携骨灰在宫墙外排队补足。',
    order('请禁军将界碑前移一尺','金甲卫士向前迈了一步。三百年的朝圣者同时抵达了泰拉。',{faith:10,stability:5},{favor:{custodes:-9},backlog:-4}),
    order('按户核验骨灰，重发路引','一万名验灰员得到了铁饭碗。队尾已经越过了太空港。',{logistics:7,stability:-7},{backlog:9,favor:{administratum:6}})),

  dispatch('choir','solar','星炬庭 · 静默值房','候补席上的和声',
    '一场停电后，值房发现星炬的候补灵能者每夜都在低声哼唱。领唱是个失聪的女孩。她说，坐在里面的人太累了，得有人替他唱完这一节。',
    risk('准予接唱，命值守祭司在旁记录',
      lot(7,'御座的震颤止住了。女孩讨要报酬，只领走一杯温水。',{faith:8,logistics:-7},{throneDelta:6}),
      lot(3,'和声从空席上传来。祭司逐席报数，多出了一座泰拉。',{faith:-7,stability:-6},{throneDelta:-3,corruptionDelta:7,gazeDelta:{tzeentch:7}})),
    order('送交静默修女，封存曲谱','候补席清空。宫外盲人的耳鸣也一并消失。',{stability:6,faith:-6},{favor:{custodes:8},corruptionDelta:-6})),

  dispatch('air','solar','巢都呼吸税庭','人头税的最后一口气',
    '死者家属被追征停尸期间的空气费。税吏坚持尸体仍占据一人的体积。厂区代表带来一只抽空的玻璃罐，请议会称一称穷人的遗产。',
    order('免征死者，退回押金','工人们终于肯把家属的遗体交还给回收车。',{logistics:-8,stability:9},{favor:{administratum:-5}}),
    order('改按棺木容积征税','第一批扁棺出厂。税庭颁给设计者一枚节俭勋章。',{logistics:9,faith:-6},{gazeDelta:{nurgle:3}}),
    order('援引工人豁免敕书','厂门后的死者仍算在岗。退回的空气费抵清了整条街的债。',{stability:10,faith:4},{requiresWorldFlag:'world_daily_mill_charter',legacyHint:'须持工人豁免敕书',favor:{administratum:-5}})),

  dispatch('gleaning','tempestus','圣穗农业世界 · 田间执事','丰收圣日禁止收割',
    '麦穗已经黑到根部。国教勒令全星农奴在丰收圣日徒步朝圣，往返恰好一个收割季。枢机发回一束金黄的麦穗作证。封套上写着「蜡制，请勿近火」。',
    risk('雇用朝圣路上的赎罪队抢收',
      lot(6,'赎罪者把镰刀系在锁链上。最后一船新麦赶上了税期。',{logistics:11,stability:3},{favor:{ecclesiarchy:-6}}),
      lot(3,'承包人只送来一列空镣铐。运费按囚犯生前体重结算。',{logistics:-8,stability:-5},{backlog:7,favor:{administratum:-5}}),
      lot(1,'翻开的田垄下埋着大远征时期的密封种库。谷粒上还烙着古泰拉的海岸线。',{logistics:14,faith:5},{worldFlags:['world_daily_seed_vault']})),
    order('奉行圣日，改发军粮','朝圣者带着面包回到田里。麦秆间有些东西在跟着他们念经。',{faith:12,military:-8},{favor:{ecclesiarchy:7},gazeDelta:{nurgle:5}}),
    order('将每道田垄册封为朝圣路','朝圣者赶着收割机走完全程，枢机的收费关卡颗粒无收。',{logistics:8,faith:-4},{favor:{ecclesiarchy:-7},personalFlags:['personal_daily_sower']})),

  dispatch('decade','tempestus','铸造世界 · 炉前神甫','醒来，尚需十年',
    '老旧反应堆休眠了九百年。技术神甫拒绝启动，称安抚机魂的全套祷文须诵读十年。冰冷的育婴堂借来一支温度计，水银已缩进圣像的底座。',
    risk('请神甫把祷文分给全城同诵',
      lot(5,'十年的经文在一个清晨读完。工厂汽笛拖着长音答了一声阿门。',{logistics:10,stability:6},{favor:{mechanicus:-5}}),
      lot(2,'东区读快了一页。机魂只肯给东区供暖，城中又多了一道边界。',{stability:-8,logistics:3},{favor:{mechanicus:-6}}),
      lot(1,'机魂纠正了神甫的发音，随后报出地下备用铸造厂的坐标。',{military:11,logistics:6},{favor:{mechanicus:6},worldFlags:['world_daily_foundry']})),
    order('准十年仪典，征用舰队热源','舰船冻在泊位上。欧姆尼赛亚的仆人终于肯脱下第二件红袍。',{military:-9,faith:8},{favor:{mechanicus:10}})),

  dispatch('thumb','tempestus','圣骨稽查署','欠税圣人的指印',
    '巡回税官携一枚殉道者的拇指走遍了十二个世界。只要往欠条上一按，纸上便会浮出「已清偿」。圣人自己的税单却分毫未动。',
    order('公开拍卖拇指，抵偿本息','买家以圣骨按印付款。这笔交易被税务署评为年度典范。',{logistics:9,faith:-6},{...later('bureau_evt_auction',2),worldFlags:['world_daily_thumb_sale']}),
    order('归还修会，作废历年收据','一支唱诗班护送圣骨返乡。十二个世界同时鸣响了暴动警钟。',{faith:10,stability:-8},{favor:{ecclesiarchy:6},backlog:7})),

  dispatch('orchard','tempestus','罐藏巢都 · 农牧修会','病床上的接穗',
    '底巢的病人从指节长出嫩芽。医护修女求援无果，便向农业署申请了一批园丁。园丁已经到场，依规要先查验每一株的地契。',
    order('将患者登记为多年生作物','园丁领到了补贴。第一位病人开花时，他的母亲请人画了一张像。',{logistics:10,faith:-7},{...later('warp_evt_orchard',3),corruptionDelta:8,gazeDelta:{nurgle:10}}),
    order('腾空圣堂，辟作病房','圣像被抬到雨里。修女为尚能说话的人逐一记下了姓名。',{stability:9,logistics:-9},{corruptionDelta:-5,favor:{ecclesiarchy:-4}})),

  dispatch('tide','tempestus','海洋世界 · 潮汐税吏','退潮时才是臣民',
    '漂浮镇的居民在退潮时踩得到帝国的土地，涨潮后便属海军管辖。两部都来征税。潮汐钟刚敲响，岸边已经有人抱着全家的契约往深水里走。',
    order('划归海军，准以服役代税','一夜之间，多了数万名水兵。没人告诉他们船上看不见海。',{military:9,stability:-6},{favor:{munitorum:6,administratum:-5}}),
    order('按全年最低水线划界','税吏拎着皮箱等了一个月。镇民趁涨潮回来修起了码头。',{stability:8,logistics:-7},{favor:{administratum:-4}})),

  dispatch('passage','ultima','领航院 · 航道仲裁庭','两家共有的第三只眼',
    '穿越大裂隙的细线仅容一舰通行。两家导航者都声称最先看见它，遂各发私掠状。如今船员每过一道关卡，便得在船尾换一次祖先画像。',
    order('收回私掠状，赐北家独占航权','私掠舰纷纷改挂缉私旗。北家把航道大门的钥匙装进了家主的棺材。',{logistics:11,stability:-8},{...later('ransom',2),worldFlags:['world_daily_north_pass'],favor:{administratum:6}}),
    risk('命两家各出一人共同领航',
      lot(3,'两名继承人合绘了新海图，附带一张未经双方父母同意的婚书。',{logistics:9,stability:7},{favor:{administratum:-5}}),
      lot(2,'船头抵达了目的地。船尾仍在出发港等候另一家的口令。',{military:-10,faith:-4},{gazeDelta:{tzeentch:7}})),
    order('改走旧航线，以军舰护送','这一趟没有缴过路费。回港时，舰长的孙子已是港务长。',{military:-8,stability:8},{favor:{munitorum:-4}})),

  dispatch('homestead','ultima','星界军 · 解甲安置局','请把故乡交出来',
    '退役老兵占领了轨道站，要求兑现征兵时许下的安置星球。舷窗外便是那颗星球，如今只剩一圈碎石。团长请求获准继续等候，直到碎石重新聚拢。',
    risk('拨款赎买邻近的贵族猎场',
      lot(6,'老兵把团旗裁成地界标。第一年寄给泰拉的贡品是新生儿的脚印。',{logistics:-9,stability:12},{worldFlags:['world_daily_homestead'],favor:{munitorum:7}}),
      lot(3,'猎场地契是真的。地契背面写着「本券仅适用于地图所绘部分」。',{logistics:-9,stability:-6},{backlog:8}),
      lot(1,'猎场管家呈上从未注销的军籍。猎场主欠这个团两百年的饷。',{military:8,logistics:8},{favor:{administratum:-6}})),
    order('授轨道站以行星地位','老兵升起了国旗。天文署拨给新行星一枚直径三寸的月亮。',{military:-7,stability:9},{backlog:5,worldFlags:['world_daily_homestead']}),
    order('以拒绝离营为由恢复军籍','团长在征兵誓词上又按了一次手印。这次他没有摘下义肢。',{military:12,stability:-9},{loyaltyDelta:-5,gazeDelta:{khorne:4}})),

  dispatch('wake','ultima','商船公会 · 拖曳分署','尾流里的小教堂',
    '每逢商船跃出亚空间，尾流里都跟着一座木教堂。敲门声能传入密封舱。今晨一名水手认出了门上那道量身高的刻痕，那是他小时候亲手划的。',
    risk('准牧师带水手回乡做一次弥撒',
      lot(4,'水手带回全村的奉献箱。最上面那枚硬币还沾着他母亲的面粉。',{faith:10,logistics:4},{corruptionDelta:3}),
      lot(2,'水手按时归队。此后每逢晚祷，舰上所有的门都通向同一座村庄。',{military:-7,stability:-4},{corruptionDelta:9,gazeDelta:{tzeentch:5}})),
    order('请求灰骑士封存航迹','教堂没有再来。整艘商船的船员也从教区簿上消失了。',{stability:-10,faith:9},{requires:{grey_knights:40},favor:{grey_knights:-7},corruptionDelta:-9}),
    order('改道，免去水手的夜班','航程加长了三周。水手把没寄出的家书托给了下一班船。',{logistics:-7,stability:5},{loyaltyDelta:4})),

  dispatch('ferry','ultima','边境摆渡所','只准携带一件行李',
    '虫巢舰队逼近。撤离船规定每户限带一件行李。一位教师把全班学生系在一根晾衣绳上，在货单上工整地写下「一串」。',
    order('腾空军官舱，按串放行','全班到齐。点名到最后，孩子们替失踪的老师答了一声到。',{military:-7,stability:9},{loyaltyDelta:5}),
    order('依军需清单，留舱装载机床','船厂恢复生产。每部机床上都有人用粉笔写下了自己的名字。',{logistics:9,faith:-8},{favor:{mechanicus:6}}),
    order('送往老兵的新家园','老兵们在港口拉起晾衣绳。新校舍里有一间很大的教员宿舍。',{stability:11,faith:5},{requiresWorldFlag:'world_daily_homestead',legacyHint:'须已安置轨道站老兵',favor:{munitorum:-5}})),

  dispatch('weather','ultima','哨戒世界 · 气象修院','明日有灰，间有勋章',
    '轨道战的残骸每年准时落在同一片盐原。气象修士按勋章上的姓名预报降灰。最新一期的名单里，半数得主还在前线呼吸。',
    order('暂扣预报，换防名单上的军团','替换部队顺利进驻。次日落下的勋章全都磨掉了名字。',{military:-8,stability:8},{favor:{munitorum:-5}}),
    order('提前授勋，向全军播报','志愿书挤满征兵站。得主们结伴去了盐原等自己。',{military:10,faith:-5},{gazeDelta:{tzeentch:5}})),

  dispatch('excavate','obscurus','掘墓舰队 · 第四考古所','石棺内侧的乘法表',
    '无人矿井直通一座异形墓穴。棺壁上刻着乘法表，越往下读，答案越接近一。火星的神甫请准把最后一行抄回泰拉，补齐圣典散失的一页。',
    risk('准抄录，交逻辑圣所复核',
      lot(5,'最后一行是星图比例尺。按图索得的旧帝国仓库尚在供电。',{logistics:11,faith:-4},{favor:{mechanicus:6}}),
      lot(3,'复核用的算盘自己拨出了一。墓穴随后要求接入泰拉的铸造圣典。',{logistics:6,faith:-8},{...later('cipher',2),corruptionDelta:8,gazeDelta:{tzeentch:7}}),
      lot(2,'记录员无一返航。领队寄回一封只有一个字的遗书。',{military:-8,stability:-5},{favor:{inquisition:-5}})),
    order('撤销采矿权，封闭墓穴','神甫在封条上留下了长达三卷的异议。矿井终于暗了下去。',{faith:9,logistics:-9},{favor:{inquisition:6,mechanicus:-6}})),

  dispatch('stands','obscurus','前线休整署','八角看台上的休战日',
    '守军返乡时发现操场已改为角斗场。退伍军人凭伤疤入座。赛会承办人愿出资包下整支军团的休假，只求观众散场时带走赠鼓。',
    order('准许开赛，将赠鼓列为军乐器','末场没有胜者。观众把一段极易上口的节拍带回了各层巢都。',{military:9,faith:-6},{...later('warp_evt_drums',1),gazeDelta:{khorne:9},corruptionDelta:5}),
    order('拆下看台，修缮老兵宿舍','伤员在新铺位上睡了个整觉。城主来信索赔一季的门票。',{stability:9,logistics:-8},{favor:{munitorum:5}})),

  dispatch('relay','obscurus','星语庭 · 失声中继站','从来没有第七盏灯',
    '六座星语塔约定以灯火确认彼此尚存。今晚远处亮起第七盏，依次闪出了六名塔主的乳名。年纪最大的塔主已经站起来穿外套了。',
    risk('回以塔主们幼年背诵的晨祷',
      lot(3,'失散了三个世纪的母舰认出了答句。她仍拖着六座塔的备用灯芯。',{military:8,faith:7},{favor:{mechanicus:4}}),
      lot(2,'灯火熄灭。六名塔主同时说，母亲准许他们回家了。',{stability:-9,faith:-5},{corruptionDelta:7,gazeDelta:{slaanesh:5}})),
    order('截断联络，派遣替班星语者','第七盏灯等到天明。交班记录上，六个名字被泪水洇成了一片。',{faith:8,logistics:-7},{favor:{inquisition:5}})),

  dispatch('train','obscurus','极夜世界 · 军列总站','隧道里过了一生',
    '一列新兵车驶入隧道，出来的却是满头白发的老兵。他们带着一面磨破的团旗，坚称仗已经打完了。军务部催车，因为前面就要开战。',
    order('收下团旗，送他们回家','沿线各站挤满迎亲的人。许多母亲比归来的儿子年轻。',{military:-9,stability:10},{loyaltyDelta:5}),
    risk('请老兵口述尚未开战的战史',
      lot(7,'他们记得每一次误传的命令。司令部照录了整整一夜。',{military:10,faith:-4},{backlog:5}),
      lot(3,'每人口述的胜利都属于不同的一方。政委听到自己的悼词后申请调职。',{military:-6,stability:-5},{gazeDelta:{tzeentch:6}}))),

  dispatch('orchid','obscurus','寂静修院 · 花房','修女的遗物只活一天',
    '失联修院最后送出一盆白兰。每开一朵，便有一个沉默了数十年的通讯频道恢复一日。今天花开了。接线员问，先给哪一边接通？',
    order('接前线司令部','舰队收到了久候的撤退令。花谢时，候线的家属仍在自报姓名。',{military:11,stability:-7},{favor:{munitorum:6}}),
    order('接烈属等候厅','整日无人宣读军令。黄昏时，殉职录上有七十七个名字被欢呼着划掉。',{faith:9,military:-6},{loyaltyDelta:5,personalFlags:['personal_daily_listener']})),

  dispatch('colors','ultramar','星界军 · 团旗保管处','军团藏在一小块布里',
    '整支军团仅有一名旗手生还。依照军法，旗在则团在。补给署照旧给他发来全团的面包，旗手便在废墟间招收了一万名孤儿，挨个教他们敬礼。',
    risk('承认收养名册，照常发饷',
      lot(5,'孤儿们带回了散落各处的伤员。旗手终于找到一个比他军衔高的人。',{military:10,logistics:-6},{favor:{munitorum:6}}),
      lot(2,'三支友军呈交了同一份名册。面包只发了一次，军饷却领了四份。',{logistics:-10,stability:-4},{backlog:7})),
    order('注销军籍，移交忠嗣学院','旗手获准到学院看门。他至今仍按团里的旧规矩叫孩子们起床。',{faith:9,military:-6},{favor:{ecclesiarchy:6}})),

  dispatch('harbor','ultramar','战团征募世界 · 浮港','天使只带走最好的',
    '战团每隔百年从海港选走最强壮的少年。上次选拔后港中再无人能拉起防潮闸。今夜天使再临，岸边的父母请他们先帮忙拉一把绳子。',
    order('请战团以修复港闸代替试炼','少年们把铁链递给天使。第二天，港口多了一道用旧舰甲筑成的堤。',{stability:10,military:-5},{favor:{astartes:-7}}),
    order('照旧征募，迁往高地','起飞前，新兵从舷窗向海边敬礼。港口已经看不见了。',{military:10,stability:-8},{favor:{astartes:7}}),
    order('动用战团工程连','技术军士在闸上留下手印。今后每过百年，他会回来检查一次。',{stability:10,faith:6},{requires:{astartes:65},favor:{astartes:-10}})),

  dispatch('dew','ultramar','边塞检疫所','露水在模仿军号',
    '最后一颗粮食卫星上，每滴露珠都能吹响集合号。星界军拒绝下田，军医却发现，只有没喝过当地水的人听得见号声。',
    risk('派医护修会追查水源',
      lot(6,'修女从水塔底下捞出一名失踪的号手。他一直在等换岗。',{stability:9,logistics:-5},{loyaltyDelta:4}),
      lot(3,'蓄水池长出了鳃。检疫官将全团的姓名写在同一张病历上。',{military:-9,stability:-4},{gazeDelta:{nurgle:7},corruptionDelta:6}),
      lot(1,'水塔其实是一具古代大气调节器。修女替它擦净了满是水垢的铭文。',{logistics:12,faith:6},{favor:{mechanicus:6}})),
    order('封井，改运舰队淡水','号声渐歇。每名水兵从今日起只准用半条毛巾洗脸。',{military:-6,faith:8},{favor:{inquisition:4}})),

  dispatch('lastpost','ultramar','邮船总监 · 退件科','无法投递的遗书',
    '阵亡者家书堆满了机库。收件人全在另一份殉职录上。随军牧师提出，既然两边都在神皇身旁，可将此批邮件视为已经当面送达。',
    order('核准送达，腾出机库','运输舰按期启航。三百袋未拆封的信被压成了一座讲经台。',{logistics:9,faith:-5},{backlog:-6}),
    order('交由全团在晚祷时逐封诵读','将军念到自己母亲的名字时，第一次向士兵借了手帕。',{faith:10,military:-6},{favor:{ecclesiarchy:6}}),
    order('用失而复得的种子随信安葬','古泰拉的谷物在每块墓碑前抽穗。当地人把这片田称作回信。',{faith:9,stability:7},{requiresWorldFlag:'world_daily_seed_vault',legacyHint:'须寻获古泰拉种库',favor:{administratum:-4}})),

  dispatch('mirror','ultramar','边境监察哨 · 反光岗','投降书背面的日出',
    '相邻世界已向异形降服。每日黎明，旧哨兵仍用一块镜子向本方阵地报平安。今晨镜光拼出一行小字，问他死后妻子还能不能领到抚恤。',
    risk('承认他仍在执勤，送去第一笔饷',
      lot(4,'运饷船接回整座哨站的遗民。哨兵把镜子交回时，上面还有半轮太阳。',{stability:10,logistics:-6},{loyaltyDelta:6}),
      lot(2,'对岸亮起几千面镜子。每一面都能准确报出一名帝国军官的家址。',{stability:-9,faith:-4},{favor:{inquisition:-5},gazeDelta:{tzeentch:5}})),
    order('依失地条例注销全哨','守军获准移防。那面镜子兀自向空无一人的阵地报了最后一次平安。',{military:9,faith:-7},{loyaltyDelta:-5}))
];
