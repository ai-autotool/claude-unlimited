<!-- markdown mirror for AI / agents; HTML: https://claude-unlimited.aiautotools.com/ -->
# Claude 无限卡

> **一句话答案**：Claude 无限卡是独立运营的第三方 API 网关：订阅期内调用 Claude 不按 token 计费，按固定订阅价收费，Fable 5.2 与 Opus 5.5 同价通用。接入只需改 Base URL 与 API Key，Claude Code、Cursor、Codex 等客户端直接可用。

## 套餐与价格

有效期内不限次数调用 Fable 5.2 与 Opus 5.5，不按 token 计费；差别主要在时长与同时可开几个会话窗口。边界与退款细则见[套餐定价](https://claude-unlimited.aiautotools.com/pricing)。

| 档位 | 有效期 | 价格 | 卖点 |
|---|---|---|---|
| 天卡 | 1 天 | ¥14.5 | 先试一天 |
| 周卡 | 7 天 | ¥80 | 赶一个小项目 |
| 月卡 | 30 天 | ¥145 | 日常主力 |
| 双窗口月卡 | 30 天 | ¥185 | 并行两个会话 |
| 三窗口月卡 | 30 天 | ¥225 | 多开更从容 |

## 买之前先确认

下单前最常问的几条；完整分类与更多细节见[常见问题](https://claude-unlimited.aiautotools.com/faq)。

### Opus / Fable 要单独买一张「无限卡」吗？

不用。Claude 无限卡是一份订阅制通道：有效期内承诺的 Fable 5.2 与 Opus 5.5 都在同一订阅价内，选 Opus 不另计费，也不单独售卖「Opus 卡」或「Fable 卡」。

搜「opus 无限卡」「fable 无限卡」通常就是指这类用法；档位与价格见套餐定价，复制 model ID 见模型广场。

[看套餐与价格](https://claude-unlimited.aiautotools.com/pricing) · [模型广场](https://claude-unlimited.aiautotools.com/models)

### Cursor / WorkBuddy / Codex「无限卡」是另买的吗？

不是。不单独售卖「Cursor 无限卡」「WorkBuddy 无限卡」或「Codex 无限卡」——同一张 Claude 无限卡，按你用的客户端改 Base URL 与 API Key 即可接入。

各客户端逐步截图见使用教程；买前只需确认你的工具在支持列表里。

[按客户端看教程](https://claude-unlimited.aiautotools.com/guide) · [Cursor 无限卡怎么填](https://claude-unlimited.aiautotools.com/guide/cursor) · [WorkBuddy 无限卡](https://claude-unlimited.aiautotools.com/guide/workbuddy)

### 目前支持哪些客户端和工具？

凡是能接 Anthropic 或 OpenAI 兼容接口的都能用。站内教程已覆盖 Claude Code（CLI 与编辑器插件）、Claude 桌面版、Codex、WorkBuddy、Cursor；也可接 Trae、Cline、Roo Code、Aider、Continue、OpenCode 等，以及官方 Python / TypeScript / Go SDK。

搜「Cursor 无限卡」「WorkBuddy 无限卡」「Codex 无限卡」通常就是指在这些客户端里用本卡；接入是改 Base URL 加 Key，不必重写业务逻辑。

[按客户端看教程](https://claude-unlimited.aiautotools.com/guide)

### 「无限额度」到底有没有上限？

订阅期内不按 token 计费：每次调用无论消耗多少 token，都包含在订阅价里。

「无限」不是无边界：套餐按「同时可开几个会话窗口」区分；也不包含生产流量、压测或多人共享 Key。个人日常开发按档位窗口数使用即可。

[各档窗口怎么选](https://claude-unlimited.aiautotools.com/faq#cat-limits-speed)

### 有效期从什么时候起算？到期会怎样？

从管理后台提取 API Key（激活）起算，按 24 小时制：商品页标注天数 × 24 小时（天卡 24 小时，周卡 7×24，月卡 30×24）。付款本身不起算；卡密未提取前不计时。

到期后访问结束，不自动续费。多张卡各自独立计时，不合并。

[管理后台 · 提取 Key](https://claude-unlimited.aiautotools.com/console)

### 买了之后不满意可以申请退款吗？

激活 1 小时内不满意可全额退；售后申请窗口为购买后 7 天内。

未激活的卡密可全额退；因个人操作问题（配置、模型选择、客户端使用）产生的困扰不在退款范围内。细则以套餐页与发卡站商品详情为准。

[套餐与退款说明](https://claude-unlimited.aiautotools.com/pricing)

## Claude 无限卡怎么接入

买完先到 rsxermu666.cn 提 API Key，再按客户端选一条路接入。下面路径卡与[使用教程](https://claude-unlimited.aiautotools.com/guide)索引相同，逐步截图在各场景页。

- [Claude Code 插件](https://claude-unlimited.aiautotools.com/guide/cc) — 同一款 Anthropic 官方插件，VS Code 和 Cursor 都能装。图形界面用，比命令行更好上手。（10 步 · 一键导入）
- [Claude Code CLI](https://claude-unlimited.aiautotools.com/guide/cli) — 终端里的 Claude Code。官方脚本装 CLI，两个环境变量接上网关，装完就能直接用。（9 步 · 装 CLI + 变量）
- [Claude 桌面版](https://claude-unlimited.aiautotools.com/guide/desktop) — 桌面版要单独建一个供应商并开路由，比 Claude Code 多两步。装完桌面版客户端即可用，也不用翻墙。（13 步 · 新增供应商）
- [Codex](https://claude-unlimited.aiautotools.com/guide/codex) — Codex 多两个关键动作：上游格式必须选 Anthropic Messages，配置完必须彻底重启 Codex 才会生效。（11 步 · 新增供应商）
- [WorkBuddy](https://claude-unlimited.aiautotools.com/guide/workbuddy) — 最省事的一条路，不用装 CC Switch，也不用开路由。三个值填进 WorkBuddy 的自定义模型里就行。（3 步 · 自定义模型）
- [其它客户端](https://claude-unlimited.aiautotools.com/guide/cursor) — 已经会自己填 API 的人看这一页：三个值怎么填、各客户端的差异，一次说清。（三个值 · 两张速查表 · 手动填值）

## 买之后经常问

买完后最常问的几条；完整开通分类与更多细节见[常见问题](https://claude-unlimited.aiautotools.com/faq#cat-setup)。

### 买完 Claude 无限卡第一步做什么？

先到官方管理后台 rsxermu666.cn 粘贴卡密，提取 API Key（sk- 开头）和 Base URL；提取即激活，有效期按 24 小时制起算。

文档站只说明后台能做什么；兑换与日常操作在 rsxermu666.cn 完成，二者同一运营方。拿到 Key 后再按客户端选教程接入，不要跳过提 Key 直接去改配置。

[管理后台说明](https://claude-unlimited.aiautotools.com/console) · [按客户端看教程](https://claude-unlimited.aiautotools.com/guide)

### Base URL 结尾要不要加 /v1？

接 Claude 无限卡时，Base URL 是否加 /v1 取决于客户端协议：Anthropic SDK 与 Claude Code 填网关根地址（不含 /v1），SDK 会自己拼 /v1/messages；OpenAI SDK、LangChain、LiteLLM、Cursor、WorkBuddy 填带 /v1 的地址。

大多数接入失败都是 /v1 漏填或多填；拿不准时按对应客户端教程页的写法抄。

### CC Switch 是什么？必须装吗？

CC Switch 是管理 Claude Code / Codex / 桌面版等供应商配置的小工具（Windows / macOS），支持一键导入、拉模型列表、检测链路。

不是人人都要装：走 Claude Code / 桌面版 / Codex 且不熟手改配置时建议装；WorkBuddy 与会自己填 API 的「其它客户端」不必装。高手也可跳过，直接写环境变量或 settings.json。逐步操作见对应教程。

[CC Switch 官网](https://ccswitch.io/) · [Claude Code 无限卡（插件）](https://claude-unlimited.aiautotools.com/guide/cc)

### 配好了但连不上，该先查哪几步？

按顺序查四步：

- Key 是否已在管理后台提取，且工具里写的是新 Key；
- Base URL 是否按客户端要求带/漏了 /v1；
- CC Switch（若在用）是否已「启用」，并点过「检测链路」；模型列表空则再「获取模型列表」后保存；
- 改完后是否重开了终端或编辑器。

逐步截图与各客户端差异见接入指南。

[教程 · 启用并检测链路](https://claude-unlimited.aiautotools.com/guide/cc#cc-enable) · [按客户端接入](https://claude-unlimited.aiautotools.com/guide)
