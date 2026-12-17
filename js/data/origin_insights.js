import { influence } from './factions.js';

// 先看特定卷宗，再看通讯者，最后看来文。选项、结算与暗中真伪均不参与匹配。
const on=(eventId,text)=>({eventId,text});
const from=(factionTag,text)=>({factionTag,text});
const about=(words,text)=>({keywords:words.split(' '),text});

export const ORIGIN_INSIGHTS={
  guard:[
    on('forge_evt_ranks','我带过全须全尾回营的团。那天我们根本没出营。'),
    on('forge_evt_ice','冬营里最难从死人手上取下来的，往往是他的差事。'),
    on('forge_evt_flank','观察哨教炮手认旗，倒省了敌人教咱们认坟。'),
    on('crusade_evt_commissar','行刑队领的是实弹。想知道他们怕谁，数数退库的空壳。'),
    on('crusade_evt_trench','工兵的图上从不标胜利。他们只标哪里还能埋人。'),
    from('astartes','战团按连队报损。换成我的兵，得把那一行写满整座纪念堂。'),
    about('军粮 口粮 饥馑','粮秣官肯用人头作单位时，炊事班往往已经磨好了刀。'),
    about('阵亡 抚恤 伤兵','我习惯先看担架队的名册。那上头最早看得出败相。')
  ],
  church:[
    on('forge_evt_chorus','我替垂死的人念过这节经。唱到恩典时，他们该能喘口气。'),
    on('forge_evt_pardon','帝国有无数尊圣像。赦罪的时候，听告解的却只有一位。'),
    on('forge_evt_breath','在无舌者的修院，敲钟也算祈祷。我曾在那里学过沉默。'),
    on('crusade_evt_bones','辨认圣徒须传唤证人。辨认遗骨，最好去找替她洗衣的女人。'),
    on('warp_evt_penitents','我见过太多苦修者。有人恨自己的罪，有人舍不得那根鞭子。'),
    from('ecclesiarchy','封圣的文书比捷报来得还快。圣座早有人备好了墨。'),
    about('朝圣 香客 巡礼','香客动身前就付了归葬费。活着回来，教区反要赔本。'),
    about('圣歌 唱诗 祷文','异端最爱沿用古老的曲调，好让会众在听清词句前就开口。')
  ],
  mars:[
    on('forge_evt_kiln','炉膛也要进食。我没见过凭铅封就能喂饱的机魂。'),
    on('forge_evt_shift','下层的交接铃总比上层迟一拍。我曾把耳朵贴在那种岩壁上。'),
    on('forge_evt_lenses','赞美欧姆尼赛亚，连玻璃破碎的次序都有人想编成标准。'),
    on('shard','奉命旁观的机魂也会留下记录。得先找到接地的那根线。'),
    on('daily_evt_decade','安抚仪式里最漫长的一节，通常用来等替换零件。'),
    from('mechanicus','贤者肯把研究写在纸上，十有八九已经删去了最要紧的线路。'),
    about('机仆 伺服','额叶切除以后若还会抱怨，就该先翻保养日志了。'),
    about('铸造 反应堆 熔炉','账面损耗可以重抄。炉壁上那一道道冷却纹可不好刮。')
  ],
  admin:[
    on('forge_evt_grain','粮袋可以长虫，提单却从不减重。老同僚的手艺还在。'),
    on('forge_evt_widows','当年我替婚籍处刻过章。他们从不替新郎报销棺木。'),
    on('ledger','删去一颗行星只费一刀。让它重新存在，得有全体死者联署。'),
    on('harvest','按吨和按人分两册时，先看看粮车回程装些什么。'),
    on('daily_evt_mill','投料单最怕有人识字。厂方历来只准点名官进过学堂。'),
    on('bureau_evt_candles','在军需表上，蜡烛和口粮的确都按可供几夜填写。'),
    about('什一税 税吏 税款','查税时先数运费的收据。被藏起来的货也得付脚钱。'),
    about('积压 书吏 公文','旧卷被誊得越干净，我越惦记装订线里夹着的废纸。')
  ],
  ordo:[
    on('forge_evt_seal','当铺最守信用。抵押人的指印会比他的家谱保存得更久。'),
    on('forge_evt_witness','我给证人取过许多假名。取名那一刻，他们通常已不能写字。'),
    on('forge_evt_reverse','受审的人突然让我先开口，想必供词早已写到末页。'),
    on('bureau_evt_vigil','禁军既然摘了名牌，门外的卫士就已经改了对我的称谓。'),
    on('crusade_evt_seizure','手印按在哪里很要紧。按在空白处的人，往往最后才识得自己的罪。'),
    from('inquisition','同僚肯让我过目他的裁决，多半还缺一个共同署名的人。'),
    about('异端 教派 邪教','我审过的教徒都熟读圣典。倒背如流的那些，得让他们正着念。'),
    about('刺客 替身 密令','密令若有两份副本，收第二份的人通常奉命埋掉第一位。')
  ],
  navy:[
    on('forge_evt_light','舰队还保留着除役前的钟声。海盗也有一副好耳朵。'),
    on('forge_evt_reef','隔着真空能传来的声音，得先找到一块两边都摸得到的铁。'),
    on('forge_evt_keel','舰名归洗礼官管。龙骨归轮机长管，他们记的岁数往往不同。'),
    on('crusade_evt_oxygen','轮机舱总在最后换气。舰桥上的人闻见焦味时，火早就灭了。'),
    on('throne_evt_blind','领航员看不见星炬时，我宁愿先听听囚舱里谁睡得最香。'),
    from('astartes','战团索要运力时喜欢报吨位。随舰的凡人得自己找床铺。'),
    about('护航 舰队 舰长','我数船从来先数拖船。能开出去的，未必都能自己回来。'),
    about('航道 星港 船坞','港务官可以注销船籍。泊位上的系缆柱还记得它的吃水。')
  ]
};

export function insightFor(lord,event) {
  const copy=event.source+' '+event.title+' '+event.text;
  const tag=event.legendCharacter?.factionTag;
  return ORIGIN_INSIGHTS[lord.origin]?.find(r=>r.eventId===event.eventId ||
    (r.factionTag && r.factionTag===tag) || r.keywords?.some(k=>copy.includes(k)))?.text;
}

export function clueFor({lord,empire},{clueCheck:c,clueHint}) {
  if(!c) return;
  if(c.origins?.includes(lord.origin) || c.relics?.some(id=>lord.equippedRelics.includes(id)) ||
    Object.entries(c.favor??{}).some(([id,min])=>influence(empire,id)>=min))
    return clueHint || '内务审校存疑';
}
