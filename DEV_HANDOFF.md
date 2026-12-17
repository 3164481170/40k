# 神圣泰拉 · 高领主沉思者终端 V1.7 · Milestone 12 假电报、内行直觉与面圣质询

## 启动和验证

在项目根目录运行 `python3 -m http.server 3000`，访问 http://localhost:3000/ 。浏览器按 ES 模块加载，无需打包、安装依赖或外部素材服务。不要直接双击 HTML。

- 使用 Node 24 执行 `node --test`。也可直接执行 `node --test --test-isolation=none` 查看 90 组断言结果。
- 语法检查用 `for f in js/*.js js/data/*.js js/data/packs/*.js scripts/*.mjs tests/*.mjs; do node --check "$f" || exit; done`。
- 浏览器回归覆盖 320、390、768、900、1360 px。用旧版第 4 季度存档触发死亡，刷新后候选人应保持不变，殉职录只有一条。选人跨年后，应先收到已到期追报。验证销毁按钮的返回与确认分支，重置后第一季四项全为 50。
- 页面由 `index.html` 与 `css/terminal.css` 控制。低于 900 px 切换到单列。公文、政令与编年史在 `js/ui.js`，顶部身份、候选人和殉职录在 `js/lineage.js`。图标与插画分别在 `js/icons.js`、`js/engraving.js`。

## 双层状态与存档

`js/engine.js` 不依赖 DOM。newGame 创建状态。decide、expedite、enact、advance、succeed 原地修改状态，以布尔值报告是否执行。各入口的最后一个参数可注入取值区间 [0,1) 的随机函数。

| 层级 | 字段 | 生命周期 |
| --- | --- | --- |
| empire | turn、worldFlags、delayedQueue、deferredQueue、cooldowns、log、deadLordsHistory、council、organs、backlog、world_bureaucracy_rot、summons、backlash、segmentums、reinforced、pendingReports、throneStability、expeditions、exterminatus、triggeredSynergyIds、synergyTurns、eventHistory、flagOrigins | 跨领主延续，只有硬重置清除 |
| lord | name、origin、stats、reignQuarters、personalFlags、seenBaseEventIds、loyalty、corruption、warpGaze、scandalQuarters、equippedRelics、warpQuarters | 继任时整体替换。origin 是出身模板 ID，stats 为当前四维数值 |
| 根级流程 | version、files、routines、orders、edict、ending、candidates、heirRelics、lastDecision、unlockedRelicIds、archive | 保存本季重大公文、加送的质询、两份速批、批复、所用政令以及待继任现场。ending 为 null、崩溃维度、patriarch、frontline、treason、fallen_ 加神名键、ruin 或 night |

- turn 是唯一的绝对季度计数，从 0 起算。date(turn) 推导年、季，避免跨年时重复计时。reignQuarters 从 1 起算，含就任季和殉职季。
- 同源 localStorage 沿用键 `terra.cogitator.v1`，内容升级至 `version:7`。V1 无版本号旧档首次载入时，flags 全部转入 worldFlags，queue 转入 delayedQueue，recent 剔除追报后转入 seenBaseEventIds。保留旧数值、批复、冷却和已有日志，随机补齐首任姓名、出身，在位时长取 turn+1。旧版没有记录的私交不推断。旧死亡档补记一次殉职并生成三名候选人。然后与 version 2 一样补齐默认议会、机构、积压与速批。旧档当前领主不追溯出身修正，不改变已抽重大公文、旧候选或追报。version 3 旧档在此基础上补齐新任领主心理默认值，不追溯旧决定。version 4 补入五域默认值、空回执队列与增援额度。按 eventId 更新当季与历史传奇署名及禁军终幕改称的选项，保留原有决定和追报进度。version 5 补入王座 80、空的远征队与供奉槽、独立图鉴，不追扣过去季度的王座损耗。version 6 升级时新建档案馆并追溯可核实的成就。渲染后覆盖原槽位。
- 新版本不再截断 80 季以前的日志。浏览器禁止存储或容量用尽时会提示无法存档，当前页面仍可继续游玩。跨设备迁移使用档案馆数据晶板，设备间无自动同步。修改选项顺序、事件 ID 或出身 ID 时需显式迁移旧档。
- `js/data/edicts.js` 现有十二项政令，包括 shadow_order、三项净化政令与两项王座政令。每季最多一条，冷却计入颁布当季，按全局季度计算。继任不取消冷却。

## 陨落与继任

1. 决策先应用数值、两类标记和追报，先检查王座熄灭和太阳星域覆灭，再检查直接殉职、堕落、叛国，再按 logistics、stability、military、faith 顺序选出首个归零维度。致死批示也能触发连锁。死亡立即禁止普通操作，不发季度被动。
2. fall 取 `js/data/endings.js` 的 title、cause、epitaph，连同姓名、职衔、在位时长、死亡季度和维度快照追加至 deadLordsHistory。编年史记录当季已批命令和殉职。已送达但未批的追报按原 due 重新入队，未批常规公文随任期结束作废。
3. 死亡页从已保存的 candidates 渲染，读档不再调用 fall。succeed 接收从 0 起算的候选人下标，换人后仅推进一季，重建本季公文，写入就任日志。顶部销毁按钮与覆灭页重开共用确认框，确认后调用 newGame 覆盖时间线。
4. 每季先置入到期的远征战报、禁军与刺客庭强制公文，返还延议卷，再处理到期的联动急令和普通追报，各自按 due 升序，同名或超额者留队。第七季起有机会从空位中抽一份主危机。常规与高危公文按条件从未抽记录中选取，用尽后分别保留最近 12 份与 4 份再洗牌，继任时整副牌重洗。请维持至少 15 个无条件常规事件。files 每项含 eventId 和零基 choice，未批为 null，已延议为 deferred，追报另携原到期季度 due。

## 出身配置

在 `js/data/origins.js` 的 ORIGINS 增加模板。现有 guard、church、mars、admin、ordo、navy。候选人姓名由 given 和 houses 拼接，同组内姓名、出身均不重复。首任随机出身，初值固定 50。继任按 BASELINE 38 加各项 modifiers 计算，界面同时展示结果和修正。例子如下。

```json
{"id":"guard","title":"星界军元帅","icon":"military","trait":"铁血征募","bonus":"military",
 "ties":{"munitorum":12,"administratum":-8,"astartes":12,"assassinorum":-8},
 "modifiers":{"logistics":-4,"stability":2,"military":12,"faith":-2}}
```

id 必须唯一且稳定。icon 对应 js/icons.js 中的图标。四项修正均需填写，初值应在 1–100。trait 是被动名，bonus 指向一个支柱键。成功盖印时该项 +1，上限 100，第四季度随后进行年度评估。任命、刷新和死亡不会额外发放。

## 事件结构

`js/data/events.js` 的 file、order、defer 仅用于简写。BASE_EVENTS 与 CHAIN_EVENTS 导出的元素均为可 JSON 序列化对象。以下为常规公文实例。

```json
{
  "eventId": "shard",
  "source": "火星机械教",
  "title": "失落的 STC 碎片",
  "text": "下巢矿工掘出一枚仍在运转的标准建造模板碎片。两支贤者会众已为其归属互判对方犯下技术异端。铸造总监请准秘密试机，唯欧姆尼赛亚可旁观。",
  "choices": [
    {
      "label": "准许密试，封存记录",
      "effects": {"military": 13, "faith": -8},
      "worldFlags": ["trial"],
      "personalFlags": ["mars_favor"],
      "loyaltyDelta": -7, "corruptionDelta": 8, "gazeDelta": {"tzeentch": 5},
      "triggerAfter": {"eventId": "tomb", "delayTurns": 2}
    },
    {"label": "移交审判庭圣物库", "effects": {"faith": 9, "logistics": -10}, "favor": {"inquisition":8, "mechanicus":-7}}
  ]
}
```

- eventId 在两库间唯一。choices 通常有 2–3 项，亚空间追报含 4 项。effects 使用四维键和带符号整数，省略项不变。
- 常规事件可带 `"requiredWorldFlags":["grain_taken"]` 与 `"conditions":{"logistics":{"min":0,"max":30}}`。所有条件同时满足才可抽取，范围含两端。audit 和 debt 分别演示这两种门槛。
- 选项的 worldFlags 和 personalFlags 均为去重字符串数组。世界变局进入前者，派系私交、个人病症等进入后者。requiredWorldFlags、requiredPersonalFlags 各自只查询对应作用域，所有标记与数值条件同时成立才能抽取。triggerAfter 指向连锁库，delayTurns 是正整数，入队保存 eventId、绝对季度 due 和 causalOrigin。连锁事件只能由队列送达，可再次触发下一环。

## V1 / V2 已占用标识

常规 eventId 共 24 个，含下表四个起点及 shadow、lock、muster、waaagh、strike、beacon、storm、saint、fuel、plague、mutiny、ledger、relic、pirate、water、march、audit、audience、dowry、debt。下表列全 8 个连锁 eventId 及 12 个世界标记。第一环由起点首项触发，第二环的延迟与旗标按选项顺序对应。

| 起点 | 首次延迟及事件 | 首次 flag | 再次延迟及事件 | 第二次 flag |
| --- | --- | --- | --- | --- |
| harvest | 3 季 brood | grain_taken | 1 / 2 季 refugees | evacuated / scorched |
| shard | 2 季 tomb | trial | 2 / 1 季 cipher | data_saved / mars_accused |
| choir | 2 季 echo | choir_kept | 2 / 1 季 bells | prophecy / purged |
| house | 3 季 ransom | charter | 2 / 1 季 pilots | paid / revoked |

个人标记共两个。shard 首项写入 mars_favor，解锁 audience。house 首项写入 navigator_patron，解锁 dowry。个人标记随继任清除，关联的世界标记和已经入队的追报保留。

## 扩展包自动注册

全库共 280 份，含 180 份主池公文、53 份延迟追报、12 份强制公文（含 8 份面圣质询）和 35 份日常速批。浏览器使用已提交的静态模块清单，无需在部署主机上安装 Node。

1. 在 `js/data/packs/` 新建符合 `pack_[a-z0-9_]+.js` 的 ES 模块。可分别导出 BASE_EVENTS、CHAIN_EVENTS、INTERVENTIONS、ROUTINE_EVENTS 数组，空类别可省略。可另导出 FOLLOW_UPS 挂载质询。扩展包只依赖共享数据或工具，避免反向导入 events.js 或 engine.js。
2. 开发时运行 `node scripts/register-packs.mjs --watch`，新增、删除或改名时会按文件名自动重建 `js/data/pack-registry.js`。也可运行 `node scripts/register-packs.mjs` 一次性扫描。只改已注册文件内容不需要生成。原生浏览器模块无法直接枚举服务器目录。
3. `js/data/events.js` 按类别合并原库与注册包，对四类事件进行全局 ID 去重检查。强制公文的入口包括 `js/bureau.js` 的 mandatory 与 `js/expeditions.js` 的 arrivals。触发追报用 triggerAfter，目标必须在 CHAIN_EVENTS。扩展包普通选项的四维和好感单项变动均在 −12 至 +15 内。
4. 运行 `node scripts/register-packs.mjs --check` 与 `node --test`，提交扩展包及生成的注册清单。为旧存档保留已发布的 ID 与选项顺序。

## 常驻议会与特权机构

`js/data/factions.js` 维护名称、图标、派别与支援选项。`js/bureau.js` 处理数值、调度、门槛与速批抽取。`js/office-ui.js` 负责面板、机构标签、关系提示与积压预告。

两组状态均位于 empire，初始各 50，范围 0–100。首任没有出身修正。succeed 在换季前将出身模板 ties 的增量叠加到已有关系上，每层一项母派系 +12、一项宿敌 −8。候选人卡显示四项变化。读档不再次应用。

| 字段 | 含义与可用能力 |
| --- | --- |
| council.administratum | 内政与导航联盟，65 可统一页边距 |
| council.munitorum | 帝国军务部，65 可追认胜利 |
| council.mechanicus | 火星机械神教，65 可调用备用机组 |
| council.ecclesiarchy | 帝国国教，65 可特赦朝圣者 |
| council.inquisition | 异端审判庭，65 可封存议案 |
| organs.custodes | 禁军皇宫戒备度低于 15，下季强插 vigil |
| organs.astartes | 战团响应度达到 65 可在战线危机请求空降。军力 +12、稳固 +6，战团 −12、军务 +4 |
| organs.grey_knights | 泰坦圣殿默契达到 40 可驱魔。信仰 +15、见证者清洗使稳固 −12，灰骑士 −10、审判 +5 |
| organs.assassinorum | 暗影掌控度超过 80，下季强插 blacklist。shadow_order 冷却 3 季，掌控度 +15、禁军 −10、审判 −5、稳固 +13、信仰 −6 |

- 选项和政令用 `favor` 数值映射改变关系。重大公文选项用 `requires` 指定最低好感，所有门槛必须同时满足。界面和引擎独立校验。普通选项可用 `backlog` 调整积压。
- 选项的 `sect` 写入 `world_bureau_` 加标签名的世界标记，后续通过 requiredWorldFlags 解锁。各派系可同时支持，跨继任保留。
- summons 与 backlash 布尔值锁定越线后的下季传票，当季恢复也不会取消。若下季开始仍在危险区也会强插。两者排在到期返航战报之后，优先于普通追报，普通追报按原 due 排队，满额追报不丢弃。未批强制公文在换届后重发。

## 积压与焚毁

- 每季另抽两份不重复的 routines，排除上一季的两份。每项存 eventId 和 choice，调用 `expedite(s,id,index)` 即时批复，不消耗政令。忽略速批不阻止盖印。速批写入 orders，随季度或死亡归档。
- backlog 初值 20，限制在 0–100。批准拨款 −7、驳回 −4、焚毁 −15。每份未批在盖印或中途殉职时 +9，叠加时代与圣物修正。盖印结算后若大于 80，纳垢注视 +5，先扣四项支柱各 3，归零立即殉职，不重复加积压。幸存者再获出身被动。继任保留积压。
- 隐藏整数 `empire.world_bureaucracy_rot` 不是布尔标记。每焚毁一份累加 1，在第 1、4、7……次焚毁时将 ash 安排至三季后。腐败计数和队列随帝国延续。

## Milestone 3 标识清单

下表所有后缀均须加前缀 `bureau_evt_`，共 42 个新增 ID。

| 类别 | 全部后缀 |
| --- | --- |
| 普通常规 | starch、audit、margin、servitors、candles、seal、ink、skull、queue、boots、choirmaster、sausage、stamp、lift、titheboat、copies、veto、ration、vaults、clock |
| 子派系专属 | bell、specimen、confession、abacus、clone |
| 延迟追报 | pensions、auction、wax、ash、soot |
| 强制公文 | vigil、blacklist |
| 速批 | quill、soap、cup、chair、receipt、dust、paper、bellrope、calendar、permit |

| 写入来源 | 新标记 | 解锁或后果 |
| --- | --- | --- |
| starch 首项 | world_bureau_pensions | 2 季后 pensions |
| audit 首项 | world_bureau_auction | 3 季后 auction |
| candles 首项 | world_bureau_wax | 2 季后 wax |
| ash 次项 | world_bureau_soot | 2 季后 soot |
| malleus 恶魔庭 | world_bureau_malleus | bell |
| xenos 异形庭 | world_bureau_xenos | specimen |
| hereticus 异端庭 | world_bureau_hereticus | confession |
| orthodox 机械教正统派 | world_bureau_orthodox | abacus |
| cawl 机械教激进考尔派 | world_bureau_cawl | clone |
| skull 首项 | personal_bureau_skull | 记录私人颅骨任命，继任清除 |

## Milestone 4 · 泰拉忠诚与亚空间

`js/warp.js` 负责初始化、数值截断、选项门槛和特殊死亡判定。`js/engine.js` 在公文、速批、政令与季度损失结算时复用 apply。随继任调用 appoint 和 mind 创建新的心理状态，上一任的追报按原规则留在帝国队列。

| 个人字段 | 初值 | 规则 |
| --- | --- | --- |
| lord.loyalty | 75 | 0–100 整数，≤10 时叛国处决 |
| lord.corruption | 0 | 0–100 整数，≥60 出现暗紫扫描线，≥90 彻底堕落 |
| lord.warpGaze | 四项均为 0 | khorne 恐虐、tzeentch 奸奇、nurgle 纳垢、slaanesh 色孽各自 0–100。每项 ≥40 时边缘出现对应低语，多项轮播 |
| lord.scandalQuarters | 0 | 整数 0–3，仅紧接堕落者上任的领主从 3 开始，每次盖印减少 1 |

`js/warp-ui.js` 渲染个人铭牌、注视详情、门槛与代价。点击铭牌进度条查看四神数值。窄屏低语占独立一行，不拦截点击。系统偏好减少动态效果时关闭扫描动画，仅展示首条低语。

### 选项与政令字段

```json
{
  "label": "把欢呼声铸成军团",
  "effects": {"military": 15, "stability": 10},
  "minCorruption": 25,
  "loyaltyDelta": -6,
  "corruptionDelta": 22,
  "gazeDelta": {"khorne": 26},
  "personalFlags": ["personal_warp_khorne"]
}
```

- loyaltyDelta、corruptionDelta 是有符号整数。gazeDelta 可包含一个或多个神名键。省略的增量视为零。先应用所有变化，再选最高注视归属。
- minCorruption 仅配置在禁忌选项上。低于阈值不生成按钮，decide 也拒绝结算。保留原始 choice 下标。pack_warp 的 12 项低语无普通资源或派系成本，每项忠诚 −6、腐化 +22、对应注视 +26。每神下表前两项公文门槛 25，第三项 35。
- 追报中的 crisisGod 要求腐化 ≥40 或对应神明注视 ≥40。灰骑士另需 grey_knights ≥40，执行见证者清洗后稳固 −12、信仰 +15、默契 −10、审判 +5、腐化 −18、忠诚 +5。恶魔庭另需 needsMalleus 对应的既有 world_bureau_malleus 标记，执行后稳固 −10、信仰 +9、审判 −10、腐化 −15、忠诚 +7。两条常规处置不设门槛。
- 禁军质询中拒绝配合会扣 20 忠诚。shadow_order 每次扣 12 忠诚并增加 5 腐化。灭绝令和镇压、权谋和激进试机、隐瞒疫病和积压、奢侈税和狂热苦修分别增进四神注视。净化不会自动清除注视。

### 特殊死亡与继任

同一决策多项越线时依次判定彻底堕落、叛国、原四维崩溃。注视并列按 khorne、tzeentch、nurgle、slaanesh 顺序取首项。存档校验与即时结算采用同一心理判定。文案位于 js/data/endings.js。

- treason 对应泰拉叛国者处决。继任时把 custodes 与 inquisition 各 −10 和原出身 ties 合并，再限制到 0–100。刷新不会重复收取。
- fallen_khorne、fallen_tzeentch、fallen_nurgle、fallen_slaanesh 分别对应四种宿主或降临结局。殉职录和该次死亡日志使用「已抹除的不可言说叛徒」。world_warp_scandal 永久记录丑闻。只有紧接堕落者的下一任承担前三季每次盖印稳固 −3，和积压损失合并结算后再发出身被动。提前殉职时剩余惩罚不顺延，若再次堕落则开启新的三季。

### pack_warp 标识与追报

已通过注册脚本加入 js/data/pack-registry.js。下表列全 24 个常规 ID、4 个追报 ID。每行首份公文的第二项选择产生对应追报，并写入表内世界标记。

| 神明 | 常规 eventId | 延迟及追报 eventId | 世界标记 | 接受低语的个人标记 |
| --- | --- | --- | --- | --- |
| 恐虐 | warp_evt_arena、warp_evt_frenzy、warp_evt_brass、warp_evt_edict、warp_evt_count、warp_evt_silence | 2 季 warp_evt_drums | world_warp_drums | personal_warp_khorne |
| 奸奇 | warp_evt_prophets、warp_evt_box、warp_evt_quill、warp_evt_map、warp_evt_library、warp_evt_mirror | 3 季 warp_evt_verdict | world_warp_verdict | personal_warp_tzeentch |
| 纳垢 | warp_evt_fever、warp_evt_cargo、warp_evt_hospice、warp_evt_flies、warp_evt_garden、warp_evt_ink | 2 季 warp_evt_orchard | world_warp_orchard | personal_warp_nurgle |
| 色孽 | warp_evt_salon、warp_evt_penitents、warp_evt_velvet、warp_evt_music、warp_evt_perfume、warp_evt_portrait | 3 季 warp_evt_encore | world_warp_encore | personal_warp_slaanesh |

另有堕落世界标记 world_warp_scandal。沿用旧版派别标记 world_bureau_malleus 与 world_bureau_orthodox、world_bureau_cawl、world_bureau_hereticus，不另建同义标记。

### 净化政令

| id | 名称 | 冷却 | 效果和代价 |
| --- | --- | --- | --- |
| warp_binding | 泰坦圣殿灵魂绑定仪式 | 4 季 | 腐化 −35、稳固 −15、灰骑士 −18 |
| warp_memory | 审判庭记忆清洗 | 3 季 | 腐化 −25、稳固 −10、审判 −15、内政 −10 |
| warp_penance | 国教苦修鞭笞日 | 2 季 | 腐化 −18、忠诚 +6、稳固 −12、国教 −12、色孽注视 +4 |

### 回归验证

运行 `node tests/warp.test.mjs` 检查 7 组亚空间专项用例。浏览器验证腐化 24/25 时的低语可见性、40 注视、60 扫描线、净化代价、堕落和叛国页面刷新、殉职录除名及换届重置。首任与继任、活档与死亡档都应保留原季度和未结追报。

## Milestone 5 · 第四十一千年的传奇

`js/data/packs/pack_legends.js` 在静态注册表中加载。六条人物线各含四幕，共 24 份直连公文。另有 4 份独立边境事件。每个开篇与独立事件进入 BASE_EVENTS，二至四幕进入 CHAIN_EVENTS。全库数量见扩展包自动注册章节，存档版本见双层状态与存档章节。

### 人物铭牌与日志

传奇公文在原有字段外增加以下数据。legendCharacter 可独立使用，phase 为四幕剧情的进度序号。

```json
{
  "legendCharacter": {
    "name": "贝利撒留·考尔",
    "title": "火星大贤者 · 帝国摄政首席技师",
    "factionTag": "mechanicus"
  },
  "phase": 1
}
```

- name 为人物名，title 为机构与职衔，factionTag 用作纹章选择键。已知派系复用 FACTIONS 的图标，外部势力 xenos 等使用印玺。该字段不直接增减好感。无 legendCharacter 时保持普通公文外观。
- js/ui.js 在公文展开与收起时均显示「最高机密 · 传奇人物加密直连」铭牌、人物姓名和阶段。已批选项按原下标显示。
- decide 将对应记录快照写入 orders。新结构为 `{kind:'legend',eventId,name,title,decision}`，其中 title 是公文标题，decision 是当时的选项文字。盖印或殉职时一同写入 empire.log。history() 用 textContent 高亮人物与决定，并兼容旧的字符串记录。断联时署名与决定延后一季送达。
- 接入新线时调用 `arc(key, legendCharacter, delays, receipt, replies, stages)`。delays 按顺序给出前三次批复到下一幕的季度差。第一幕所有选项写入 opened 标记，excludedWorldFlags 阻止洗牌和换届后重启。首项另写入 receipt 对应的世界标记，第二幕 reply 按 flag 选择 yes/no 文案，终幕第三项通过 requiresWorldFlag 读取同一凭据，legacyHint 解释所需条件。其他选项不依赖此凭据。
- 前三幕每个选项都通过 triggerAfter 推进下一幕。终幕只写入 closed 标记。世界标记和 delayedQueue 由帝国继承。已经送到但尚未签批的追报按原 due 退回队列。未签批的首幕尚未开线，换届后可以再次抽取。
- 所有非终幕选项的四维、派系、忠诚与腐化单项变动均在 −12 至 +15。第四幕允许 −20 至 +22。禁军线第四幕若驱逐禁军统帅，summonCustodes 会直接置位 empire.summons，即使戒备度未低于 15 也会在下季收到禁军质询。

### 全部新增 ID 与标记

| 人物与线路 | 依序四个 eventId | 三次延迟（季） |
| --- | --- | --- |
| 贝利撒留·考尔 / 原铸计划与黑石禁术 | legend_evt_forge_1、legend_evt_forge_2、legend_evt_forge_3、legend_evt_forge_4 | 2、1、2 |
| 无尽者塔拉辛 / 索勒姆纳斯的礼貌交易 | legend_evt_escrow_1、legend_evt_escrow_2、legend_evt_escrow_3、legend_evt_escrow_4 | 1、2、2 |
| 审判官克里普特曼 / 利维坦焦土防线 | legend_evt_hunger_1、legend_evt_hunger_2、legend_evt_hunger_3、legend_evt_hunger_4 | 1、1、2 |
| 活圣人塞勒斯汀 / 亚空间风暴中的金翼神迹 | legend_evt_beacon_1、legend_evt_beacon_2、legend_evt_beacon_3、legend_evt_beacon_4 | 2、1、1 |
| 指挥官但丁 / 帝国暗面的血色求援 | legend_evt_convoy_1、legend_evt_convoy_2、legend_evt_convoy_3、legend_evt_convoy_4 | 1、2、1 |
| 图拉真·瓦罗里斯 / 皇宫阴影中的血色游戏 | legend_evt_vigil_1、legend_evt_vigil_2、legend_evt_vigil_3、legend_evt_vigil_4 | 1、1、2 |

独立事件分别为科摩罗劫掠 legend_evt_raiders、跨星域绿潮 legend_evt_green、水氏族外交 legend_evt_water 和泰拉下巢渗透 legend_evt_cellar。无固定追报，沿用常规洗牌。

| 线路 | 开篇已签 | 首项凭据 | 终局已签 |
| --- | --- | --- | --- |
| forge | world_legend_forge_opened | world_legend_ledger | world_legend_forge_closed |
| escrow | world_legend_escrow_opened | world_legend_writ | world_legend_escrow_closed |
| hunger | world_legend_hunger_opened | world_legend_seeds | world_legend_hunger_closed |
| beacon | world_legend_beacon_opened | world_legend_lens | world_legend_beacon_closed |
| convoy | world_legend_convoy_opened | world_legend_hulls | world_legend_convoy_closed |
| vigil | world_legend_vigil_opened | world_legend_roll | world_legend_vigil_closed |

三项禁忌低语各增腐化 15、对应注视 15，忠诚 −8。个人标记在继任时清除，已排定的下一幕不受影响。

| 来源 | 腐化门槛 | 注视 | 个人标记 |
| --- | --- | --- | --- |
| legend_evt_forge_2 | 25 | 奸奇 | personal_legend_debt |
| legend_evt_beacon_2 | 30 | 色孽 | personal_legend_wings |
| legend_evt_beacon_3 | 30 | 奸奇 | personal_legend_miracle |

派系表态沿用已有 world_bureau_orthodox、world_bureau_cawl、world_bureau_xenos、world_bureau_hereticus、world_bureau_malleus。未增加新的派系状态或政令。

### 专项验证

执行 `node tests/legends.test.mjs` 覆盖 28 份公文的 ID、阶段、数值、两种开局、死亡读档、连续换届、低语门槛与禁军强制传票。浏览器复测时检查 320–1360 px 下的铭牌和高亮编年史，验证腐化 29 与 30 的选项差异，再从第一幕留有双账的死亡档继任，确认第二幕回信能认出原始凭据。

## Milestone 6 · 银河五域与帝国暗面

### 传奇人物名录

按本轮提供的角色文本更新通讯人、正文、回信与批示称呼。四幕共用同一份 legendCharacter。28 份传奇包公文均保留原 ID、选项顺序、数值、凭据、门槛与分支。

| 线路 | 姓名 | 职衔 | 通讯来源 |
| --- | --- | --- | --- |
| forge | 贝利撒留·考尔 | 火星大贤者 · 帝国摄政首席技师 | solar |
| escrow | 无尽者塔拉辛 | 索勒姆纳斯首席考古学家 · 太空死灵霸主 | ultima |
| hunger | 审判官克里普特曼 | 异端审判庭异形庭（Ordo Xenos）审判官 | ultramar |
| beacon | 活圣人塞勒斯汀 | 国教活圣人 · 神皇之刃 | obscurus |
| convoy | 指挥官但丁 | 圣血天使战团长 · 帝国暗面摄政 | ultima |
| vigil | 图拉真·瓦罗里斯 | 帝国禁军统帅 · 泰拉高领主 | solar |

### 星图与结算

`js/galaxy.js` 提供规则和默认数据，`js/galaxy-ui.js` 绘制 SVG、切换节点并刷新本季预估。桌面默认展开，低于 900 px 默认折叠。图上选中节点属于本次页面的临时状态。帝国持有的 `segmentums`、`reinforced`、`pendingReports` 会保存和跨任继承。

| segmentums 键 | 星域 | 初始 titheYield | 有资格时每季断联概率 |
| --- | --- | --- | --- |
| solar | 太阳星域 | 1.0 | 永不断联 |
| ultramar | 极限星域 | 1.2 | 0 |
| obscurus | 朦胧星域 | 0.8 | 24% |
| tempestus | 暴风星域 | 1.4 | 0 |
| ultima | 远东边疆 | 0.6 | 18% |

每个星域以如下形式持久化。stability 是独立的 0–100 防线，与领主四维中的全局稳固度分开。

```json
{"stability":65,"titheYield":1,"crisis":false,"isDarkImperium":false,"darkLeft":0}
```

- 重大公文可直接配置 `"segmentum":"ultima"`。老公文在 `js/data/events.js` 按 ID 或传奇线补齐。当前 121 份公文静态标注星域，另有两份返航战报动态使用出发地。未标注的公文、速批和政令不直接影响防线。
- 本地防线变化取 `Math.round(0.8 × 稳固变化 + 0.5 × 军力变化 + 0.25 × 后勤变化 + 0.2 × 信仰变化)`，使用选项标称值，缺项按 0。防线 ≤15 置 crisis，恢复至 ≥30 才解围。太阳星域归零直接进入不可继任的 `ending='ruin'`，刷新保留覆灭现场。只有确认销毁才能重开。
- 每域产出为 `titheYield × stability / 65`，濒危时产出为零。盖印时先合计再取整，减去 5 点驻防开支后计入后勤。初始净额为 0。每个濒危星域每季另扣军力 2。与积压及丑闻合并判定，存活后才应用领主被动。
- `reinforce(state, id, resource)` 从 engine 导出。选取 logistics 或 military，余额必须大于 8，扣 8 并基础恢复最多 22 点防线，调兵玺另加 10 点。成功后 reinforced 记录星域键，下一季重置为 null。资源不足、满防、已增援、无效参数或结局中均返回 false，不扣费。

### 星炬断联和回执

- turn 从 0 算起。经过 12 季后（turn ≥ 12），或在 `storm` 的首项「卸粮，追认死者服役」取得永久世界标记 `world_warp_storm` 后，或王座稳定性 ≤25 时，进入新季度时分别掷骰。只有朦胧星域与远东边疆可能断联。持续 2、3、4 季等概率，darkLeft 含当前季。递减至 0 的当季恢复通讯，不再抽取。断联与濒危独立。
- 断联区公文在来源处标记「???」，选项遵循全局决策迷雾。继续执行低语、凭据、派系与支援门槛。批示当场改变数值、写入标记、排定追报并检查死亡，编年史当季仅收到待收提示。
- pendingReports 保存 `{due: turn+1, order, summary}`。order 沿用批示字符串或传奇快照，summary 按截断后的实际差额生成。正常推进和继任都通过 nextQuarter 调用 rotateGalaxy，向新季度日志投递一次回执并移出队列。回执不重复扣费，不占用三份公文名额，也不改变 delayedQueue。
- 用 `node --test tests/galaxy.test.mjs` 验证五域收支、增援额度、停税与解围、风暴提前触发、断联时长、跨任回执、覆灭、迁移和 24 份直连。

### 沉思者音效

`js/audio.js` 仅依赖浏览器原生 Web Audio，使用共享 AudioContext、主增益、振荡器、带通滤波噪声与非线性失真。设备不支持音频时允许静音游玩。

| 接口 | 行为 |
| --- | --- |
| soundEnabled()、setSound(on) | 默认开启。独立键 terra.audio.enabled 存 on/off，关闭时淡出主增益。硬重置保留偏好 |
| unlockAudio() | 页面点击捕获阶段调用，首次允许播放时创建上下文，暂停时尝试恢复 |
| play(cue) | relay 为电报切换或选星，seal 为批示、盖印或增援，warp 为低语嗡鸣，alarm 为双音警报 |
| audioSnapshot(state)、feedback(before, now) | 每次渲染比对。腐化升高或任一注视上穿 40 触发 warp。四维、忠诚、议会、机构或防线从 ≥15 跌至 <15，出现新断联域或王座从 >25 跌至 ≤25 时触发 alarm。初次加载和重置不补放 |

## Milestone 7 · 决策迷雾、圣物殿堂、王座与远征

### 决策迷雾与批示回执

- 重大公文和速批共用 `js/receipts.js`。默认不渲染具体变动、派系倾向、后续预告或效果箭头。行动文字、前置凭据、机构好感门槛及低语样式保留。政令确认框和星图操作仍显示明码成本。
- `omen(lord,action,region)` 在供奉 `revealDirection:true` 时返回方向，如「稳固 ↑ · 后勤 ↓」。方向来自配置及圣物减免，数值封顶时实际变动可能为零。破雾不绕过资格校验。
- `resolve` 在应用批示、派系献礼与返航奖励前后采样。`files[].result` 或 `routines[].result` 保存截断后的实际差额，包含四维、忠诚、腐化、四神、议会、机构、积压、王座、各域防线与税率，以及新圣物。隐藏的焚毁计数和未到期追报仍保密。季度损耗与继任调整不归入批示。旧档无差额的已批项目不回算。
- 卡片、浮动回执和本季日志即时显示结果，`lastDecision` 标记末次批示，以便在致死现场查看。盖印或殉职时按原流程归档。传奇快照增设 result。暗面批后也能查看实效，正式日志仍按 pendingReports 到下一季投递，避免二次结算。

### 收藏与供奉

`js/data/relics.js` 导出 `IMPERIAL_RELICS` 数组及按 id 索引的 RELICS。常规四类各六件，另有三件档案馆专属圣物。示例为默认解锁的预言圣物。

```json
{
  "category": "forbidden",
  "id": "stone",
  "name": "灵族先知灵魂石",
  "inscription": "石中囚徒只肯指出歧路，不肯报出代价。",
  "effects": {"revealDirection": true, "corruption": 2}
}
```

| category | 六个稳定 ID，首项为初始收藏 |
| --- | --- |
| archaeotech | stc、scribe、phase、kiln、loom、census |
| ecclesiarchy | blood、codex、candle、tongue、censer、shroud |
| crusade | banner、splinter、oath、standard、seal、drum |
| forbidden | stone、obelisk、dial、mirror、coffer、choir |

- `effects.stats` 与 `effects.favor` 为每季四维、机构或派系增量映射。`backlog` 和 `corruption` 是每季有符号增量。`decayShield` 减少王座季耗，最低为零。`aidBonus` 叠加在基础防线增援 22 上。`corruptionShield` 只削减公文、速批和政令带来的正腐化，不抵消时代与圣物的持续代价。`revealDirection` 取逻辑或。其余同类修正相加。数值上限、死亡与传票校验仍执行。
- `js/vault.js` 负责收藏、献礼、供奉检查和效果汇总。图鉴以 `{"unlockedRelicIds":["stc","blood","banner","stone"]}` 独立写入同源 LocalStorage 的 `terra.vault.v1`，也在主档根级保存副本。读写合并两份已知 ID 并去重。销毁时间线只重开主档，清除站点数据会丢失本机收藏。
- `equip(s,index,id)` 使用零基下标。槽位按顺序填入，最多三件且不可重复。传 null 撤下并前移后续圣物。供奉、替换、撤下每次消耗内政 2，余额不足不执行。`lord.equippedRelics` 只保存当前领主的装备。陨落时复制给 `heirRelics`，可在候选页免费调整，确认继任才写入新领主。两种终局只能查阅。
- 事件或选项可写 `"grantRelicId":"phase"`，选项优先，签批时发放，重复不补偿。合库时检查奖励 ID。`giftFrom` 是关联的席位或机构键，达到 85 自动献礼。内政、火星、国教、审判、禁军、灰骑士、战团、军务、刺客庭依次对应 scribe、phase、codex、candle、splinter、oath、standard、seal、mirror。读档补查门槛。所有未收录圣物均在远征奖池内。

### 王座与时代

`empire.throneStability` 初始 80，整数 0–100。`js/era.js` 以 `empire.turn + 1` 推导当前绝对季度。当前季度使用当季规则，继任不重置。中途殉职也结算一次王座、积压与防线压力。封印结算致死不再重复扣费。

| 绝对季度 | 时代 | 王座基础季耗 | 额外压力 |
| --- | --- | --- | --- |
| Q1–Q16 | I · 漫长守望 | 3 | 积压 +3，计入 80 警戒判定 |
| Q17–Q36 | II · 猩红大裂隙 | 4 | 腐化 +1 |
| Q37 起 | III · 利维坦之影 | 3 | 五域防线各 −2，先结算防线再核算税收 |

- 选项 `throneDelta` 即时改变王座。稳定性 ≤25 显示星炬警报，首次越线通过 Web Audio 播放 alarm。下季起即使不足 12 季也能断联，朦胧星域与远东边疆概率分别升至 60% 和 45%。恢复至 26 或更高按原规则处理。已有干扰继续倒计时。
- 王座归零触发 `ending='night'`「泰拉永夜 · 星炬熄灭」。依次判定永夜、太阳星域沦陷、直接殉职、堕落、叛国、四维归零。前两种终局没有继任者。
- `black_ships` 黑衣舰队灵能者大征召冷却 4 季，王座 +18、稳固 −8、积压 +12。`levy:true` 从五域无放回抽两域，各扣防线 10，可能令泰拉沦陷。`throne_repair` 火星黄金王座紧急维护冷却 3 季，王座 +12、后勤 −16、火星 −14。共用原有每季政令额度。

### 行商浪人特许状

`launch(s,region,random)` 从 engine 导出。星图选中节点为出发地。一次消耗后勤 12、军力 10，两项扣后均须大于零。独立于政令和增援，每次最多两支在途或待签收的队伍。`empire.expeditions` 随帝国和存档延续。

```json
[{"eventId":"rogue_evt_ark","region":"ultima","due":5,"roll":0.42}]
```

- `js/expeditions.js` 在出发时确定两个可用战报名额之一，due 为当前 turn 加 3–5，roll 为 [0,1) 的奖励抽签值。返航按 due 强插三份额内，随后安排禁军、刺客庭、到期追报、常规事件。若双船与两份传票撞期，刺客庭顺延。未签收队伍继续占位，继任者下一季重新收到战报。
- 战报使用出发星域的断联与防线规则。任选一项签收时只发一次奖励。roll < 0.75 时从当下未收录的常规圣物池均匀取一件，其余情况或常规图鉴已满时出发星域 titheYield 永久 +0.5，重开时间线时恢复默认税率。

### 新增事件与标记

`js/data/packs/pack_throne_rogue.js` 由 pack-registry.js 注册。共 20 份常规公文和 2 份强制战报。未新增 worldFlags 或 personalFlags。`levy` 和 `revealDirection` 是配置字段，不写入标记数组。

| 来源 | 完整 eventId |
| --- | --- |
| 王座值守 | throne_evt_minute、throne_evt_vein、throne_evt_choir、throne_evt_manual、throne_evt_knees、throne_evt_ash、throne_evt_winter、throne_evt_vacancy |
| 黑衣舰队 | throne_evt_hush、throne_evt_roll、throne_evt_lullaby、throne_evt_cargo、throne_evt_blind |
| 行商探勘 | rogue_evt_port、rogue_evt_glass、rogue_evt_bride、rogue_evt_lantern、rogue_evt_coin、rogue_evt_choir、rogue_evt_snow |
| 返航战报 | rogue_evt_ark、rogue_evt_bell |

`tests/relics.test.mjs` 覆盖迷雾、实际差额、收藏迁移、继任供奉、禁忌代价、时代边界、王座警戒与终局、两种政令、双船返航和全图鉴奖励。另用 Chromium 检查 320、390、768、900、1360 px 视口的图鉴、批示、远征与继任。


## Milestone 8 · 泰拉帝国档案馆

### 成就与计数

`js/data/achievements.js` 导出 `ACHIEVEMENTS`。每个对象有稳定的 `id`、中文 `name`、图标键 `icon`、锁定提示 `hint`、达成后显示的 `condition` 以及纯判定函数 `test(state, facts)`。`facts.sealed` 只在同一领主存活盖印时为真。`facts.throne` 是决策前的王座值。添加成就时使用新 ID，并在 `js/icons.js` 中选已有图标。扩展事件仅当选项有 `exterminatus: true` 才计入灭绝令。当前仅 `warp_evt_edict` 和 `legend_evt_hunger_1` 的第二项带此标记，不改变事件 ID 与分支序号。

`js/archive.js` 的 `award(s, facts)` 在重大批示、速批、政令、出航、增援、盖印和继任后检查，先记录新勋章，再按总数补发圣物。重复检测不会增加计数。`js/archive-ui.js` 负责顶部入口、成就陈列、金色横幅和 `play('honor')` 三音和弦，遵守蜂鸣开关。同一次行动多项授勋合并通知，刷新、重置与导入不重复播放。

| 成就 ID | 印记 | 判定时机与范围 |
| --- | --- | --- |
| seal | 初次盖印 | 首次存活盖印 |
| mortal | 凡人之躯比肩神明 | 单任完成 12 次存活盖印，进入任期第 13 季 |
| beacon | 星炬不灭 | 时间线进入第 45 季，turn ≥44 |
| tyrant | 铁腕暴君 | empire.exterminatus ≥5，换任保留，重开清零 |
| clear | 文山之巅 | 公文积压为零 |
| edict | 一言成法 | 颁布政令 |
| vigil | 金座回春 | 批示或政令使王座由 ≤25 恢复至 >25 |
| bastion | 泰拉壁垒 | 禁军 ≥85 |
| frontier | 五域同辉 | 五域防线同时 ≥70 |
| legend | 传奇的见证者 | 任一传奇终章写入 closed 世界标记 |
| walker | 亚空间行者 | 腐化 ≥75 连续存活盖印 4 季，lord.warpQuarters 在低于门槛或换任时清零 |
| pawn | 四神玩物 | 四神注视同时 ≥30 |
| martyr | 泰拉殉道者 | 历世殉职录累计 5 任，帝国覆灭不另计 |
| erased | 无名之墓 | 出现 world_warp_scandal |
| loyal | 至死效忠 | 忠诚 100 |
| machine | 万机之神眷顾者 | 收齐 6 件黄金时代遗珍 |
| trader | 行商浪人之友 | 历世累计签收 6 份返航战报，待签收不计 |
| forbidden | 禁忌收藏家 | 三槽同时供奉禁忌圣物并存活盖印 |
| fleet | 两帆出港 | 同时有两支在途或待签收的远征 |
| keeper | 圣物守藏人 | 收齐 24 件常规圣物 |

`terra.archive.v1` 与主档 `archive` 同步保存 `{"unlocked":["seal"],"martyrs":0,"voyages":0}`。只有新增殉职记录和签收返航才增加相应累计值。版本 6 升至 7 时从历任任期、殉职录、编年史、本季批示和暗面待收回执追溯已有凭据的进度。忽略 ??? 占位行，已归档的死亡季不重复统计。旧档未保存的连续高腐化季数从零开始，已销毁时间线的历史无法追溯。

### 档案馆传世圣物

`js/data/relics.js` 的 `category` 为 `archive`，`milestone` 表示累计成就门槛。三件仅由授勋系统发放，普通事件的 `grantRelicId`、派系献礼与远征池均不能发放。未启封前隐藏名称与效果。解锁后到圣物殿堂的「传世圣物」页供奉，沿用三槽与换装成本。

| 需成就 | ID | 圣物 | 供奉效果 |
| --- | --- | --- | --- |
| 5 | sigil | 马卡多之印 | 每季积压 −5，批示与政令腐化增量 −1 |
| 10 | auric | 帝皇禁卫金徽 | 每季禁军 +2，王座季耗 −1 |
| 15 | atlas | 远古泰拉星图 | 预见批示方向，战略增援额外 +8 |

### 本地战报与数据晶板

- 在档案馆或帝国覆灭页生成战报。`js/chronicle.js` 的 `chronicle(s)` 从同一状态生成文字与绘图数据。时间线存续包含本季。待继任时只列殉职录，堕落者沿用抹名记录，帝国覆灭时另列末任。`paginate` 按实测行高分卷，`drawReport` 用原生 Canvas 绘制双首鹰、纸纹、印玺与名录。PNG 宽 1080 像素，普通世系一张，超长世系每卷正文最多 11000 像素。下载当前卷，复制始终包含全部卷。
- `js/tablet.js` 的 `encodeTablet(state,sound)` 将 `{"state":完整版本7主档,"sound":布尔值}` 序列化成 UTF-8 JSON，再生成 `TERRA8.<8位小写十六进制校验和>.<Base64正文>`。校验和为原始字节的 FNV-1a 32 位值，仅用于发现损坏。存档码没有加密，含完整游戏记录，保管时避免公开粘贴。
- `decodeTablet(code)` 忽略空白，检查前缀、校验和、UTF-8、主档结构、事件与选项索引、队列、存储类型和奖励门槛。预览只读。编辑输入或取消会撤销待确认的导入。
- `restoreTablet(snapshot,current)` 经确认后替换时间线和音效。永久圣物、成就分别取并集，殉职和远征次数各取较大值，防止同一码重复累计。合并达到门槛时补发圣物。只写 `terra.vault.v1`、`terra.archive.v1`、`terra.audio.enabled` 和 `terra.cogitator.v1`，遇写入失败按反序恢复已写键。
- 全部计算、绘图与存储均在本机完成。剪贴板不可用时尝试系统复制，受限时选中文本供手动复制。清除站点数据会丢失全部本机进度，换机或清理前应先在档案馆导出完整晶板并另存。
- `node --test tests/archive.test.mjs` 覆盖授勋时点、永久计数、专属奖池、旧档追溯、中文晶板、错误校验与写入回滚。浏览器复查授勋提示、音效、圣物供奉、导出 PNG、复制文本、跨会话恢复及超长终局分卷。


## Milestone 9 · 银河百态与泰拉无尽烂账增补卷

本次新增 50 份独立公文。两包通过 `js/data/pack-registry.js` 注册，沿用终端 V1.7 的布局、入口与每季度三份重大公文、两份速批的节奏。存档仍为 version 7，晶板仍用 TERRA8。旧事件 ID、选项序号和存储键未改动。已抽到的公文不重抽，换季从扩充后的库中抽取。

### 概率结算与回执

M8 的实际代码只处理固定选项。M9 在 `js/engine.js` 的 `resolve` 入口增加对 `randomOutcomes` 的兼容。重大公文中 14 个选项共 34 个概率分支，速批中 11 个选项共 23 个概率分支。另有 110 个固定选项。两包每个结果都带独立的中文战报。

```json
{
  "label": "批准赐色",
  "effects": {},
  "backlog": -7,
  "randomOutcomes": [
    {"weight": 3, "report": "两塔一致认定御批为褐色，遂缔结停战书，共讨颜料商。", "effects": {"stability": 4, "logistics": -2}, "worldFlags": ["world_redtape2_truce"]},
    {"weight": 1, "report": "御批在途中褪色。护送御批的第三座塔也参战了。", "effects": {"stability": -4, "logistics": -2}, "gazeDelta": {"khorne": 3}}
  ]
}
```

- 固定选项直接写 `report`。概率选项的 `randomOutcomes` 至少含两项，每项有正整数 `weight`、非空 `report` 和完整 `effects`。概率为该项权重除以总权重。注册时检查分支和圣物引用。
- 按钮文案与门槛留在父选项。分支只在合法批示后按传入的随机函数抽一次。分支字段按同名字段整体覆盖，未提供的沿用父项。四维、派系、注视度等映射不逐键累加。将不确定的效果和追报放入分支，父项 `effects` 留空。固定动作不额外消耗随机数。
- 决策迷雾不预告报告、权重、百分比或增减量。预言圣物只提示父项确定的方向。批示后将命中报告与截断后的实际差额一起存入原有 `result` 和日志，未命中的分支不生效。断联时卡片即刻显示，编年史的实报下一季投递。读档、重绘和重复点击不会重掷。

### 包 A · 银河百态与战火众生相

`js/data/packs/pack_grimdark_daily.js` 导出 25 份 BASE_EVENTS。五域各五份，全部可直接抽取。

| 星域 | 新增 eventId |
| --- | --- |
| solar | daily_evt_mill、daily_evt_cameo、daily_evt_stair、daily_evt_choir、daily_evt_air |
| tempestus | daily_evt_gleaning、daily_evt_decade、daily_evt_thumb、daily_evt_orchard、daily_evt_tide |
| ultima | daily_evt_passage、daily_evt_homestead、daily_evt_wake、daily_evt_ferry、daily_evt_weather |
| obscurus | daily_evt_excavate、daily_evt_stands、daily_evt_relay、daily_evt_train、daily_evt_orchid |
| ultramar | daily_evt_colors、daily_evt_harbor、daily_evt_dew、daily_evt_lastpost、daily_evt_mirror |

六条新因果线衔接现有 CHAIN_EVENTS，追报沿用原 ID，不计入新增 50 份。下表为最早送达时间。积压时顺延，继任者接手未结追报。

| 起点 | 批示或命中结果 | 追报 | 间隔 |
| --- | --- | --- | --- |
| daily_evt_cameo | 私留水晶瓶 | warp_evt_encore · 第六次返场 | 2 季 |
| daily_evt_thumb | 拍卖圣骨 | bureau_evt_auction · 欠税人的拇指归来 | 2 季 |
| daily_evt_orchard | 将患者列作作物 | warp_evt_orchard · 底巢丰收节 | 3 季 |
| daily_evt_passage | 北家独占航权 | ransom · 独眼者的过路税，两种批示均续接 pilots | 2 季 |
| daily_evt_excavate | 抄录后墓穴要求接入圣典，权重 3/10 | cipher · 会祈祷的异形算式 | 2 季 |
| daily_evt_stands | 赠鼓列作军乐器 | warp_evt_drums · 八百万面战鼓 | 1 季 |

| 标记 | 写入来源与用途 |
| --- | --- |
| world_daily_mill_charter | daily_evt_mill 查得豁免敕书，解锁 daily_evt_air 第三项 |
| world_daily_seed_vault | daily_evt_gleaning 发现种库，解锁 daily_evt_lastpost 第三项 |
| world_daily_homestead | daily_evt_homestead 安置老兵成功，解锁 daily_evt_ferry 第三项 |
| world_daily_foundry | daily_evt_decade 发现备用铸造厂 |
| world_daily_thumb_sale | daily_evt_thumb 圣骨成交 |
| world_daily_north_pass | daily_evt_passage 赐北家独占航权 |
| personal_daily_patron | daily_evt_cameo 私留拍品 |
| personal_daily_sower | daily_evt_gleaning 将田垄册封为朝圣路 |
| personal_daily_listener | daily_evt_orchid 接通烈属等候厅 |

### 包 B · 泰拉无尽烂账增补卷

`js/data/packs/pack_red_tape_vol2.js` 导出 25 份 ROUTINE_EVENTS。速批栏读取 title，整份短呈文同时赋给 title 和 text。各项依次为核准、驳回、焚毁，积压分别减 7、4、15。焚毁复用 `burn:true`，只累计一次既有 `empire.world_bureaucracy_rot`，沿用灰烬追报。未引入新计数器。

| 顺序 | 新增 eventId |
| --- | --- |
| 01–05 | redtape2_evt_scarlet、redtape2_evt_greatcoat、redtape2_evt_decimal、redtape2_evt_cottage、redtape2_evt_menu |
| 06–10 | redtape2_evt_shadow、redtape2_evt_skull、redtape2_evt_stairs、redtape2_evt_tears、redtape2_evt_wedlock |
| 11–15 | redtape2_evt_horse、redtape2_evt_bread、redtape2_evt_widow、redtape2_evt_rain、redtape2_evt_queue |
| 16–20 | redtape2_evt_silence、redtape2_evt_boot、redtape2_evt_date、redtape2_evt_tattoo、redtape2_evt_toll |
| 21–25 | redtape2_evt_sleep、redtape2_evt_ink、redtape2_evt_moon、redtape2_evt_stairsaint、redtape2_evt_stamp |

| 标记 | 写入来源 |
| --- | --- |
| world_redtape2_truce | redtape2_evt_scarlet 两塔停战 |
| world_redtape2_broth | redtape2_evt_menu 真正截获邪教接头人 |
| world_redtape2_confessions | redtape2_evt_ink 忏悔所被封 |
| world_redtape2_furnace | redtape2_evt_stamp 炉印获用 |
| personal_redtape2_landlord | redtape2_evt_cottage 取得草庐地契 |
| personal_redtape2_dreamer | redtape2_evt_sleep 接收梦中节目单 |

两包的 world 标记由帝国持有，personal 标记随领主更替清空。除表中列明的解锁项外，其余标记记录既成事实，供后续内容引用。追报由 triggerAfter 独立入队，不依赖前任个人标记。

### 验收

执行 `node --test tests/content.test.mjs` 覆盖 135 个选项的 167 种结果、权重分界、实际差额、重复点击、暗面回执、跨代送达和晶板往返。以 M8 提交 `221c29b` 生成在位、待继任、换任三种主档与晶板，验证新版本读取状态一致。Chromium 覆盖 320、390、768 和 1360 像素视口，检查预言圣物、批示前后文案、编年史、刷新及推进季度。


## Milestone 10 · 灭顶之灾与泰拉至暗时刻

`js/data/packs/pack_cataclysm.js` 由静态注册表加载，共 22 份主危机与 4 份余震，合计 69 个选项、95 种结果。26 份公文各有一项加权赌局。没有增加资源条、交互入口或持久计数。

### 触发节奏与警报

- 重大事件或追报对象带布尔字段 `isCataclysm: true`，并提供 `segmentum`、`eventId`、`source`、`title`、`text`、`choices`。主危机导出至 BASE_EVENTS，余震只导出至 CHAIN_EVENTS，按原队列投递。
- `js/engine.js` 读取全局 `empire.turn`，从零起算，继任不重置。进入新季度时按下表执行。强制公文和到期追报先占席，仍有空位且没有高危追报入席时，才做一次主危机抽签，命中后从符合条件的危机池中等概率选一份。余位由普通公文补齐，一季共三份。多份已排期的余震仍按到期顺序处理。
- `lord.seenBaseEventIds` 继续共用一份记录。普通与高危分别洗牌，牌池耗尽时分别保留最近 12 份和 4 份。继任清空个人抽取记录，保留世界标记与追报。
- `js/ui.js` 在原有封面显示「最高级灭绝警报 · 帝国存亡危机」。未处理时脉冲，已批或系统偏好减少动态时静止。点击展开与自动展开调用 `play('alarm')`。初始读档已展开时等首次交互解锁 Web Audio，遵守蜂鸣开关。单纯重绘不重播展开提示。
- 选项仍遵守决策迷雾。可见资格条件，预言圣物仅提示确定方向。随机分支不预告赔率、效果或战报。批示后用 `report` 和实际变化写回卡片、日志及暗面待收回执。

| 全局季度 | 时代 | 有空位时的主危机抽取率 |
| --- | --- | --- |
| Q1–Q6 | 漫长守望 | 0，eligible 排除主危机 |
| Q7–Q16 | 漫长守望 | 25% |
| Q17–Q36 | 猩红大裂隙 | 55% |
| Q37 起 | 利维坦之影 | 75% |

抽取率在 `js/era.js` 的 `crisisChance` 配置。高危选项允许四维或王座单项损失至 28、收益至 22，防线依原公式同步。废码的 `backlog` 另计，最坏情形增加 48，仍封顶 100。

### 致死批示与跨代余震

`fatalEnding` 可放在高危选项或其命中的 `randomOutcomes` 分支上，值须已登记于 `js/data/endings.js`。先应用实际数值、标记和追报，再判定结局。帝国永夜和太阳星域覆灭优先，随后才是直接殉职、堕落、叛国、四维归零。直接殉职沿用 fall，保留实际四维，只结算一次季度消耗，写入殉职录和档案馆，生成三位继任者。

- `patriarch` 对应「议席下的第四只手」。开门接见必定殉职，以议席作饵失败时也触发。
- `frontline` 对应「阅兵台上的空披风」。亲征督战赌局各半。成功提升军力与忠诚，失败阵亡。
- 继续使用 version 7 和 TERRA8。直接殉职读档时核对本季殉职录末条、lastDecision、已选选项及允许的死因。保留原回执、候选人与追报时间，无需重新抽签。M9 旧档保留当前公文，下一季度才按新池抽取。

四个起点在指定选项上同时写入 worldFlags 与 triggerAfter。赌局的共同追报放在父项，胜负均入队。表中间隔从原批示季度起算，包括殉职后的继任季。遇席位已满或同名追报顺延，已送达未批时再次殉职仍按原 due 留队。

| 起点及批示 | 余震 eventId | 间隔 | 世界标记 |
| --- | --- | --- | --- |
| cataclysm_evt_coolant 唤醒寒冬机魂 | cataclysm_evt_winter | 2 季 | world_cataclysm_winter |
| cataclysm_evt_patriarch 开门或以议席作饵 | cataclysm_evt_genealogy | 2 季 | world_cataclysm_genealogy |
| cataclysm_evt_engine 倾尽星区舰队 | cataclysm_evt_shards | 3 季 | world_cataclysm_shards |
| cataclysm_evt_defection 亲赴阅兵台 | cataclysm_evt_arrears | 3 季 | world_cataclysm_arrears |

五项低语均须 `minCorruption: 35`。基础腐化 +26、对应注视 +28、忠诚 −12。减免与堕落判定沿用旧规则，个人标记不跨代。

| 公文 | 个人标记 |
| --- | --- |
| cataclysm_evt_brass | personal_cataclysm_khorne |
| cataclysm_evt_pyre、cataclysm_evt_eclipse | personal_cataclysm_tzeentch |
| cataclysm_evt_hunger | personal_cataclysm_nurgle |
| cataclysm_evt_procession | personal_cataclysm_slaanesh |

### 26 份公文索引

| 星域 | 主危机 eventId | 余震 eventId |
| --- | --- | --- |
| solar | cataclysm_evt_coolant、cataclysm_evt_pyre、cataclysm_evt_patriarch、cataclysm_evt_scrapcode、cataclysm_evt_webway、cataclysm_evt_stillness、cataclysm_evt_mask | cataclysm_evt_winter、cataclysm_evt_genealogy |
| obscurus | cataclysm_evt_blackfleet、cataclysm_evt_procession、cataclysm_evt_silence、cataclysm_evt_saints | 无 |
| ultramar | cataclysm_evt_tendril、cataclysm_evt_defection、cataclysm_evt_tithe、cataclysm_evt_spores | cataclysm_evt_arrears |
| tempestus | cataclysm_evt_brass、cataclysm_evt_engine、cataclysm_evt_titan、cataclysm_evt_salt | cataclysm_evt_shards |
| ultima | cataclysm_evt_hunger、cataclysm_evt_eclipse、cataclysm_evt_debt | 无 |

`node --test tests/cataclysm.test.mjs` 覆盖节奏临界点、洗牌、优先投递、全部批示与赌局结果、余震、死亡档与终局优先级、灰骑士和低语门槛。Chromium 验收覆盖 320、390、768、1360 像素视口，检查警报样式、双音与静音、直接殉职、读档、继任和余震。用提交 `9846cba` 生成的在位、待继任及换任后三类旧档与晶板验证兼容性。


## Milestone 11 · 跨包因果与烈焰圣战

### 规则和存档

- `js/data/synergies.js` 导出 `SYNERGY_RULES`。每行以稳定的 `id` 标识，附 `label`、`targetEventId`、`action`。规则按数组顺序评估。新增派发目标应注册为 CHAIN_EVENTS，加权目标应注册为 BASE_EVENTS，每个加权目标使用一条规则。用 `node scripts/register-packs.mjs` 更新清单，`js/data/events.js` 自动合并。引用校验见 `tests/synergies.test.mjs`。
- `js/causality.js` 的 matches 对以下条件取交集。requiredWorldFlags 和 requiredPersonalFlags 各自必须全部命中。anySourceEvents 只需一个事件已批复，含速批。seenBaseEventIds 是当任洗牌记录，不作签批证据。requiresDeadLord 可取 true、false、实际死因键、fallen（四种 fallen_ 死因）或 collapse（logistics、stability、military、faith）。查询从殉职录末尾向前查找。
- stateChecks 的键为状态路径，值为布尔值或含 min、max 任一端点的闭区间。区间省略的一端不设限。不存在的数值不命中。星域 crisis 采用 endangered 判定，回升期低于 30 仍属危机。equipped.类别统计当前供奉槽，expeditions.星域统计该地未签收的远征。
- 非终局的重大公文、速批、政令和封季结算后，以及换任前，schedule 从符合条件的规则中每季最多新增一份追报，已在途或在当季公文中的同名目标跳过。urgent 下季优先，delay 延迟 1 至 4 季，due = empire.turn + delayTurns。高危追报最早第 7 季送达。返航与机构传票保留原优先级，三席已满会顺延。triggerAfter 和焚化炉追报独立排期。殉职不撤销已入队联动，送到未批的追报按原 due、synergyId、urgent 和来源退回。
- weight 只放大已通过资格和洗牌检查的公文权重 multiplier 倍，未命中不消耗冷却。oncePerTimeline 仅限一次，cooldownQuarters 按全局季度差计。派发在入队时登记，加权在抽中时登记。linkedAction 在 randomOutcomes 取定后复制并合并四维 bonusEffects，可附加 reportSuffix。bonusChoice 是从 0 起的选项索引，省略则对整份公文生效。预览沿用决策迷雾，预言圣物也看不到修正值和概率。实收批复记入“因果关联”，暗面仍延迟回执。
- `empire.triggeredSynergyIds` 为已触发的唯一规则 ID 数组，`synergyTurns` 按规则 ID 保存上次触发的零基 turn。`eventHistory` 按 eventId、`flagOrigins` 按实际标记键保存最近一次写入的来源快照，含 sect 派生键。只有当任 personalFlags 能满足私交条件。四项跨代继承，硬重置清空。沿用 version 7 和 TERRA8，读档和晶板导入会给缺失字段补空数组或空对象。旧队列照常投递，不推测过往未记录的签署者。
- `causalOrigin` 随 delayedQueue 进入 files，加权公文直接带入 files。sourceQuarter 为从 1 起的全局季度，sourceLordName 为签署人，sourceLabel 为选项动作或规则短名。前任规则取匹配的殉职记录，有签批证据的规则优先取本次命中的来源，再取最近一季，纯状态或缺少历史快照则记录规则成立时的季度、当任与规则名。堕落抹名覆盖当任留下的来源。UI 仅在标题上方显示单行档案回溯，窄屏可横向滑动。narrate 对标题、正文和战报中的 `{{predecessorName}}`、`{{predecessorCause}}` 使用最近匹配的 name、cause，无记录时显示“先任高领主”和封存说明。来自存档的姓名与死因通过 textContent 渲染。

### 20 条规则与实际键名

同一行的不同条件同时成立。事件列中的“或”表示 anySourceEvents，标记以 W 和 P 区分世界与个人。效果列中的选项序号从 0 起。

| 规则 ID 与缘由 | 来源及条件 | 目标 eventId | 动作与复用 | 隐性修正 |
| --- | --- | --- | --- | --- |
| `scaffold` 断头台下的军官名册 | 死因 `treason` | `crusade_evt_traitors` | 下季急令，单次 | — |
| `erasure` 禁军封存的抹名卷 | 死因 `fallen`，W `world_warp_scandal` | `crusade_evt_traitors` | 延迟 2 季，单次 | 审判官在名册上又凿去了一行。 |
| `mould` 纳垢侵蚀的弹药账 | `bureau_evt_ash` 或 `warp_evt_ink` 或 `redtape2_evt_stamp` 或 `cataclysm_evt_scrapcode`，`empire.backlog` ≥ 65，`lord.warpGaze.nurgle` ≥ 10 | `crusade_evt_misfire` | 延迟 2 季，单次 | — |
| `wax` 旧军粮案的验收印 | W `world_bureau_wax`，`lord.stats.logistics` ≤ 40，`empire.backlog` ≥ 45 | `crusade_evt_misfire` | 延迟 3 季，单次 | — |
| `blackbox` 禁军截获的黑箱供奉册 | `equipped.forbidden` ≥ 1，`lord.corruption` ≥ 30，`empire.organs.custodes` ≤ 45 | `crusade_evt_reliquary` | 延迟 2 季，单次 | — |
| `titan` 泰坦圣殿与恶魔庭的联署 | W `world_bureau_malleus`，P `personal_warp_tzeentch`，`empire.organs.grey_knights` ≥ 40 | `crusade_evt_reliquary` | 延迟 3 季，单次 | 选项 0 faith +2 · 泰坦的兄弟替殉道者念完了安魂经。 |
| `redseal` 异端庭重查被封的供词 | W `world_redtape2_confessions`，W `world_bureau_hereticus` | `crusade_evt_seizure` | 延迟 2 季，单次 | — |
| `estate` 免税行宫案牵连圣战军需 | P `personal_redtape2_landlord`，`lord.loyalty` ≤ 68，`empire.council.inquisition` ≥ 45 | `crusade_evt_seizure` | 延迟 4 季，单次 | — |
| `lostships` 朦胧星域黑船失联 | `throne_evt_blind` 或 `throne_evt_hush` 或 `rogue_evt_lantern`，`empire.segmentums.obscurus.isDarkImperium` = true | `crusade_evt_manifest` | 下季急令，单次 | — |
| `derelict` 远东失联的特许状船队 | `empire.segmentums.ultima.isDarkImperium` = true，`expeditions.ultima` ≥ 1 | `crusade_evt_manifest` | 延迟 2 季，单次 | — |
| `vengeance` 灭绝令幸存者的刺杀委托 | `warp_evt_edict` 或 `legend_evt_hunger_1`，`empire.exterminatus` ≥ 1，`empire.organs.assassinorum` ≥ 64 | `crusade_evt_knife` | 延迟 2 季，单次 | — |
| `double` 血色游戏遗失的替身名册 | `cataclysm_evt_mask` 或 `cataclysm_evt_defection` 或 `legend_evt_vigil_4`，`empire.organs.assassinorum` ≥ 72，`lord.loyalty` ≤ 65 | `crusade_evt_knife` | 下季急令，单次 | — |
| `regent` 摄政征船令与军务部争议 | W `world_legend_hulls`，`empire.council.munitorum` ≥ 55 | `crusade_evt_fuel` | 权重 ×9，冷却 8 季 | 选项 0 military +2 · 被征用的私舰替前线送到了最后一批燃料。 |
| `pulpit` 金翼圣迹引发教区之争 | `legend_evt_beacon_1` 或 `warp_evt_penitents`，`empire.council.ecclesiarchy` ≥ 60，`lord.stats.faith` ≥ 50 | `crusade_evt_mitres` | 权重 ×10，冷却 8 季 | — |
| `trenches` 失守战区追查前朝军令 | 死因 `collapse`，`empire.segmentums.ultramar.crisis` = true | `crusade_evt_trench` | 权重 ×12，冷却 8 季 | — |
| `embargo` 特许私掠与海军扣船案 | W `world_daily_north_pass`，P `navigator_patron` | `crusade_evt_prize` | 权重 ×8，冷却 8 季 | 选项 1 logistics +3 · 领航院旧友免收了返程的航费。 |
| `lastlight` 圣战舰队挤占黑船航道 | W `world_crusade_gunships`，`empire.throneStability` ≤ 35 | `throne_evt_blind` | 权重 ×10，冷却 8 季 | 选项 0 stability +2 · 炮舰在废船间为黑船引航。 |
| `widows` 抚恤簿上的幽灵团 | `bureau_evt_pensions` 或 `daily_evt_colors` 或 `cataclysm_evt_arrears`，`lord.stats.military` ≥ 1 且 ≤ 45 | `crusade_evt_commissar` | 权重 ×8，冷却 8 季 | — |
| `firebrand` 修会私刑牵动禁军问责 | P `personal_crusade_firebrand`，`empire.organs.custodes` ≤ 55 | `legend_evt_vigil_1` | 权重 ×9，单次 | — |
| `supply` 赎罪军粮单上的第二枚印 | W `world_crusade_penal`，`empire.council.administratum` ≤ 50 | `bureau_evt_ration` | 权重 ×7，冷却 8 季 | 全部 logistics -2 · 粮车经过赎罪军营地时又轻了一些。 |

#### 规则引用的旧标记写入位置

| 标记 | 可写入的事件与选项序号 |
| --- | --- |
| `world_warp_scandal` | js/engine.js 的 fall 在堕落时写入 |
| `world_bureau_wax` | `bureau_evt_candles` [0] |
| `world_bureau_malleus` | `bureau_evt_ink` [0]、`bureau_evt_choirmaster` [0]、`warp_evt_library` [0]、`legend_evt_beacon_3` [1] |
| `personal_warp_tzeentch` | `warp_evt_prophets` [2]、`warp_evt_box` [2]、`warp_evt_quill` [2] |
| `world_redtape2_confessions` | `redtape2_evt_ink` [0] |
| `world_bureau_hereticus` | `bureau_evt_ink` [2]、`bureau_evt_stamp` [1]、`legend_evt_beacon_1` [0]、`warp_evt_salon` [0]、`legend_evt_beacon_2` [0] |
| `personal_redtape2_landlord` | `redtape2_evt_cottage` [0] |
| `world_legend_hulls` | `legend_evt_convoy_1` [0] |
| `world_daily_north_pass` | `daily_evt_passage` [0] |
| `navigator_patron` | `house` [0] |

### pack_crusade.js · 烈焰圣战与星海泥潭

14 份主池、4 份直接追报和 6 份联动专属收束。49 个选项中 15 个包含 randomOutcomes，共 64 种结算。下表列出全部新增 ID 与写入的标记，方括号内为零基选项序号。四条直接追报都在首项签署后排期，概率分支胜负均兑现。

| 板块 | eventId | 标题与星域 | 来源或去向 | 写入的标记 |
| --- | --- | --- | --- | --- |
| 修会 | `crusade_evt_bones` | 两座圣龛，一副遗骨 · solar | 2 季后 → `crusade_evt_vigil` | `world_crusade_vigil` [0] |
| 修会 | `crusade_evt_cinders` | 尚未签署的火刑状 · tempestus | 主池 | `personal_crusade_firebrand` [0] |
| 修会 | `crusade_evt_mitres` | 伪圣人互证案 · solar | 主池 | — |
| 修会 | `crusade_evt_mercy` | 圣餐要趁热 · ultramar | 主池 | — |
| 修会 | `crusade_evt_bell` | 不许钟声越过战壕 · obscurus | 主池 | — |
| 修会 | `crusade_evt_vigil` | 守灵者也成了遗物 · solar | 直接追报 | — |
| 海军 | `crusade_evt_fuel` | 普罗米修姆的最后一桶 · ultramar | 主池 | — |
| 海军 | `crusade_evt_mutiny` | 舰长们熄灭了航灯 · ultima | 主池 | — |
| 海军 | `crusade_evt_prize` | 私舰即日充公 · ultima | 3 季后 → `crusade_evt_salvage` | `world_crusade_salvage` [0]、`world_crusade_gunships` [0] |
| 海军 | `crusade_evt_oxygen` | 按军衔分配的空气 · obscurus | 主池 | — |
| 海军 | `crusade_evt_convoy` | 迟到的第一艘船 · tempestus | 主池 | — |
| 海军 | `crusade_evt_salvage` | 请归还阵亡的祖母 · ultima | 直接追报 | — |
| 防线 | `crusade_evt_trench` | 壕沟里的第九个春天 · ultramar | 主池 | — |
| 防线 | `crusade_evt_commissar` | 最后一个行刑队 · ultramar | 2 季后 → `crusade_evt_rollcall` | `world_crusade_rollcall` [0] |
| 防线 | `crusade_evt_penal` | 罪囚的第一面军旗 · tempestus | 3 季后 → `crusade_evt_plunder` | `world_crusade_plunder` [0]、`world_crusade_penal` [0] |
| 防线 | `crusade_evt_bridge` | 伤兵的过桥费 · ultramar | 主池 | — |
| 防线 | `crusade_evt_rollcall` | 阵亡者点名 · ultramar | 直接追报 | — |
| 防线 | `crusade_evt_plunder` | 赦免状的背面 · tempestus | 直接追报 | `personal_crusade_absolution` [1] |
| 联动 | `crusade_evt_traitors` | 先任的旧部 · ultramar | `scaffold`、`erasure` | — |
| 联动 | `crusade_evt_misfire` | 请凭此联领取炮弹 · ultramar | 高危 `mould`、`wax` | — |
| 联动 | `crusade_evt_reliquary` | 圣龛里面还有一座军营 · obscurus | 高危 `blackbox`、`titan` | — |
| 联动 | `crusade_evt_seizure` | 空白供词上的手印 · solar | `redseal`、`estate` | — |
| 联动 | `crusade_evt_manifest` | 黑船与特许舰共用的灯 · obscurus | `lostships`、`derelict` | — |
| 联动 | `crusade_evt_knife` | 只差委托人的死讯 · solar | 高危 `vengeance`、`double` | — |

本轮使用 `node --test tests/synergies.test.mjs` 逐条验证源、条件、目标、冷却、全部 64 种结算、抹名、连续继任和旧档迁移。另以 M10 提交 `a667111` 生成在位、待继任、换任后三组存档和晶板，逐字段对比。Chromium 在 320、390、768、1360 像素下验证档案回溯、前任回退、危机与普通公文、加权隐藏修正及编年史。

## Milestone 12 · 假电报、内行直觉、延议与面圣质询

### 读牌与决策迷雾

- `js/data/packs/pack_forgeries.js` 经静态注册表合并。新增 28 卷，包括 16 份主池来文、4 份后续追报、8 份质询。共 72 个选项，16 个带 randomOutcomes。12 份伪报和 4 份真报都能收到审校提示。
- 主池来文的 `isForgery` 为布尔值，true 表示伪造瞒报，false 表示真实急报。省略时沿用旧公文流程。事实属于事件，随机分支仅影响行动后果。延议、读档、换任均不会重掷真伪。批示后 resolve 在回执开头写入判定，随后附上实际分支的报告和净变化。暗面仍按原规则先展示批后回执，下季写入正式日志。延议不产生判定。
- `clueCheck` 中的 origins 为出身 ID 数组，favor 为派系键到最低好感的映射，relics 为圣物 ID 数组。任意出身、任一派系达标或已供奉任一指定圣物时，clueFor 返回 clueHint。当前各卷要求相应派系至少 65，或匹配出身，或供奉 stone、mirror、atlas 之一。永久图鉴仅解锁不算供奉。批前两类卡片用相同模板和槽位编号，HTML 不存真伪或事件 ID。预言沿用 revealDirection，只给方向。
- `js/data/origin_insights.js` 导出 ORIGIN_INSIGHTS、insightFor、clueFor。guard、church、mars、admin、ordo、navy 各 8 条，长度 15 至 45 字。依配置顺序匹配 eventId、legendCharacter.factionTag 或 source、title、text 中的 keywords，首条命中即止。旁注只在未批正文下出现，不查阅选项、隐藏后果或真伪。标题从 originOf(lord.origin).title 读取。新增规则后用测试确认确实可命中。

### 延议与跨代存档

- 存档键、version 7、TERRA8 均沿用。newGame、load 的迁移路径和 decodeTablet 都经 `js/docket.js` 的 initDocket 初始化 `empire.deferredQueue`，缺省为空数组。已有 files、delayedQueue、候选人、当季批复与署名无需重算。validDocket 校验卷号、延议次数、队列、质询前件和步数。
- `canDefer(s,file)` 与 `defer(s,eventId)` 共用资格判定。普通主池与非紧急追报可延议。isCataclysm、urgent、INTERVENTIONS、canDefer 为 false 的来文均不可延议，质询待答时也不可操作。每季仅一次，额度直接取自本季 files 中是否存在 `choice === 'deferred'`。其余选择仍用 null 或零基整数。延议会把 backlog 增加 10，封顶 100，记入当季日志。不会执行选项、留下已批 eventHistory、触发 triggerAfter 或揭晓真相。
- 队列项保留 eventId、synergyId 等上下文。due 为当前 turn 加一，deferCount 按这份公文累计，causalOrigin 记录搁置季度与签署者，已有原始来源时保存到 originalOrigin。重呈使用原文和原有联动修正。第二次起每次重呈内政好感损失 5，实际扣减记入日志，spoiled 避免未批时换届重复扣罚。未批的重呈件仍由下任接手，堕落抹名同步覆盖两种来源。
- 返航、强制机构公文先到，延议卷随后按期重呈，再补联动急令、到期追报和随机公文。若前三席已被强制来文占满，到期延议卷当季加送，普通追报按旧规则顺延。重呈卷从新抽候选中排除。新一季的常规席位仍为三份。

### 同季质询

- 在重大公文选项或 randomOutcomes 分支上写 `immediateFollowUp`，值为传票 ID 字符串或 `{eventId, chance}`，chance 是 0 至 1 的触发概率，缺省为 1。旧卷通过扩展包导出的 `FOLLOW_UPS` 按来源 ID 和零基选项编号挂载。优先使用实际命中的选项或分支，再查挂载表。目标必须是 INTERVENTIONS 中标有 isInterrogation 的公文。events.js 在合并时检查链接和概率。
- resolve 先结算原批示和死亡，再由 summon 把质询插在源卷紧后方。每条链的 hearingDepth 依次为 1、2，不再向下递归。同季同名传票只发一次。待答时优先展开、播放轻声 summons、锁住其余重大卷和盖印。独立政令与速批沿用旧规则。待答传票本身保存在 files 中，刷新或恢复晶板不会重抽。死亡即结束当面追问，原卷已排期的跨季后果继续生效。
- 固定入口包括 forge_evt_seal 的查印、forge_evt_witness 的交钥匙与反审讯。另有 forge_evt_grain、forge_evt_ranks、forge_evt_chorus、forge_evt_widows、forge_evt_pardon 等的查案分支。gate、staff、knock、cantor 可通往 oath，reverse 可通往 staff。已到第二步时停止。
- 独立挂载表如下，未列出的旧选项保持原状。

| 来源 | 选项 | 质询目标 | 条件 |
| --- | --- | --- | --- |
| `bureau_evt_vigil` | 2 · 拒绝质询，逐客封门 | `forge_evt_gate` | 必问 |
| `bureau_evt_blacklist` | 1 · 由替身出席自己的葬礼 | `forge_evt_knock` | 必问 |
| `crusade_evt_seizure` | 1 · 接受密供，保留拨款署 | `forge_evt_staff` | 必问 |
| `crusade_evt_knife` | 1 · 交出私库，赎回整份名单 | `forge_evt_knock` | 0.65 |
| `legend_evt_convoy_1` | 1 · 保护泰拉近轨储备 | `forge_evt_regent` | 0.5 |
| `forge_evt_witness` | 2 · 在副本上改写囚车的去向 | `forge_evt_reverse` | 必问 |
| `forge_evt_widows` | 1 · 封存婚册，重查死亡日期 | `forge_evt_reverse` | 0.45 |

### 新 eventId 与标记清单

下表收录所有新增事件和两类标记。审校一栏列出出身及派系，所有来文另可由上文列出的圣物启用提示。标记从实际命中的选项或随机分支写入。

| eventId | 标题 | 类型 | 审校 | 延迟目标 | 写入标记 |
| --- | --- | --- | --- | --- | --- |
| `forge_evt_grain` | 风干的余粮 | 伪报 | admin / administratum | `forge_evt_sacks` · 2 季 | `world_forge_sacks` |
| `forge_evt_light` | 归航礼炮 | 伪报 | navy / custodes | `forge_evt_roadstead` · 2 季 | `world_forge_roadstead` |
| `forge_evt_ranks` | 无一缺席 | 伪报 | guard / inquisition | `forge_evt_colors` · 3 季 | `world_forge_colors` |
| `forge_evt_ice` | 死者要求换防 | 真报 | guard / inquisition | — | — |
| `forge_evt_chorus` | 大合唱缺一席 | 伪报 | church / inquisition | `forge_evt_echoes` · 2 季 | `world_forge_echoes` |
| `forge_evt_kiln` | 从不熄灭的炉火 | 伪报 | mars / administratum | `forge_evt_sacks` · 3 季 | `world_forge_sacks` |
| `forge_evt_shift` | 工人多活了一天 | 真报 | mars / administratum | — | — |
| `forge_evt_seal` | 请归还空白敕书 | 伪报 | ordo / custodes | `forge_evt_colors` · 2 季 | `world_forge_colors`、`personal_forge_watch` |
| `forge_evt_reef` | 沉船的潮汐 | 伪报 | navy / inquisition | `forge_evt_roadstead` · 3 季 | `world_forge_roadstead` |
| `forge_evt_widows` | 寡妇们的第二次婚礼 | 伪报 | admin / administratum | `forge_evt_sacks` · 2 季 | `world_forge_sacks` |
| `forge_evt_keel` | 尚未诞生的旗舰 | 真报 | navy / custodes | — | — |
| `forge_evt_pardon` | 四份赦免 | 伪报 | church / inquisition | `forge_evt_echoes` · 3 季 | `world_forge_echoes` |
| `forge_evt_flank` | 请向友军开火 | 伪报 | guard / custodes | `forge_evt_colors` · 2 季 | `world_forge_colors` |
| `forge_evt_lenses` | 千眼失明 | 伪报 | mars / administratum | `forge_evt_colors` · 3 季 | `world_forge_colors` |
| `forge_evt_breath` | 无人称颂的圣名 | 真报 | church / inquisition | — | — |
| `forge_evt_witness` | 明日的证人 | 伪报 | ordo / custodes | `forge_evt_colors` · 2 季 | `world_forge_colors`、`personal_forge_watch` |
| `forge_evt_sacks` | 库门上挂着国玺 | 追报 | — | — | — |
| `forge_evt_roadstead` | 航标亮在舰腹里 | 追报 | — | — | — |
| `forge_evt_colors` | 换岗的人提着你的手令 | 追报 | — | — | — |
| `forge_evt_echoes` | 传声筒里的人口普查 | 追报 | — | — | — |
| `forge_evt_gate` | 请把双手放在桌面 | 面圣 | — | — | — |
| `forge_evt_staff` | 你的幕僚就站在身后 | 面圣 | — | — | — |
| `forge_evt_ledger` | 只算活人的账 | 面圣 | — | — | — |
| `forge_evt_cantor` | 谁教你改动经文 | 面圣 | — | — | — |
| `forge_evt_knock` | 葬礼上少了一具尸体 | 面圣 | — | — | — |
| `forge_evt_regent` | 还缺一艘船 | 面圣 | — | — | — |
| `forge_evt_reverse` | 第一份伪报是谁教的 | 面圣 | — | — | `personal_forge_confessed` |
| `forge_evt_oath` | 圣誓的最后一个字 | 面圣 | — | — | — |

world_forge_sacks、world_forge_roadstead、world_forge_colors、world_forge_echoes 跨代记载旧案。personal_forge_watch 与 personal_forge_confessed 仅保留至本任结束。

运行 `node --test tests/docket.test.mjs` 验证真伪、线索、旁注、延议、跨任期追报、追问上限及存档。另用提交 90440b9 生成在位、待继任、已继任三套存档和晶板，核对只有 deferredQueue 补空。Chromium 回归覆盖 320 × 568、320 × 720、375 × 667、390 × 844、768 × 890、900 × 850、1360 × 970，检查批前迷雾、回执、触控、双音、重载和质询中殉职。

## 下一轮建议

1. 基于已有千季回归测试统计积压惩罚与机构支援频率，观察低好感下的恢复速度。
2. 为私人颅骨任命补写任期内专属公文。
3. 为后续晶板版本保留迁移测试样本，扩展包卸载前先迁移活动公文与未结追报。
