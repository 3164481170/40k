export const GLOBAL_EDICTS = [
  {id:'tithe', favor:{administratum:6,custodes:-6}, icon:'coins', title:'提高星域什一税率', cooldown:2, effects:{logistics:18, stability:-10},
    text:'将来年的贡赋提前至今日。至于来年，自有神皇裁断。'},
  {id:'fleet', favor:{munitorum:7,astartes:8}, icon:'ship', title:'黑衣舰队大征召', cooldown:3, effects:{military:18, stability:-8, logistics:-4},
    text:'征发各港青壮登舰。凡登舰者，其余生皆归王座。'},
  {id:'purity', favor:{inquisition:8,grey_knights:8}, icon:'cross', title:'审判庭净化令', cooldown:3, effects:{stability:16, military:-8, faith:3},
    text:'授予审判官越级执法权。让每一扇紧闭的门后都响起忏悔。'},
  {id:'forge', favor:{mechanicus:8,ecclesiarchy:-6}, icon:'gear', title:'机械教铸造超载', cooldown:4, effects:{military:21, logistics:-10, faith:-4},
    text:'免除熔炉的休眠圣时，以机魂的哀鸣换取舰队的重生。'},
  {id:'crusade', favor:{ecclesiarchy:7,custodes:6}, icon:'book', title:'国教全境圣战宣讲', cooldown:2, effects:{faith:18, logistics:-9},
    text:'所有公用频段改播圣战祷文，直至最后一名怀疑者屈膝。'},
  {id:'vault', favor:{administratum:-6,custodes:-9}, icon:'vault', title:'启动远古静滞粮仓', cooldown:4, effects:{logistics:16, stability:6, faith:-12},
    text:'破除万年封印，取用先祖留给末日的储粮。切勿询问其成分。'},
  {id:'shadow_order', icon:'seal', title:'刺客庭肃清政敌令', cooldown:3,
    effects:{stability:13,faith:-6}, favor:{assassinorum:15,custodes:-10,inquisition:-5},
    text:'将政敌的姓名交给刺客庭。明日议会将空出几个席位。暗影掌控度超过 80 时，下一份名单上将有你的名字。'}
];
