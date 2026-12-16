// 《泰拉无尽烂账增补卷》。速批栏只显示标题，故将整份呈文写在标题内。
const ruling=(label,report,effects,extra={})=>({label,report,effects,...extra});
const lot=(weight,report,effects,extra={})=>({weight,report,effects,...extra});
const draw=(label,...randomOutcomes)=>({label,effects:{},randomOutcomes});
const slip=(key,title,yes,no,ash)=>({
  eventId:'redtape2_evt_'+key,source:'内政部 · 积案补录处',title,text:title,
  choices:[
    {...yes,backlog:-7},
    {...no,backlog:-4},
    {label:'丢进焚化炉',report:ash,effects:{},backlog:-15,burn:true,favor:{administratum:-5,custodes:-4}}
  ]
});

export const ROUTINE_EVENTS=[
  slip('scarlet','两座档案塔为纯洁印记该用深红还是猩红蜡封，已交火半世纪。两方联名请泰拉赐下一滴标准色。',
    draw('批准赐色',
      lot(3,'两塔一致认定御批为褐色，遂缔结停战书，共讨颜料商。',{stability:4,logistics:-2},{worldFlags:['world_redtape2_truce']}),
      lot(1,'御批在途中褪色。护送御批的第三座塔也参战了。',{stability:-4,logistics:-2},{gazeDelta:{khorne:3}})),
    ruling('驳回，各用各的','前线安静了一晚。翌晨有人送来一枚双色蜡封。',{faith:-2},{favor:{administratum:-3}}),
    '深红与猩红的灰完全一致。此项发现列为最高机密。'),

  slip('greatcoat','七百年前申领的星界军冬装今日抵港。原冰原世界已遭亚空间风暴熔成火海，军需官请准官兵当场试穿。',
    ruling('批准试穿','全团只穿了一息。随军画师保证，画里人人都穿得很久。',{military:-3,faith:2},{favor:{munitorum:4}}),
    draw('驳回，改寄北线',
      lot(4,'北线终于收到冬衣。口袋里的旧钱币比全团的饷还值钱。',{military:4,logistics:-2}),
      lot(1,'地址簿也有七百年历史。冬衣沿原航线又回到了火海。',{logistics:-4},{favor:{munitorum:-3}})),
    '冬装随单据一同核销。该星首次上报局部降雪，雪为黑色。'),

  slip('decimal','计税机仆把小数点右移两位，令一颗农业星在三天内缴纳自身质量三倍的谷物。总督请准把小数点领回去。',
    draw('批准归还',
      lot(5,'总督亲自护送墨点回乡。粮船于次日恢复启航。',{logistics:3,stability:2},{favor:{mechanicus:-2}}),
      lot(2,'沿途六颗星球都说丢了同一个点。争端移交标点法庭。',{logistics:-3,stability:-2},{favor:{administratum:-3}})),
    ruling('驳回，照额征收','总督寄来一只装满泥土的小盒，附言「本星第一期」。',{stability:-4},{favor:{administratum:4},loyaltyDelta:-2}),
    '小数点先烧穿了纸，留下一个位置完全正确的洞。'),

  slip('cottage','巢都总督拟将行宫更名为「神皇谦卑草庐」，以申领国教免税补贴。图纸上标了六间专供草料居住的寝殿。',
    ruling('批准免税','总督献上草编谢礼。侍从拆出一张以你为受益人的地契。',{logistics:-3},{personalFlags:['personal_redtape2_landlord'],loyaltyDelta:-4,gazeDelta:{slaanesh:3},favor:{administratum:4}}),
    ruling('驳回，按殿计税','宫墙尚在砌高。总督说从今天起那是一座粮仓。',{logistics:3},{favor:{administratum:-3}}),
    '灰烬送去给草庐施肥。园丁签收时称陛下的草长得很好。'),

  slip('menu','审判庭见习书吏把餐厅菜单归为混沌密语。因「今日浓汤」每日换名，恳请调一支舰队前往轨道威慑。',
    draw('批准调舰',
      lot(7,'厨师把配方交给了舰长。审判庭将其涂黑后发还。',{military:-3,faith:2}),
      lot(2,'厨师拒绝交代汤底年份。围困延至下个饭点。',{military:-4,stability:-2},{gazeDelta:{nurgle:2}}),
      lot(1,'舰队当真截获邪教接头人。他点了菜单上没有的清汤。',{faith:5,military:-1},{favor:{inquisition:5},worldFlags:['world_redtape2_broth']})),
    ruling('驳回，请他试菜','书吏喝了两碗，撤回控告，申请报销第二碗。',{stability:2},{favor:{inquisition:-3}}),
    '炉中飘出浓汤的香味。值班者依律禁食。'),

  slip('shadow','日晷圣堂申请将钟楼投在隔壁教区的影子列为境外财产，每日黄昏办理一次撤资。',
    ruling('批准立户','影子领到税号。正午查户时，殿堂涉嫌窝藏逃税者。',{logistics:2,faith:-2}),
    ruling('驳回，限期收影','钟楼被白布蒙住。邻区第一次见到早晨的太阳。',{stability:3},{favor:{ecclesiarchy:-3}}),
    '影子借着火光又越境了一次。'),

  slip('skull','伺服颅骨申请调离丧仪队。每次送葬都有亲属认出它，依礼它便得向自己鞠躬。',
    ruling('批准调任','颅骨改在失物处值班。第一天便找到了自己的下颌。',{stability:3,logistics:-2}),
    ruling('驳回，准予免礼','它改用眨眼致意。机械神甫要求加付眼睑零件费。',{faith:-2},{favor:{mechanicus:3}}),
    '亲属将灰烬领走，算作第二次安葬。'),

  slip('stairs','内政部裁定档案室梯子属于升迁工具。库吏申请临时授予上尉军衔，以取回顶层的降职令。',
    draw('批准晋升',
      lot(3,'上尉读完降职令，在第四级台阶恢复原职。',{stability:2},{favor:{administratum:3}}),
      lot(1,'上尉在顶层成立司令部，要求楼下每层各派一名副官。',{military:-2,logistics:-2},{favor:{munitorum:-3}})),
    ruling('驳回，等纸落地','降职令如期自行落下。纸上的人已经因年资获晋升。',{military:2},{favor:{administratum:-3}}),
    '热气把降职令又吹高了一层。'),

  slip('tears','圣像落泪的两座小镇共用一条排水沟。上游申请先扣除蒸发损耗，再向下游分配神迹。',
    ruling('批准扣除','下游收到了盖印的空瓶，标签上写着「水汽仍蒙圣恩」。',{faith:3,stability:-2}),
    ruling('驳回，按滴平分','两镇各派一位盲僧听水声，整条沟有了编制。',{stability:3,logistics:-2}),
    '火灭了。两镇都来索取余烬的独家朝圣权。'),

  slip('wedlock','一对星语者在梦里完婚，醒来后分处两个世纪。户籍司申请向后来出生的一方追收百年鳏居税。',
    ruling('批准追缴','户籍司拿到了一笔很旧的新钱。钱币上铸着你年老的侧影。',{logistics:3},{corruptionDelta:2,gazeDelta:{tzeentch:3}}),
    ruling('驳回，准其团聚','星语庭把两人的睡眠调到同一个班次。',{faith:3,logistics:-2}),
    '纸灰落在一张尚未写成的婚书上。'),

  slip('horse','骑兵团唯一的马已晋升少校，全团军官须向它敬礼。军马署请准在马槽前铺一条阅兵毯。',
    ruling('批准铺毯','少校拒绝踩踏神皇的鹰徽，阅兵典礼因忠诚过甚而中止。',{faith:3,logistics:-2}),
    ruling('驳回，发干草','少校吃掉了整个仪仗队的花环。士兵们为它欢呼。',{military:3},{favor:{munitorum:-3}}),
    '少校在灰里留下蹄印。书记官按将令另行归档。'),

  slip('bread','舰队面包硬得足以充当压舱物。会计请准在「给养」与「舰体」两栏分别报销。',
    draw('批准两用',
      lot(3,'出港时两栏账目皆平。返航时舰长发现全船吃掉了半层甲板。',{logistics:3,military:-3}),
      lot(1,'烘焙师公开了祖传配方。火星以失传陶材专利重金购入。',{logistics:4},{favor:{mechanicus:4}})),
    ruling('驳回，照常切片','船员以每人一片的标准分领面包，面包依旧完好。',{faith:-2},{favor:{administratum:3}}),
    '面包没烧着。炉膛的保修期倒是到头了。'),

  slip('widow','总督遗孀因丈夫被制成宅邸门禁机仆，连续三次遭驳回丧偶登记。她请求门禁本人作证。',
    ruling('批准传唤','门禁答了一声「欢迎回家」。法庭准予她再听一次。',{stability:3,faith:-1}),
    ruling('驳回，照旧登记','丈夫恢复户主资格。每日探视时间仍由门禁规定。',{stability:-2},{favor:{mechanicus:3}}),
    '门锁响了一声。遗孀第一次没带钥匙就出了门。'),

  slip('rain','沙漠教区申请补发创世以来未曾领到的雨水。为便于清点，主教要求逐滴编号。',
    draw('批准补发',
      lot(4,'海军绕道放下半舱淡水。主教没数清，信徒已经喝完了。',{logistics:-3,stability:4}),
      lot(1,'教区大门贴着休沐告示。海军把雨卸在最近的签收点，盐场。',{logistics:-3,stability:-2})),
    ruling('驳回，凭云领雨','教区在天花板画了云。国教已派出鉴定真伪的使团。',{faith:-2},{favor:{administratum:3}}),
    '升起的烟被税官认作该星第一朵应税云。'),

  slip('queue','请批准朝圣队伍原地掉头，以解决队尾百年来从未向前移动的问题。队首的签名还要二十年才能送到。',
    ruling('批准掉头','末位老妇进门时抱着一只摇篮。她离家时是躺在里面的。',{faith:4,stability:-2}),
    ruling('驳回，就地朝拜','国教把门抬去队尾巡回展出，一律另收门票。',{logistics:2,faith:-2}),
    '队伍向炉门挪了一步。这是本世纪首次有据可查的进展。'),

  slip('silence','静默修女随行翻译以「终年无话可译」领取禁言津贴，现又因手势过多申请加班费。',
    ruling('批准补贴','翻译向你比了一段繁复的手势。会计将它登记为收据。',{logistics:-2},{favor:{custodes:4}}),
    ruling('驳回，书面申诉','一张白纸送抵议会。禁军认定其措辞极为严厉。',{faith:2},{favor:{custodes:-3}}),
    '值房保持了三分钟沉默，翻译在账上又添了一行。'),

  slip('boot','遗物库有两只同属左脚的圣靴，分藏两省。两省请准各自宣称圣人从未踏错一步。',
    draw('批准封圣靴',
      lot(5,'两条朝圣路都只需向左走。旅店生意十分兴隆。',{faith:3,logistics:2}),
      lot(2,'第三省抬出一双右靴。教义法庭要求先找到圣人的其余两条腿。',{faith:-3},{favor:{inquisition:-3}})),
    ruling('驳回，合库保管','修士们将靴尖相对摆放，称圣人正在省察自己。',{stability:2},{favor:{ecclesiarchy:-3}}),
    '两份灰烬各自踩出一行右脚脚印。'),

  slip('date','铸造世界一日长达九个泰拉年。工会申请在天黑前享用第二顿午餐。',
    ruling('批准加餐','技术神甫看着旧餐盘上长出的树，承认午休确已结束。',{logistics:-3,stability:4}),
    ruling('驳回，依日结算','工会同意照办，同时宣布本日尚未到开工时辰。',{logistics:-2},{favor:{mechanicus:-3}}),
    '炉火被登记为人造日落。全厂立刻下班。'),

  slip('tattoo','战团编年史官将阵亡兄弟的名字刺在背上。现背部已满，申请征用随行书记员的背面续写。',
    ruling('批准续卷','书记员获授装订绶带。两人从此并排进出圣堂。',{faith:3},{favor:{astartes:4,administratum:-3}}),
    ruling('驳回，改用羊皮','编年史官坚持亲自选羊。舰队获准延期开拔。',{military:-2},{favor:{administratum:3}}),
    '书记员如释重负，弯腰行礼时露出一行刚刺好的目录。'),

  slip('toll','海关扣下一具行商浪人的冷冻遗体。因它上次入境时尚且活着，海关请按加工品追加关税。',
    draw('批准追税',
      lot(3,'继承人照额缴税，把父亲列入本季的进口奢侈品。',{logistics:3,faith:-2}),
      lot(1,'行商浪人解冻后出示免税特许状，要求赔偿错过的两个世纪。',{logistics:-4},{favor:{administratum:-3}})),
    ruling('驳回，原样放行','港口为亡者鸣笛。棺盖里传来一声很有礼貌的回笛。',{stability:2},{gazeDelta:{tzeentch:2}}),
    '海关仅退回了骨灰盒的包装税。'),

  slip('sleep','星语庭申请采购一批没有梦的枕头。现用枕头每晚都在未经许可的频段播送院长的童年。',
    ruling('批准换枕','广播停了。院长年迈的母亲打来星语，请求再播一遍。',{logistics:-3,faith:2},{corruptionDelta:-2}),
    ruling('驳回，改为公播','院长的童年获选本月最佳布道。你在梦里收到了下月节目单。',{faith:3},{corruptionDelta:2,personalFlags:['personal_redtape2_dreamer']}),
    '烟囱里传出摇篮曲。值夜抄写员整齐地睡着了。'),

  slip('ink','忏悔所申请购入遇真话便褪色的墨水，以节省誊录无罪者证词的工时。',
    draw('批准试用',
      lot(3,'试用报告一片空白。验收员称这足以证明货真价实。',{logistics:-2},{favor:{inquisition:4}}),
      lot(1,'纸上只剩一句「本人自愿」。法务部连夜封存了整座忏悔所。',{faith:-3,stability:-2},{worldFlags:['world_redtape2_confessions']})),
    ruling('驳回，保留原笔','告解师照旧记下每一个字，连停顿也按字收费。',{logistics:2,faith:-2}),
    '纸烧尽后，供词还在半空里停了片刻。'),

  slip('moon','领航院为避免海图重名，申请将第九颗「圣母之泪」改称「圣母之泪后附勘误」。',
    ruling('批准更名','勘误长于星图。第九颗卫星现在印在封底。',{logistics:-2},{favor:{administratum:4}}),
    ruling('驳回，按大小排','九位主教同时宣称本地圣母哭得最为虔诚。',{faith:2,stability:-2}),
    '火星观测站将飘来的亮点编为第十颗。'),

  slip('stairsaint','升降机机魂每经圣堂必停下祷告。急救修会申请让重伤者享有不下轿厢的特赦。',
    ruling('批准特赦','第一位活着到达病房的伤员被要求作证，升降机确已虔诚祷告。',{military:3},{favor:{ecclesiarchy:-3}}),
    ruling('驳回，照例停靠','修会把手术室搬进轿厢。机魂申请领取医师津贴。',{faith:2,logistics:-3}),
    '修女把炉灰抹在门上，将整座轿厢祝圣为流动小堂。'),

  slip('stamp','公文焚化炉请求颁发独立印玺。按其吞吐卷宗的数目，炉子早已超过三位在任大臣。',
    draw('批准授印',
      lot(4,'炉门每合一次就盖一次章。内政部首次在下班前办完了昨日的事。',{stability:3},{favor:{administratum:3,custodes:-3},worldFlags:['world_redtape2_furnace']}),
      lot(1,'炉子签发了自己的退休令。三位大臣争相递补炉膛的空缺。',{stability:-3,faith:-2},{favor:{custodes:-4}})),
    ruling('驳回，记功一次','炉子领到羊皮奖状并当场履行了职责。',{faith:2},{favor:{administratum:-2}}),
    '本案已由申请人亲自受理。')
];
