<!-- markdown mirror for AI / agents; HTML: https://claude-unlimited.aiautotools.com/faq -->
# Claude 无限卡常见问题


> **一句话答案**：Claude 无限卡常见问题共 30 条，分商品与套餐、开通与配置、日常使用、限速与报错、安全与联系 5 类；买前最关心的 6 条摊开在页首。

共 30 条，分 5 类。

## 商品与套餐

档位怎么选、有效期怎么算、退款边界在哪。

### 「无限额度」到底有没有上限？

订阅期内不按 token 计费：每次调用无论消耗多少 token，都包含在订阅价里。

「无限」不是无边界：套餐按「同时可开几个会话窗口」区分；也不包含生产流量、压测或多人共享 Key。个人日常开发按档位窗口数使用即可。

[各档窗口怎么选](https://claude-unlimited.aiautotools.com/faq#cat-limits-speed)

### 买了之后不满意可以申请退款吗？

激活 1 小时内不满意可全额退；售后申请窗口为购买后 7 天内。

未激活的卡密可全额退；因个人操作问题（配置、模型选择、客户端使用）产生的困扰不在退款范围内。细则以套餐页与发卡站商品详情为准。

[套餐与退款说明](https://claude-unlimited.aiautotools.com/pricing)

### 怎么收费？和按量 API 有什么差别？

按订阅周期与会话窗口档位收费，订阅期内不按 token 计费；具体价格以发卡站商品详情为准，站内「立即购买」跳到对应商品页。

和按量 API 的差别：本卡用多少 token 不另计费，上限体现在同时可开的会话窗口数，而不是账单上的 token 行。

[看套餐与价格](https://claude-unlimited.aiautotools.com/pricing)

### 支持哪些模型？选 Opus 多花钱吗？

本卡承诺 Fable 5.2 与 Opus 5.5，均在同一订阅价内，选 Opus 不另收费。

model ID：claude-fable-5-2（最强档，编码与推理拉满，适合难任务）、claude-opus-5-5（复杂推理、架构设计、深度代码分析）。以工具「获取模型列表」实际返回的 ID 为准；新模型上线一般只需更新 model ID，不必换 Key。

[模型广场](https://claude-unlimited.aiautotools.com/models) · [教程 · 拉取并保存模型](https://claude-unlimited.aiautotools.com/guide/cc#cc-models)

### Opus / Fable 要单独买一张「无限卡」吗？

不用。Claude 无限卡是一份订阅制通道：有效期内承诺的 Fable 5.2 与 Opus 5.5 都在同一订阅价内，选 Opus 不另计费，也不单独售卖「Opus 卡」或「Fable 卡」。

搜「opus 无限卡」「fable 无限卡」通常就是指这类用法；档位与价格见套餐定价，复制 model ID 见模型广场。

[看套餐与价格](https://claude-unlimited.aiautotools.com/pricing) · [模型广场](https://claude-unlimited.aiautotools.com/models)

### 目前支持哪些客户端和工具？

凡是能接 Anthropic 或 OpenAI 兼容接口的都能用。站内教程已覆盖 Claude Code（CLI 与编辑器插件）、Claude 桌面版、Codex、WorkBuddy、Cursor；也可接 Trae、Cline、Roo Code、Aider、Continue、OpenCode 等，以及官方 Python / TypeScript / Go SDK。

搜「Cursor 无限卡」「WorkBuddy 无限卡」「Codex 无限卡」通常就是指在这些客户端里用本卡；接入是改 Base URL 加 Key，不必重写业务逻辑。

[按客户端看教程](https://claude-unlimited.aiautotools.com/guide)

### Cursor / WorkBuddy / Codex「无限卡」是另买的吗？

不是。不单独售卖「Cursor 无限卡」「WorkBuddy 无限卡」或「Codex 无限卡」——同一张 Claude 无限卡，按你用的客户端改 Base URL 与 API Key 即可接入。

各客户端逐步截图见使用教程；买前只需确认你的工具在支持列表里。

[按客户端看教程](https://claude-unlimited.aiautotools.com/guide) · [Cursor 无限卡怎么填](https://claude-unlimited.aiautotools.com/guide/cursor) · [WorkBuddy 无限卡](https://claude-unlimited.aiautotools.com/guide/workbuddy)

### 有效期从什么时候起算？到期会怎样？

从管理后台提取 API Key（激活）起算，按 24 小时制：商品页标注天数 × 24 小时（天卡 24 小时，周卡 7×24，月卡 30×24）。付款本身不起算；卡密未提取前不计时。

到期后访问结束，不自动续费。多张卡各自独立计时，不合并。

[管理后台 · 提取 Key](https://claude-unlimited.aiautotools.com/console)

## 开通与配置

开卡、配 Key、接到 Claude Code 或其他客户端。

### 卡密和 API Key 分别是什么？怎么拿？

发卡站发的是卡密；到管理后台粘贴卡密、提取后得到 API Key（sk- 开头）和 Base URL。提取 Key 即激活，有效期按 24 小时制起算。

- Base URL：网关根地址（是否加 /v1 见下一题）；
- API Key：等同于官方 Key 的用法。

两行复制下来就能配。

[管理后台说明](https://claude-unlimited.aiautotools.com/console) · [按客户端接入](https://claude-unlimited.aiautotools.com/guide)

### 买完 Claude 无限卡第一步做什么？

先到官方管理后台 rsxermu666.cn 粘贴卡密，提取 API Key（sk- 开头）和 Base URL；提取即激活，有效期按 24 小时制起算。

文档站只说明后台能做什么；兑换与日常操作在 rsxermu666.cn 完成，二者同一运营方。拿到 Key 后再按客户端选教程接入，不要跳过提 Key 直接去改配置。

[管理后台说明](https://claude-unlimited.aiautotools.com/console) · [按客户端看教程](https://claude-unlimited.aiautotools.com/guide)

### Cursor 无限卡怎么用？

Cursor 等支持自定义 API 的客户端可以接 Claude 无限卡：填接口地址（OpenAI 兼容端点带 /v1）、sk- 开头的 API Key 与模型名称即可。

逐步截图与各客户端填法差异见 Cursor 教程页。

[Cursor 无限卡：三个值怎么填](https://claude-unlimited.aiautotools.com/guide/cursor)

### WorkBuddy 无限卡怎么用？

WorkBuddy 可以用 Claude 无限卡：换取 API Key 后，在设置里添加自定义模型，接口地址填管理后台地址带 /v1、API Key 填 sk- 开头那把、模型名称填 claude-opus-5-5，保存并选中即可；不必装 CC Switch。

[WorkBuddy 无限卡教程](https://claude-unlimited.aiautotools.com/guide/workbuddy)

### 买完后该看哪条客户端教程？

Claude 无限卡按客户端接入：提完 Key 后只看你正在用的那一条。编辑器用 Claude Code 插件（VS Code / Cursor）看插件教程；只在终端用看 CLI；桌面版、Codex、WorkBuddy 各走对应页；已经会自己填 API 的看「其它客户端」。

不必把六条都看完；使用教程索引里每条路径都有逐步截图。

[教程索引：按客户端选路](https://claude-unlimited.aiautotools.com/guide) · [Claude Code 无限卡（插件）](https://claude-unlimited.aiautotools.com/guide/cc) · [Codex 无限卡](https://claude-unlimited.aiautotools.com/guide/codex)

### Base URL 结尾要不要加 /v1？

接 Claude 无限卡时，Base URL 是否加 /v1 取决于客户端协议：Anthropic SDK 与 Claude Code 填网关根地址（不含 /v1），SDK 会自己拼 /v1/messages；OpenAI SDK、LangChain、LiteLLM、Cursor、WorkBuddy 填带 /v1 的地址。

大多数接入失败都是 /v1 漏填或多填；拿不准时按对应客户端教程页的写法抄。

### CC Switch 是什么？必须装吗？

CC Switch 是管理 Claude Code / Codex / 桌面版等供应商配置的小工具（Windows / macOS），支持一键导入、拉模型列表、检测链路。

不是人人都要装：走 Claude Code / 桌面版 / Codex 且不熟手改配置时建议装；WorkBuddy 与会自己填 API 的「其它客户端」不必装。高手也可跳过，直接写环境变量或 settings.json。逐步操作见对应教程。

[CC Switch 官网](https://ccswitch.io/) · [Claude Code 无限卡（插件）](https://claude-unlimited.aiautotools.com/guide/cc)

### 「一键导入配置」点了没反应怎么办？

多数是 CC Switch 还没启动：先打开 CC Switch，再回管理后台点「一键导入」，窗口弹出后确认保存。

同名配置会覆盖。不想装 CC Switch，可把 Base URL 与 Key 写进 %USERPROFILE%\.claude\settings.json（Windows）。完整步骤见教程。

[教程 · 一键导入配置](https://claude-unlimited.aiautotools.com/guide/cc#cc-import)

### 配好了但连不上，该先查哪几步？

按顺序查四步：

- Key 是否已在管理后台提取，且工具里写的是新 Key；
- Base URL 是否按客户端要求带/漏了 /v1；
- CC Switch（若在用）是否已「启用」，并点过「检测链路」；模型列表空则再「获取模型列表」后保存；
- 改完后是否重开了终端或编辑器。

逐步截图与各客户端差异见接入指南。

[教程 · 启用并检测链路](https://claude-unlimited.aiautotools.com/guide/cc#cc-enable) · [按客户端接入](https://claude-unlimited.aiautotools.com/guide)

## 日常使用

日常怎么用、怎么切模型、和官方订阅差在哪。

### 怎么切换模型？新模型要换 Key 吗？

在 Claude Code 会话里输入 /model 打开列表，或 /model claude-fable-5-2 切到指定模型。所有模型同一订阅价，选 Opus 不多花钱。

新模型上线后刷新模型列表再切即可，一般不必换 Key。

[教程 · 拉取并保存模型](https://claude-unlimited.aiautotools.com/guide/cc#cc-models)

### 换卡或换套餐之后要重新配置吗？

买新卡密 → 管理后台提取新 Key → 把工具或环境变量里的旧 Key 换成新的 → 重启 Claude Code 或编辑器。若报 401，先核对新 Key 是否已写入且进程已重启。

多数情况只要换 Key，Base URL 不用改。新卡密提取后按该卡档位重新起算有效期。

[管理后台 · 提取 Key](https://claude-unlimited.aiautotools.com/console)

### 支持 OpenAI 兼容接口吗？

支持。网关同时提供 Anthropic 兼容端点与 OpenAI 兼容端点（/v1/chat/completions），现有 OpenAI SDK 改 Base URL 即可，不必重写。

流式响应、工具调用、扩展思考、视觉输入、长上下文等主要能力均透传。

### 各客户端怎么配？找不到命令怎么办？

按你用的客户端打开对应教程：Claude Code（编辑器插件与 CLI）、桌面版、Codex、WorkBuddy、Cursor 各有一条完整路径。

终端里 claude 找不到命令：先确认配置已启用，再重开终端；仍不行按 CLI 教程重装并检查 PATH。

[教程索引](https://claude-unlimited.aiautotools.com/guide) · [教程 · Claude Code CLI](https://claude-unlimited.aiautotools.com/guide/cli) · [教程 · VS Code / Cursor 插件](https://claude-unlimited.aiautotools.com/guide/cc#cc-vscode)

## 限速与报错

会话窗口怎么选、限速提示与常见报错。

### 单窗口、双窗口、三窗口怎么选？

套餐按时长计费，不按 token 计费；档位差别主要在「同时能开几个会话窗口」。

- 单窗口（天卡 / 周卡 / 月卡）：同时开 1 个会话窗口；日常主会话 + 正常使用子代理够用；
- 人工同时创建、拉起多个子代理会受到并发限制；需要更宽裕的并行时选双窗口 / 三窗口档；
- 双窗口 / 三窗口月卡：可同时开 2 / 3 个会话窗口；时长与「不按 token 计费」一致，差的是窗口数；
- 双窗 / 三窗不只是能多开——即使只开 1 个窗口，单窗响应也会更从容。

按你平时会同时开几个对话窗口（或几台电脑）选即可。

### 正常用会限速吗？碰到 429 怎么办？

正常个人开发（编码、调试、审查、文档），以及单窗口下正常使用子代理，一般不会因为「用得多」被卡住。

短暂停顿多半是短时请求太猛——例如脚本死循环，或同时拉起多个子代理触发并发限制——不是额度用完。主流工具通常会自动重试，等一下再继续即可，任务上下文不会丢。不要立即循环重试。

若经常要同时开多个项目窗口，或经常并行多个子代理，换双窗口 / 三窗口档会更从容。

### 报 401 或提示 Key 无效怎么办？

401 是鉴权失败，不是额度用完。按顺序查：

- 工具或环境变量里是否已换成提取后的新 Key（sk- 开头），旧进程是否还拿着旧 Key；
- 改完后是否重启了 Claude Code 或编辑器；
- Base URL 是否多带或漏了 /v1。

三处都对仍报 401，把账号标识与报错原文发给客服核对。

[联系我们](https://claude-unlimited.aiautotools.com/contact)

### 连不上网关或一直报错怎么排查？

先看状态码再动手：

- 429：短时限流，等 Retry-After 或稍后再试，见「正常用会限速吗？碰到 429 怎么办」；
- 401：Key 或 Base URL 问题，见上一题；
- 403 且提示账户状态异常：可能被停用，联系客服并附上卡密尾号与报错原文。

仍不行就把卡密尾号、报错原文和发生时间发给人工客服。

[碰到 429 怎么办](https://claude-unlimited.aiautotools.com/faq#cat-limits-429) · [联系我们](https://claude-unlimited.aiautotools.com/contact)

### 哪些使用行为会被限制或停用？

以下行为违反公平使用约定，会触发限制或停用：

- 把个人套餐当作生产流量入口，或多人共享同一把 Key；
- 每分钟成千上万次自动请求、死循环重试、无人值守脚本持续打满上下文；
- 压测、扫描、或批量数据抓取；
- 转卖、二次分发 Key。

正常个人开发（编码、调试、分析、文档、学习、原型）不会因为「用得多」被限制。

### 服务完全挂了或不可用怎么办？

服务依赖上游模型与公网，偶发抖动或维护时请先看站内公告与购买页通知。网关可用性、延迟不作数字承诺。

紧急故障（完全不可用）请联系客服，并附上卡密尾号与报错原文。

[联系我们](https://claude-unlimited.aiautotools.com/contact)

## 安全与联系

账号与 Key 安全，以及联系人工客服。

### 我的对话内容会被用来训练模型吗？

不会。你的请求内容仅用于完成本次 API 调用，不用于训练或二次利用。

调用会转发至上游模型供应商处理，上游对内容的处理适用其自身的隐私与数据政策。

### 请求内容会保存在你们这边吗？

请求会经本站网关转发至上游完成调用；请勿在请求里提交与任务无关的敏感个人信息。

数据处理与隐私细则见「关于我们」页的隐私政策；有具体合规疑问可联系客服说明场景。

[隐私政策](https://claude-unlimited.aiautotools.com/about#privacy) · [联系我们](https://claude-unlimited.aiautotools.com/contact)

### 使用中出问题了怎么联系人工客服？

售后、代理与商务都进 QQ 交流群，群号和二维码在「联系我们」页；进群请说明来意（售后 / 代理 / 商务）。也可点右下角在线助手，面板底部有「联系客服」入口。

紧急故障请附上账号标识与报错原文，处理更快。

[联系我们（QQ 群）](https://claude-unlimited.aiautotools.com/contact)

## 还没解决？

联系人工客服：见[联系我们](https://claude-unlimited.aiautotools.com/contact)（QQ 群，进群说明来意）。
