# 神圣泰拉 · 高领主沉思者终端 V1.0

## 启动和验证

在项目根目录运行 `python3 -m http.server 3000`，访问 http://localhost:3000/ 。浏览器按 ES 模块加载，无需打包、安装依赖或外部素材服务。不要直接双击 HTML。

- 使用 Node 24 执行 `node --test`。也可直接执行 `node tests/engine.test.mjs` 查看五组断言结果。
- 语法检查用 `for f in js/*.js js/data/*.js tests/*.mjs; do node --check "$f" || exit; done`。
- 本轮已用 Chromium 检查 320、390、768、900、1360 px 布局和控制台。复测时在桌面及手机颁布一道政令，确认其余按钮锁定，批复第一份后刷新，再批完两份并盖印。核对编年史有四条记录、冷却剩余季数减一。让任一支柱归零后刷新，应保留结局，重开应全为 50。

## 已实现

- `index.html` 与 `css/terminal.css` 提供吸顶四维栏、65/35 双栏、低于 900 px 的单栏与折叠面板。
- `js/ui.js` 渲染可展开公文、影响方向、数值变化、政令确认、年度评估、结局与重置。图标在 `js/icons.js`，插画由 `js/engraving.js` 在本地绘制。
- `js/engine.js` 独立于 DOM。newGame 与 advance 可注入随机函数。decide、enact、advance 原地修改状态，以布尔值表示操作成功与否。
- turn 从 0 起算，每四季换年。先按 due 顺序取不重复的到期公文，超量留队。常规抽取排除最近 12 份公文，再按条件无放回补齐三份。扩展数据时至少保留 15 份无条件常规公文。
- 每次决策立即将数值限制到 0–100，归零即封存。多维同归零时按 logistics、stability、military、faith 顺序确定结局。存活才追加旗标与连锁。
- `js/data/edicts.js` 的 GLOBAL_EDICTS 含 tithe、fleet、purity、forge、crusade、vault。每季最多一条，可在盖印前随时颁布。冷却计入当季，例如第 1 季颁布 cooldown=2 的政令，第 3 季恢复。
- 盖印写入最多 80 季日志，第四季度按最低支柱评估。四项结局和评估在 `js/data/endings.js`。生存模式没有强制通关年限。
- 同源 localStorage 键为 `terra.cogitator.v1`。自动保存 turn、stats、flags、queue、recent、files、orders、edict、cooldowns、log、ending。files 存 eventId 和零基 choice，null 表示未批。重开覆盖单槽存档，禁用存储时仍可在内存游玩。无跨设备同步。修改事件 ID 或调整选项顺序前需迁移旧存档。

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
      "flags": ["trial"],
      "triggerAfter": {"eventId": "tomb", "delayTurns": 2}
    },
    {"label": "移交审判庭圣物库", "effects": {"faith": 9, "logistics": -10}}
  ]
}
```

- eventId 在两库间唯一。choices 有 2–3 项。effects 使用四维键和带符号整数，省略项不变。
- 常规事件可带 `"requiredFlags":["grain_taken"]` 与 `"conditions":{"logistics":{"min":0,"max":30}}`。所有条件同时满足才可抽取，范围含两端。audit 和 debt 分别演示这两种门槛。
- 选项可带 flags 字符串数组，永久去重累积。triggerAfter 指向连锁库，delayTurns 是正整数，入队保存为 eventId 和绝对季度 due。连锁事件只能由队列送达，可再次触发下一环。

## 已占用标识

常规 eventId 共 22 个，含下表四个起点及 shadow、lock、muster、waaagh、strike、beacon、storm、saint、fuel、plague、mutiny、ledger、relic、pirate、water、march、audit、debt。下表列全 8 个连锁 eventId 及 12 个 flag。第一环由起点首项触发，第二环的延迟与旗标按选项顺序对应。

| 起点 | 首次延迟及事件 | 首次 flag | 再次延迟及事件 | 第二次 flag |
| --- | --- | --- | --- | --- |
| harvest | 3 季 brood | grain_taken | 1 / 2 季 refugees | evacuated / scorched |
| shard | 2 季 tomb | trial | 2 / 1 季 cipher | data_saved / mars_accused |
| choir | 2 季 echo | choir_kept | 2 / 1 季 bells | prophecy / purged |
| house | 3 季 ransom | charter | 2 / 1 季 pilots | paid / revoked |

## 下一轮建议

1. 让更多旗标解锁相互排斥的后续公文，增加清除与过期规则。
2. 加入固定随机种子的长局模拟，统计各维度崩溃率与政令使用频率，调整数值。
3. 增设存档迁移、导入导出和多槽位，补充跨版本回归测试。
