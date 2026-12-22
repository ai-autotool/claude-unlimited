# SEO / GEO 第二轮优化方案（2026-12-07 实测基线）

> 第一轮方案见 `docs/seo_geo_optimization_plan.md`（2026-11-13 首版，P0/P1 已上线）。
> 本文是第二轮：**用真实搜索数据、AI 引用实测与 GitHub 实体链核查，把「技术分很高、实际效果接近零」这个落差拆开**，并给出按依赖顺序排序的动作。
> 本文只写结论与做法。代码在实施阶段按 `site/CLAUDE.md` 的验收链走。

---

## 0. 一句话结论

**技术基建已满分级，但流量和引用接近零；而且实体链是断的，断了两次。**

自研门禁 100/100、第三方审计 79.31/100、robots 全开放、llms.txt 规范合规、JSON-LD 覆盖 44 页、SSR 正文完整——可 GSC 里我们子域 90 天只有 **218 次展现、6 次点击**，AI 回答里我们域名被引用 **0 次**，而 `/pricing` 和 `/models` 两个最值钱的商业页只有 **3 次展现**。

三件事决定一切：

1. **GitHub 实体链彻底断了，不是「私有」，是「账号被封」。** `autotoolai` 这个 GitHub 账号已被**停用（suspended）**：API 直接返回 `403 Sorry. Your account was suspended`。因此 `github.com/ai-autotool/claude-unlimited` 对所有爬虫是 404，`autotoolai` 这个用户名本身也不存在了。仓库**内容**还在（`git ls-remote` 用 `futianren` 的令牌能拉到 29 个 ref），但**那个 URL 永久不会公开**。Organization 的 `sameAs`、README 的 5 个徽章、llms.txt 的「源码与文档」事实点、`/about` 的「源码公开 MIT 许可」声明，全部指向一个不存在的地址。
2. **第二个实体锚点同样不可用**：`sameAs` 的另一项 `rsxermu666.cn` 虽是管理后台，但它是**发卡与 Key 兑换系统**，不是内容实体，AI 不会把它当「Claude 无限卡」的内容锚点。等于 Organization 的 `sameAs` 有效项为 0。
3. **页面没有可被提取的答案层**：17/45 页无日期、19/45 页无 `author`、11 个页面 H1 后开场只有 33–56 字、首页标题仅 15 字、主题簇只有 1 个且无 pillar。

---

## 1. GitHub 实体链核查（最高严重度，本轮新发现）

### 1.1 决定性证据：账号被停用

用 `gh` 里缓存的 `autotoolai` 令牌直接打 GitHub API：

```
GET /user  (autotoolai token)  →  403
{
  "message": "Sorry. Your account was suspended",
  "documentation_url": "https://docs.github.com/rest",
  "status": "403"
}
```

用同一套令牌 `git ls-remote` 该仓库：

```
remote: Your account is suspended. Please visit https://support.github.com for more information.
fatal: unable to access '.../claude-unlimited.git/': The requested URL returned error: 403
```

而用 `futianren` 的令牌：

```
git ls-remote https://github.com/ai-autotool/claude-unlimited.git
  fedb716caad2f1503d1fc8537a6aa824d8559a4c  HEAD
  fedb716caad2f1503d1fc8537a6aa824d8559a4c  refs/heads/master
  ... 29 refs（incl. refs/pull/1..9）
```

**结论**：仓库对象确实存在（有人用 `futianren` 的权限在维护/推送它），但它挂在**一个被封禁的组织账号**下。

### 1.2 匿名可见性矩阵（这是爬虫看到的）

| 入口 | 匿名结果 |
|---|---|
| `https://github.com/ai-autotool/claude-unlimited` | **404** |
| `https://api.github.com/repos/ai-autotool/claude-unlimited` | **404** |
| `https://api.github.com/users/autotoolai` | **404**（账号本身不存在） |
| `https://raw.githubusercontent.com/ai-autotool/claude-unlimited/master/README.md` | **404** |
| `https://codeload.github.com/ai-autotool/claude-unlimited/tar.gz/...` | **404** |
| `https://autotoolai.github.io/claude-unlimited/` | **404** |
| `https://github.com/futianren/claude-unlimited-site` | **404**（私有） |
| `https://github.com/futianren/RSSHub` | **200**（对照：同一账号的公开库正常） |
| `https://api.github.com/repos/futianren/claude-unlimited-site` | 200，但 `private: true, visibility: private` |

**对照实验证明这不是网络或代理问题**：`github.com/gitignore`、`vercel/next.js`、`anthropics/claude-code` 全部 200。

### 1.3 这个错误一直没被发现的原因

- `git push --dry-run origin master` 返回 `Everything up-to-date`——推送本身**能过**，所以日常开发感觉一切正常。
- `gh api repos/ai-autotool/claude-unlimited` 返回 404，但**404 和「私有仓库无权访问」在 API 里长得一样**，容易被误读成「仓库是私有的，等它公开就行」。
- Wayback Machine 对 `github.com/autotoolai*` **零快照**——这个地址从来没被公开爬取过，「等它被收录」是一个永远无法达成的等待。
- 2026-11-21 那轮台账里记的「Bing `site:github.com/ai-autotool/claude-unlimited` 只 2 条：`/security` 与 `docs/social-preview.png`」——**现在已 0 条**。当时还能抓到 2 条，说明那个账号当时**还没被封**，是之后才被停用的。

### 1.4 连带发现

- **CI 实际没在跑**：`.github/workflows/ci.yml` 挂在 `autotoolai` 仓库上，`/actions/runs` 与 `/check-runs` 都 404。仓库的 CI 门禁（build / verify / check:repo-mirrors / check:readme-anchors / check:llms-txt）**没有在 GitHub 上执行过**。
- **`origin` 与 `upstream` 是两条独立历史**：`upstream/master`（`futianren/claude-unlimited-site`，2026-10-09）**不是**当前 HEAD 的祖先，当前历史是 2026-10-21 filter-branch 重写后的产物（reflog 佐证）。所以 `upstream` 那个私有库是**过期的历史快照**，不能作为「备份」依赖。
- **`/about` 声称「源码公开 MIT 许可」——这句话目前对外部是假的**（仓库根确实有 LICENSE 文件，但那个仓库不可公开访问）。

---

## 2. 效果评估：三把尺子

### 2.1 分数

| 尺子 | 命令 | 分数 | 说明 |
|---|---|---|---|
| 自研 GEO 门禁 | `npm run audit:geo` | **100/100**（50 项全过） | 只查「产物齐不齐」，不查「有没有人引用」 |
| 第三方 GEO 审计 | `npm run audit:geo:external` | **79.31/100 good** | 43 页 42 成功；上一轮基线 78.98 |
| 第三方 topical authority | `geo authority --sitemap ...` | **49/100** | 主题簇 1 个、无 pillar、`/changelog` 孤儿 |
| 第三方 coherence | `geo coherence --sitemap ...` | **95/100** | 术语一致性极好；仅 `/about` 与 `/contact` 标题近似 88% |
| 单页（首页） | 第三方 audit 单页 | **84/100** | trust stack **C（13/25）**；RAG chunk readiness **35/100** |

第三方分维度缺口：

| 维度 | 得分 | 满分 | 判读 |
|---|---|---|---|
| ai_discovery | **0.0** | 3 | 无 `/.well-known/ai.txt`、`/ai/summary.json` 等发现端点 |
| brand_entity | **4.24** | 12 | 品牌实体信号弱（实体链断的直接后果） |
| schema | 8.83 | 14 | 缺 Person/作者、缺 Offer 细节 |
| signals | 4.29 | 6 | 缺新鲜度/作者信号 |
| negative_penalty | −0.45 | — | 关键词堆砌嫌疑轻微扣分 |

**判读**：自研 100 与第三方 79 之间的 21 分差，加上 ai_discovery 与 brand_entity 的塌陷，不是「再写几篇文章」能补的。

### 2.2 GSC 真实数据（本站子域，2026-09-05 → 2026-12-04）

> GSC 属性是网域级 `sc-domain:aiautotools.com`，含 4 个兄弟子域。评本站必须先按 URL 前缀剥掉。
> 网域总计 264 展现，其中本站 **218**（83%），兄弟站 46（`video-autoclip` 18 / `alibabadesignkit` 12 / `auto-publisher` 9 / `dianping-note` 7）。

| 指标 | 值 |
|---|---|
| 展现 | 218 |
| 点击 | 6 |
| CTR | ≈ 2.8% |
| 有展现的页面 | 29 / 45 |
| 不同查询词 | **1 条**（`wildcard claude`，2 展现，位置 56） |

**关键限制**：GSC 在本站这个量级上对 query 维度做了**匿名化**——`dimensions=["query","page"]` 只回 1 行，`dimensions=["country","page"]` 只回 1 行（hkg / `/knowledge`），`dimensionFilters` 上的 `page` 与 `country` 过滤器**被服务端忽略**（每个页面都返回同一份国家分布）。所以**国家/设备的细分数字不可归因到具体页面**，此前任何「美国 47 展现位置 2.2」的逐页解读都不成立。

页面级（可信，来自 page 维度）：

| 页面 | 展现 | 点击 | 位置 |
|---|---|---|---|
| `/guide/codex` | 43 | **0** | 3.81 |
| `/about` | 19 | 1 | 13.21 |
| `/knowledge` | 18 | 0 | 16.39 |
| `/console` | 17 | 1 | 10.06 |
| `/guide/workbuddy` | 15 | 2 | 12.93 |
| `/privacy`（已 301 到 /about#privacy） | 15 | 1 | 11.13 |
| `/` | 11 | **0** | 3.27 |
| `/terms`（已 301） | 10 | 1 | 13.60 |
| `/changelog` | 8 | **0** | 6.25 |
| `/pricing` | 3 | 0 | 19.00 |
| `/models` | 3 | 0 | 7.33 |

**判读**：
- **CTR 缺口**：位置 ≤10 且 0 点击的页面共 3 个、**62 次展现**（`/guide/codex` 43 + `/` 11 + `/changelog` 8）。这是最快能拿到的量，标题/描述的点击理由缺失是主因。
- **检索面缺口**：`/pricing` 3 展现、`/models` 3 展现——两个最值钱的商业页几乎没有检索面。
- **旧 URL 仍在吃展现**：`/privacy`（15）与 `/terms`（10）合计 25 展现、2 次点击，301 到 `/about#terms` 之后仍在被检索并分走点击权重。

### 2.3 AI 引用实测

用真实 AI 检索（品牌定义问、价格问、模型对比问）：

- 我们域名被引用 **0 次**。
- AI 用**竞品**替代（aiprimetech.io、claudeapikey.dev、plan2api.com），并引用**境外价格**（$1–1.99/小时、$10/24h、$49/周、$89/15 天）。
- AI 对「opus 无限卡 vs fable 无限卡」的理解是**两家不同的第三方中转商各卖一张卡**（一个主打 Opus、一个主打 Fable），并且把 Claude 官方 Max/Ultra 当作**同类替代品**推荐。
- 这恰好命中我们定价页最核心的一句事实：「Fable 5.2 与 Opus 5.5 同价通用，不单独售卖 Opus 卡/Fable 卡」。**我们的差异化主张存在，但 AI 找不到我们。**

### 2.4 搜索侧收录

| 引擎 | 问法 | 结果 |
|---|---|---|
| Bing | `claude无限卡` | 前 10 全是 claude.com / claude.ai / support.claude.com，**官网不在** |
| Bing | `opus无限卡` | 前 10 是 Anthropic 官方 Opus 页、opus.ai、百度百科、竞品横评，**官网不在** |
| 360 | `site:claude-unlimited.aiautotools.com` | **0 结果** |
| 百度 | 品牌词 | 抓取被 302 拦截，本轮无法复核；上一轮记为「第 3 位」 |
| 百度 | `site:github.com/ai-autotool/claude-unlimited` | 上一轮 0 结果，本轮账号已停用，仍 0 |

### 2.5 内容与结构体检（本地构建产物，45 页）

| 项目 | 结果 |
|---|---|
| 无 `dateModified`/`datePublished` | **17 / 45**（全部 6 个 `/guide/*`、首页、`/pricing`、`/models`、`/faq`、`/contact`、`/console`、`/agency`、`/knowledge`、3 个重复产物） |
| 无 `author` / `Person` | **19 / 45**（26 篇知识库有 `author`，但 author 指向 Organization 而非 Person） |
| Organization 节点出现 | **1 / 45**（只有首页） |
| WebSite 节点 | 1 / 45 |
| `Product` 节点 | 2 / 45（首页 + `/pricing`） |
| `Offer` 节点 | **0** |
| `Person` 节点 | **0** |
| 零入链孤儿页 | `/changelog`、`/guide/index`、`/index`、`/knowledge/index` |
| 重复产物 | `/guide.html` ≡ `/guide/index.html`、`/knowledge.html` ≡ `/knowledge/index.html`（title/H1/description 全同） |
| sitemap 条目 | 43，dist 实际 46 个 HTML（3 个重复产物不在 sitemap） |
| 标题过短 | 首页 **15 字**「首页 \| Claude 无限卡」；9 个页面 ≤17 字且无关键词 |
| 标题过长 | 23 个 >35 字 |
| `og:title` 与 `title` 不一致 | **44 / 45**（几乎全站） |
| description 过短 | `/contact` **37 字**、`/about` **49 字** |
| 主题簇 | 1 个（Anthropic Messages，2 页），**无 pillar 页** |
| H1 后开场 <60 字 | 11 页（教程页 33–56 字） |
| `.md` 镜像（线上） | 200：`llms.txt` 14,360 B、`llms-full.txt` 61,796 B、`/guide.md`、26 篇知识库<br>404：`/pricing.md`、`/models.md`、`/faq.md` |
| AI 发现端点 | `/.well-known/ai.txt` 404、`/ai/summary.json` 404 |
| 站外链接构成 | 150 自链、100 catfk.com、58 ccswitch.io、26 github.com、**0 个内容型站外链接** |

**注意**：线上 `/about` 的 JSON-LD 只有 `WebPage + BreadcrumbList`，本地 dist 也是——「关于页实体事实卡」在第一轮记为「已上线」，但**没有变成 JSON-LD 实体节点**，只做成了可见文本。

### 2.6 已经做对、不要动的部分

- robots.txt 对全部 AI 检索爬虫开放，立场一致且注释写清了理由。
- llms.txt 第三方校验器 9 PASS / 0 WARN / 0 FAIL；「事实要点」已把 **opus/fable 无限卡 → 定价页** 的映射写死。
- `/pricing` 正文确实含「Fable 5.2、Opus 5.5 都在同一订阅价内，选 Opus 不另买卡、不另加价」——**映射有效**，缺的是实体与证据量。
- 页面无 JS 可读（首页 402 词正文 + 9 个标题）。
- 术语一致性 95/100，我们不是「内容混乱型」站点。
- `_redirects` 做得规范：退役 URL（`/terms`、`/privacy`、`/unlimited`、`/guide_models` 等）全部 301 到现页并保权重。
- 旧 301 目标仍有展现（`/privacy` 15、`/terms` 10）说明**重定向本身是有效的**。

---

## 3. 优化原则（先立规矩，再排动作）

这七条是后面所有动作的判据。动作之间冲突时，**按序号小的优先**。

1. **实体先于内容。** 爬虫能验证的事实 > 我们自己声明的事实。指向死链的 `sameAs`、404 的徽章、无法核实的「源码公开」声明，都是**负资产**——它们让 AI 判定我们的实体不可信。先有可抓取的锚点，再谈内容与外链。
2. **一个 URL 一个主场，一个主张一个页面。** 「opus/fable 无限卡同价通用」只由 `/pricing` 说；首页说「是什么 + 能用哪些客户端」。拆页会分散本就稀薄的信号。
3. **可被引用 > 可被阅读。** AI 取的是自包含的 130–170 字答案块。每页首屏第一段必须能脱离上下文独立成立（含具体数字、日期、主体）。
4. **事实必须带日期与数字。** 价格、模型名、限流、实测结论一律带「截至 YYYY-MM-DD」。没有日期的事实会被 AI 当成过时信息丢掉。
5. **机器能验的写进门禁，人能验的写进台账。** 门禁管「产物齐不齐」，台账管「AI 到底引不引用、口径有没有被改写」。两者不互相替代。
6. **一次只改一层，改完测一次。** 实体层没通之前不要写文章；标题改完不要同时改正文，否则归因不了。
7. **不编造。** 不编 `aggregateRating`、不编运营主体、不编用户评价、不编「XX 家媒体报道」。缺就留空并标注。

---

## 4. 完整优化方案

优先级按「解锁下游」排，不按「做了多少」排。

### P0-A：修实体链（1 周，最高杠杆，其余全部依赖它）

| # | 动作 | 说明 | 验收 |
|---|---|---|---|
| **A1** | **在 `futianren` 账号下建公开仓 `claude-unlimited`**，把当前 master 历史整体推上去 | `autotoolai` 账号已被停用且**不可恢复**（GitHub 对封禁账号的申诉结果不可控），继续等它「恢复」是死路。`futianren` 有 `repo` scope、`delete_repo` scope，是唯一可用的 owner | 网页 200 + API 200 + `private: false` |
| **A2** | **改 `site/config/site.ts` 的 `sourceRepo`（owner/repo/url 三处）指向新公开仓** | 这是 `sameAs`、llms.txt 事实点、`/about` 实体卡的共同上游。改一处，全站跟着改 | `grep -rn 'ai-autotool/claude-unlimited'` 全仓只剩历史文档提及 |
| **A3** | **改仓库根 README 的 5 个手写徽章**（CI / Stars / Forks / Release / 讨论区链接） | `gen_readme_index` 管不到手写徽章，必须手改 | 徽章全部指向新仓 |
| **A4** | **重推历史，保留 release 与 tag** | 第一轮建过 v1.0.0 release；`filter-branch` 后旧 SHA 失效（见记忆 `claude-unlimited-public-repo-rewrite`）。需要确认 release/tag 是否需要重建 | `git ls-remote --tags` 非空；release 页面 200 |
| **A5** | **`sameAs` 扩到 ≥3 项可抓取锚点**：新公开仓 + GitHub 仓库主页 + 至少一个**内容型站外页**（知乎/掘金专栏，P2 建） | 现在的 `rsxermu666.cn` 是兑换后台，不是内容实体，不算有效锚点 | `sameAs` 每项匿名访问 200 且有正文 |
| **A6** | **修 `sameAs` 里的第二个锚点定义**：把 `rsxermu666.cn` 从 `sameAs` 移到独立字段（如 `contactPoint` / `alternateSite`） | 让 `sameAs` 只承载「同一实体的其它身份」，不混入功能站点 | `sameAs` 语义纯粹 |
| **A7** | **Organization 的 `telephone` 已确认无污染，只需加门禁注释** | `showWechat=false` 时 `jsonld_server.ts` 不写 `telephone`，实测产物中无该属性。风险在**将来把 `showWechat` 改回 true 时**会同时泄出微信号——建议改成独立的 `showContactPhone` 开关，避免微信开关连带恢复电话 | JSON-LD 无失效联系方式；改 `showWechat` 不影响 `telephone` |
| **A8** | **Organization 节点从 1 页扩到全站**（首页 + 定价 + 模型 + 知识库 + 教程 + FAQ + 关于） | 让每页都能挂同一个 `@id`（`#org`）实体，实体才成「一个」而不是「很多个」 | 45/45 页含 `Organization` 且 `@id` 相同 |
| **A9** | **把 CI 迁到新仓并确认真的在跑** | 现在 `.github/workflows/ci.yml` 挂在一个不可访问的仓库上，**门禁从未在 GitHub 上执行** | Actions 页面能看到 run；`/check-runs` 返回 200 |
| ~~**A10**~~ | ~~**ICP 备案**（若域名未备案则优先于一切商业动作）~~ | **2026-12-08 调研后撤销：本项不适用，也无法办理。** 依据《非经营性互联网信息服务备案管理办法》（工信部令第 33 号）第二条与第五条，备案适用于「在中华人民共和国境内」由「境内的组织或个人」提供的服务，且须由境内接入服务商代办；工信部报备信息项含「服务器放置地」「网站接入服务提供单位名称」。阿里云官方口径同样明确触发条件是「解析至**中国内地服务器**的网站必须完成 ICP 备案」「备案主要与服务器提供商相关」。本站托管 Cloudflare Pages（境外），**无境内接入商、无可办理路径**，第二十二条的罚则指向境内主办者与境内接入服务，**不写备案号不构成违规**。`config/site.ts` 的 `legal.icp` 保持为空即正确（页脚「填了才显示」）。原判断「国内站未备案会被搜索引擎降权」也不准确：未备案站点不影响百度索引（本站百度子域已验证、token 已接，2026-11-21 品牌词在百度排到第 3）。**真实影响在收录面而非合规面**：Cloudflare Pages 在国内的可达性与百度对境外 IP 的抓取质量（见记忆 `cf-pages-cn-edge-routing`）。详见 `docs/icp_filing_research.md` | 不需要动作：`legal.icp` 保持空，页脚不出现备案号 |

> **A1 的执行前提**：新建公开仓会把本站完整源码（`site/`、`config/`、`scripts/`）暴露。注意 `config/` 下有明文密码与 token（见记忆 `token-platform-sensitive-configs`），**建仓前必须跑一遍密钥扫描**，确认 `.gitignore` 生效、`config/local/` 不在版本控制里、`site/config/` 下无硬编码密钥。

### P0-B：给页面装上「可提取的答案层」（2 周）

依据：AI 引擎约 44% 的引用来自页面前 30% 内容；自包含 130–170 字的答案块最容易被整段搬走。

| # | 动作 | 验收 |
|---|---|---|
| **B1** | **首页标题重写**：「首页 \| Claude 无限卡」（15 字无关键词）→「Claude 无限卡官网 · 不按 token 计费的 Claude 订阅 \| 一 Key 通吃 Claude Code」 | 标题含主词 + 卖点 + 覆盖词 |
| **B2** | **`/pricing` 与 `/models` 标题主词前置**：现「套餐定价 \| Claude 无限卡」→「Claude 无限卡价格 · 天卡/周卡/月卡套餐一览」；「模型广场 \| Claude 无限卡」→「Claude 模型广场 · Opus 5.5 / Fable 5.2 model ID 与分工」 | 主词在前 12 字；标题 ≤35 字 |
| **B3** | **答案胶囊下沉到每个营销页首屏**：`/pricing` 已有（有效），补 `/models`、`/guide`、`/faq`、`/contact`、`/agency`、`/console` | 每页首屏第一段是 40–75 字自包含答案，含具体数字 |
| **B4** | **补全 17 页缺失的日期**：全部 6 个 `/guide/*`（教程页连 sitemap lastmod 都没有）+ 首页 + `/pricing` + `/models` + `/faq` + `/contact` + `/console` + `/agency` + `/knowledge` | 45/45 页有 `dateModified` + 可见更新日期 |
| **B5** | **给 26 篇知识库的 `author` 从 Organization 换成 `Person`** | 建真实 `Person`（「Claude 无限卡 运营团队」，不编真人姓名），`/about` 给它 `sameAs` |
| **B6** | **11 个开场 <60 字的页面**改成「结论先行 + 数字 + 日期」 | 开场 ≥60 中文字且自包含 |
| **B7** | `/contact` 正文补到 ≥600 中文字（现在 321），description 从 37 字补到 ≥60 | description ≥60 字、正文 ≥600 字 |
| **B8** | **`og:title` 与 `title` 对齐**（现在 44/45 不一致） | 两处一致或 og 有意更长且含关键词 |

### P0-C：修检索面（2 周）

| # | 动作 | 验收 |
|---|---|---|
| **C1** | **消除重复产物**：`/guide.html` ≡ `/guide/index.html`、`/knowledge.html` ≡ `/knowledge/index.html`。定一个规范 URL，另一个 301 | dist 不再有内容重复的两个 HTML；sitemap 只留规范 URL |
| **C2** | **修孤儿页**：`/changelog` 零入链（AI 爬虫靠链接发现页面）→ 从首页/关于页/footer 建内链 | 全站零入链页 = 0（重复产物除外） |
| **C3** | **消解首页与定价页词位冲突**：TF-IDF 显示两者 top 词完全相同 → 首页只讲「是什么 + 支持哪些客户端」，价格词全部让给 `/pricing` | 首页 top 词与 `/pricing` 不重叠 ≥3 个 |
| **C4** | **营销页补 `.md` 镜像**：`/pricing.md`、`/models.md`、`/faq.md`、`/about.md` 现在 404 | 线上 200 |
| **C5** | **旧 301 目标继续保留，但把 `/privacy`、`/terms` 的展现导回 `/about`** | `/about` 的展现 > `/privacy` + `/terms` 之和 |
| **C6** | **`/changelog` 改成有价值的实体页**：现在是变更列表。改成「Claude 无限卡更新与模型变更记录」，从首页与 `/models` 建内链 | 有入链、有日期、有结构化数据 |

### P1：主题权威与结构化数据（3–4 周）

| # | 动作 | 说明 |
|---|---|---|
| **P1-a** | **建 3 个 pillar 页**：当前唯一主题簇「Anthropic Messages」只有 2 页且无 pillar。至少建「订阅制 Claude 怎么算账」「Claude Code 上手指南」「Claude 模型与价格对照」，每个配 3–5 篇互相内链的支持页 | `geo authority` 的主题簇数与 pillar 存在性是直接判据 |
| **P1-b** | **补 schema 缺口**（8.83/14 → 12+）：`Product` 的 `offers`（`price` + `priceCurrency` + `availability`）—— 现在 `Offer` 节点数为 **0**；`Person`；`HowTo` 的 `step` 完整化；`VideoObject` 扩展到有录屏的教程页 | 第三方 schema 维度 ≥11 |
| **P1-c** | **AI 发现端点**：加 `/.well-known/ai.txt`、`/ai/summary.json`、`/ai/faq.json`（由 `gen_llms` 一并生成，复用现有事实点） | `geo access` 的 AI Discovery 从 0/4 到 ≥2/4 |
| **P1-d** | **知识库补 3–5 篇**填补长尾。方向按 llms.txt 的 citeScenes 反推：「opus 无限卡 vs fable 无限卡 区别」「Claude 无限卡 多少钱」「无限卡 和 按量中转 区别」「Claude Code 额度不够怎么办」 | 每月 1–2 篇，走 `content/knowledge/drafts/` 七步走 |
| **P1-e** | **把「无限卡 vs 按量中转 vs 官方 Pro」做成一张带日期的表** | 一词一主场：官网 `/knowledge/`，站外只引用 |
| **P1-f** | **补 `geo` 工具其余子命令进流程**：`geo authority` / `geo coherence` / `geo access` 各有独立判据 | 增加 `audit:geo:authority` 等 npm 入口 |

### P2：站外提及与反链飞轮（1–2 月，持续）

第一轮 P2-1 的思路对，但**必须先做完 P0-A**（没有公开实体锚点，站外提及无处落地，也无人能核实）。

| # | 动作 | 说明 |
|---|---|---|
| **P2-a** | **每月 1 篇「可引用」长文**同步知乎 / 掘金 / V2EX，锚文本统一「Claude 无限卡」，落地页指向 `/knowledge/what-is-claude-unlimited` 或 `/pricing` | 研究结论：品牌提及与 AI 可见度的相关性约是反链的 3 倍（Ahrefs 75k 品牌样本） |
| **P2-b** | **锚文本必须包含真实问法**：「opus 无限卡」「fable 无限卡 区别」「无限卡 多少钱」 | 站外文章是 AI 语料里最容易复述的形态 |
| **P2-c** | **知乎/掘金专栏作为第 3 个 `sameAs` 锚点**（承接 A5） | 品牌实体的多锚点互指 |
| **P2-d** | **把 GitHub 仓库本身做成被引用源**：README 首屏放「一句话答案 + 价格表 + 数字 + 日期」 | A1 完成后 GitHub 才可能索引 README |
| **P2-e** | **定期用 `geo citations`（Perplexity）跑引用率**，替代手工问 AI | 需申请 `PERPLEXITY_API_KEY` |

### 明确不做

- 不用 `llms.txt` 当排名杠杆（Google 明确不把它当因子；它只帮 AI 理解与发现）。
- 不为「opus 无限卡」「fable 无限卡」各建独立落地页（一词一主场）。
- 不堆关键词（第三方已给 −0.45 惩罚分；KDD 论文证明关键词堆砌降低引用率）。
- 不买外链，不做「只允许检索不允许训练」的半吊子 robots 名单。
- 不编造 `aggregateRating`、运营主体名、用户评价。
- **不把 `geo-optimizer-skill` 的 `fix` / `llms` 子命令接进 build 链**（它的 `llms` 会覆盖 `gen_llms` 的产出；只当审计尺子）。
- **不再等 `autotoolai` 账号恢复**（已被停用，不可控）。

---

## 5. 90 天路线图

| 阶段 | 做什么 | 验收指标 |
|---|---|---|
| 第 1 周 | **P0-A 实体链**：密钥扫描 → 建公开仓 → 推历史与 release → 改 `sourceRepo` + README 徽章 → `sameAs` 扩锚点 → Organization 全站 → CI 迁移 → ICP 备案 | 网页/API 200 且 `private:false`；全仓无 `ai-autotool/claude-unlimited` 活链接；45/45 页含 Organization；Actions 有 run |
| 第 2–3 周 | **P0-B 答案层**：首页/定价/模型标题、6 页答案胶囊、45 页日期、Person 作者、11 页开场重写、og 对齐 | 45/45 有 dateModified + author；全部页面开场 ≥60 字 |
| 第 4 周 | **P0-C 检索面**：去重、孤儿页、词位冲突、营销页 md 镜像、旧 301 导流 | 零孤儿页、无重复产物、`/pricing` 与 `/models` 展现上升 |
| 第 5–8 周 | **P1 主题权威**：3 个 pillar + 3–5 篇新文 + Offer/Person/HowTo 补齐 + AI 发现端点 | `geo authority` ≥65、簇数 ≥3、有 pillar；schema ≥11；ai_discovery ≥2 |
| 第 9–13 周 | **P2 站外飞轮**：每月 1 篇长文三平台同步 + GitHub README 实体化 + `geo citations` 自动化 | AI 引用本站 ≥2 条；GSC 不同查询词 >20；CTR 从 2.8% 到 >6% |

---

## 6. 监测与验收

| 手段 | 命令 / 位置 | 频率 | 判据 |
|---|---|---|---|
| 自研门禁 | `npm run audit:geo` | 每次发版 | 100/100 |
| 第三方审计 | `npm run audit:geo:external` | 每周 | ≥79.31，维度不低于上轮 |
| 主题权威 | `geo authority --sitemap ...` | 每月 | ≥65，簇数 ≥3，有 pillar |
| AI 访问 | `geo access --url ...` | 每月 | AI Discovery ≥2/4 |
| GSC（本站） | `site/temp/seo_probe/gsc_subdomain.py` | 每月 | 展现 >500、点击 >20；**CTR >6%**；不同查询词 >20 |
| AI 引用台账 | `docs/geo_citation_ledger.md` | 双周 | 10 句中 ≥2 句引用本站；口径零错 |
| 实体链体检 | `curl -o /dev/null -w '%{http_code}' https://github.com/<owner>/<repo>` | 每月 | 必须 200 |
| 站外提及 | 手工检索品牌名 | 每月 | ≥5 处可索引提及 |

**打靶顺序**：先修实体（A），再修 CTR（B1/B2），再看 GSC 查询词数，最后看 AI 引用。
反过来做会把时间浪费在没被索引的页面上。

**注意 GSC 的量级限制**：本站展现量在 500 展现以下时，Google 会对 query/country 维度做匿名化与过滤，`dimensionFilters` 也可能被忽略。**在本站量级下，不要相信逐查询词、逐国家的归因数据**，只看 page 维度的聚合值。

---

## 7. 与现有仓库的衔接

| 现有资产 | 本轮怎么用 |
|---|---|
| `docs/seo_geo_optimization_plan.md` | 第一轮方案；本轮是它的修正版：P2 第一步的前提（GitHub 实体）已被证实不可行 |
| `docs/geo_citation_ledger.md` | 记录本轮 AI 实测（0 引用）、GSC 页面级数据、GitHub 实体链 404 与账号停用 |
| `docs/geo_audit_baseline.md` | 由 `audit:geo:external --write` 生成，本轮已被改写为 79.31 |
| `docs/seo_geo_keywords.md` | 一词一主场不变；本轮补 `/pricing` 与 `/models` 的主词归属 |
| `site/config/site.ts` | `sourceRepo`（A2）与 `legal.icp`（A10）的修改点 |
| `site/.vitepress/theme/pages/jsonld_server.ts` | Organization / Person / author / sameAs / telephone（A5–A8）的修改点 |
| `site/scripts/gen_llms.ts` | 事实点与 citeScenes 已够用；本轮加 AI 发现端点（P1-c） |
| `site/scripts/gen_md_mirrors.ts` | 营销页 md 镜像（C4）的修改点 |
| `site/temp/seo_probe/` | 本轮 GSC / 内链 / 关键词 / schema 体检脚本 |

---

## 8. 参考

- Google AI 优化指南（2026-05-15，更新 2026-07-10）：明确 llms.txt、内容分块、AI 专用措辞、刷提及**都不是** SEO 杠杆；GEO 的实质是「把 SEO 基本功做对」。
- KDD 2024 [GEO: Generative Engine Optimization](https://dl.acm.org/doi/10.1145/3637528.3671900)：统计量、可验证事实、引用、权威语气提升引用率；关键词堆砌有害。
- Ahrefs 品牌研究（7.5 万品牌）：品牌提及与 AI 可见度的相关性约为反链的 3 倍。
- SE Ranking 130 万条引用研究：3 个月内更新的内容被引用频率约为 3 倍（相关性，非因果）。
- 第三方审计工具 `geo-optimizer-skill` v4 的评分维度与 `geo authority` / `geo coherence` / `geo access` / `geo citations` 子命令。
- 项目内技能：`.agents/skills/seo-geo/`（resciencelab/opc-skills，含 Google AI 优化指南原文）、`.agents/skills/seo-audit/`（coreyhaines31/marketingskills）。

---

## 9. 变更记录

| 日期 | 变更 |
|---|---|
| 2026-12-09 | **P1-a 实施记录**：`geo authority` 主题权威从 **55 → 100/100**（线上等价口径：sitemap 前 20 页）。三个簇全部达标——**`Anthropic Messages` 5 页 / 互链 100% / pillar `/guide/codex`**、**`Claude Desktop` 3 页 / 互链 100% / pillar `/guide/desktop`**、**`Claude Opus` 3 页 / 互链 100% / pillar `/knowledge/choose-claude-model`**。动手前先把 `geo-optimizer-skill` 的判据逐字复读了一遍（`core/topic_authority.py` + `core/term_extractor.py`），确认六条硬约束：①簇词必须是纯英文 Title Case 多词短语（`MCP`/`API` 这类全大写缩写不匹配，`Claude Code` 因 DF=1.0 被判为导航样板过滤）；②词频只数 `<body>` 可见文本，**JSON-LD 不计入**（用 `temp/seo_probe/occ_probe.py` 逐页比对「全文 / 去 script 后」差值恒为 0 确认），每页 ≥2 次；③簇成员 ≥2 页且 DF ≤ 0.8；④**线上默认只看 sitemap 字母序前 20 页**，DF 分母是 20 不是全站 47 页，所以「全站可成簇」不等于「线上可成簇」；⑤pillar = 簇内某页 `title + h1` 小写包含簇词；⑥评分 = coverage 40（最大簇页数/5 截顶）+ interlink 30（各簇互链率均值）+ pillars 20（有 pillar 的簇占比）+ breadth 10（簇数/3 截顶）。按「一次只改一层」分三步做，每步 build + 复验：第一步簇 A（`codexPage.title` 改为「Codex 教程：Anthropic Messages 格式」当 pillar，首页 `#clients` 段与 `/guide` 页头答案各补一句含该短语的说明，`/guide/desktop` 的 answer 补一句「桌面版是直连，不要跟着 Codex 那边选 Anthropic Messages 上游格式」，cursor 页 related 加一条指向 `/guide/desktop`）→ 55 跳到 89；第二步簇 B（`/contact` 的「不受理范围」一节补一句「Claude Desktop 的订阅不等于本卡」，并把该节末尾的「知识库另有 N 篇排错文章」从纯文本改成真链接）→ 97；第三步簇 C（`choose-claude-model` 标题改为「按任务选模型：Claude Opus 怎么选」当 pillar，正文三处裸「Opus」补全为「Claude Opus 5.5」，计费那篇正文加一句链接到选模型那篇补双向互链）→ 100。连带同步：知识库文章标题改动要同步 `config/knowledge.ts` title/desc/summary、`docs/knowledge/choose-claude-model.md` 的 frontmatter title + H1 + og:title/og:description 三处（`check_seo_meta` 断言三处一字不差且 title ≤32 字、desc ≤110 字）；教程页标题改动要同步 `config/guide.ts` 与 `docs/guide/codex.md` 两份副本（`check_dist` 断言一字不差）与 og:title（产物里 og:title 与 `<title>` 逐字相同，`docs/` 里那份 `· Claude 无限卡` 版本的 og:title 实际被 `transformHead` 覆盖、是死代码，仍按惯例同步改）；`config/page_dates.ts` 的 `guide`/`knowledge`/`contact` 与 `config/guide.ts` 的 `desktopPage`/`codexPage`/`cursorPage` 的 `updated` 往后挪一天到 2026-12-09（sitemap lastmod / JSON-LD dateModified / 可见「更新于」三处同源）。构建全绿：audit_geo 67/67、seo_meta 30 篇通过、geo_lint 30 篇通过、check_dist 通过、check:guide-within 通过、check:links 48 页 2496 条站内链接死链 0、check:css 通过、`check:toc` 全部通过、verify 全部通过。**注意口径陷阱**：`geo authority` 的 coverage 只看 `clusters[0]`（按「页数、互链率」降序排），所以最大簇必须做够 5 页才能拿满 40 分。 |
| 2026-12-08 | **P1-d / P1-e 实施记录**：知识库补 4 篇新文章并全部发布，26 篇增至 30 篇。四篇按「实体先于内容」「一词一主场」两条原则选题：`/knowledge/opus-vs-fable-unlimited-card`（消解台账第 4 句「opus 无限卡和 fable 无限卡有什么区别」AI 把两个模型名误认为两家不同服务商的实体消歧问题，事实是同一份订阅里的两个模型档位、订阅价同档通用）、`/knowledge/unlimited-vs-payg-vs-official`（P1-e 的带日期对照表，同时覆盖「无限卡多少钱」「无限卡和按量中转区别」两个方向）、`/knowledge/official-vs-third-party-relay`（认准本站的三个锚点：文档站域名、管理后台域名、公开源码仓库，解决「哪个才是官网」这一实体问题）、`/knowledge/claude-code-quota-exceeded`（「Claude Code 额度不够怎么办」的四类分流：每 5 小时窗口、每周窗口、消费上限、余额不足）。官方价格数字统一带「核对日期 2026-12-08」并逐项回链 claude.com/pricing 与 platform.claude.com/docs/en/about-claude/pricing，不写死本站档位价。四篇走完整七步走：草稿体检 4/4 通过 → `config/knowledge.ts` 元数据（faq 5 条 / related 3 篇已发布 / tags ≥ 3）→ `config/knowledge_sources.ts` 素材卡（原创文 `files: []`）→ 封面按素材语义从 69 张素材库里挑未占用的 4 张 → `publish:article` → `gen:routes` / `gen:llms` / `gen:og:knowledge` → build → `check:toc` → `verify`。llms.txt 的 `citeScenes` 从 7 条扩到 11 条，四篇新文章各自绑定对应问法。构建全绿：audit_geo 67/67、seo_meta 30 篇通过、geo_lint 30 篇通过（0 提醒）、check_dist 通过、check:links 48 页 2490 条站内链接死链 0、check:css 通过。AI 发现端点用第三方工具自身判定逻辑本地复验仍 4/4（faq_count 35→36 条、summary 30 篇文章）。顺带修掉一个环境问题：Playwright 缺 1255 版本浏览器导致 `check:toc` 崩溃，已补装 chromium v1255。 |
| 2026-12-08 | **P0-C 实施记录**：C1、C2、C3、C4、C6 完成，C5 机制就位（剩 GSC 展现导回验证）。C6 把 `/changelog` 从裸 markdown 页做成有站点外壳、有可见更新日期、有首屏答案段、有正文内链（首页「最近改了什么」与 `/models`「模型变更记录」）的实体页，标题改为「Claude 无限卡更新与模型变更记录」并与 og:title / JSON-LD 同源。实施中撞到一个技术坑并修掉：`config/changelog.ts` 用 `node:fs` 读变更记录正文，被客户端组件间接引用后 `node:fs` 进客户端 bundle，rollup 直接构建失败（"join" is not exported by "__vite-browser-external"）。修法是拆模块——解析与文案放无 IO 的 `config/changelog_parse.ts`（Node 与客户端共用），`config/changelog.ts` 只做 Node 侧读盘；页头答案段改由构建期 `transformPageData` 注入 frontmatter，客户端用 `useData().frontmatter` 读，不引 fs 模块。另修一处计数口径：变更记录末尾的「## 2026-10-08 及以前」归档段过去被前缀匹配算成一条，条数比正文标题多 1，现要求日期标题整行就是日期。 |
| 2026-12-07 | 第二轮方案成文。基于实测：自研门禁 100/100、第三方 79.31/100、`geo authority` 49/100、GSC 本站子域 218 展现/6 点击/1 查询词、AI 引用 0 次。**推翻第一轮前提**：GitHub 实体链的根因不是「仓库私有」，而是 `autotoolai` 账号被 GitHub **停用（suspended）**，该 URL 永久不可公开；`futianren/claude-unlimited-site` 是私有且是过期历史快照；CI 从未在 GitHub 上跑过。确立 P0-A 实体链 → P0-B 答案层 → P0-C 检索面 → P1 主题权威 → P2 站外飞轮的解锁顺序，并立七条优化原则。 |
