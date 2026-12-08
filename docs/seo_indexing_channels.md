# 搜索收录通道与推送方法

站点：`https://claude-unlimited.aiautotools.com`  
用途：发版或补收录时，按本文决定走哪条通道、怎么推、推完去哪复核。  
密钥真值只在 `config/local/seo_secrets.env`（gitignore）。本文只写键名、入口和接口形态，不写 token。

相关文档：基建清单见 [`seo_geo_infrastructure.md`](seo_geo_infrastructure.md)；关键词主场见 [`seo_geo_keywords.md`](seo_geo_keywords.md)；AI 引用抽检见 [`geo_citation_ledger.md`](geo_citation_ledger.md)。

**推送不等于已收录。** 脚本只是通知引擎来抓。百度、Bing 对境外小站常见 1–3 天才出索引。

---

## 总览

| 平台 | 站长后台 | 现状 | 日常怎么推 | 可能喂到的检索 |
|---|---|---|---|---|
| IndexNow | 无独立后台，协议校验文件 | 已接，密钥已配 | `seo_notify.ps1` 全量 POST | Bing、Yandex 等认 IndexNow 的引擎 |
| Bing Webmaster | [bing.com/webmasters](https://www.bing.com/webmasters) | 子域已验证，API 已接 | 同上：交 sitemap + 批量 URL | Bing / Copilot 搜索 |
| Google Search Console | [search.google.com/search-console](https://search.google.com/search-console) | 网域属性 + 服务账号 | 同上：交 sitemap | Google |
| 百度搜索资源平台 | [ziyuan.baidu.com](https://ziyuan.baidu.com/) | 子域已验证，token 已接 | 同上：逐条 URL，日配额约 10 | 百度搜索；文心 / 百度 AI 搜索同源检索（官方未承诺「交了就进文心」） |
| 头条搜索站长 | [zhanzhang.toutiao.com](https://zhanzhang.toutiao.com/) | 已验证；sitemap 已交；自动收录已接 | 同上：`s.gif`；页面里还有 `push.js` | 头条搜索。豆包同属字节，索引是否共用官方未写死 |
| 神马站长 | [zhanzhang.sm.cn](https://zhanzhang.sm.cn/) | 已验证；sitemap 已交；MIP 推送已接 | 同上：MIP `mip_add` | 神马 / UC。通义、夸克同属阿里，是否共用索引官方未写死 |
| 搜狗资源平台 | [zhanzhang.sogou.com](https://zhanzhang.sogou.com/) | 站点 `verified`，验证文件在线上 | **还不能接口推** | 搜狗搜索。元宝底层检索来自搜狗，同样不是「交站即进元宝」 |
| 360 站长 | 360 站长平台 | 未做 | — | 360 搜索 |

没有公开站长提交入口、不能靠「交 sitemap」主动收录的：DeepSeek、Kimi。`robots.txt` 已全站 `Allow`，只能等它们自己的爬虫发现。

所谓「豆包站长 / DeepSeek 站长 / 通义站长 / 元宝内容开放平台 / Kimi 内容开放平台」没有可核验的独立官方后台。能落地的是上表这几家传统站长平台。

---

## 下次推送（照这个做）

在仓库根或 `site/` 下，先构建出 sitemap，再通知引擎。URL 清单只从 `site/.vitepress/dist/sitemap.xml` 读，不手写。

```powershell
cd site
npm run build
pwsh -File scripts/seo_notify.ps1 -DryRun    # 只看各通道队列，不发请求
pwsh -File scripts/seo_notify.ps1            # 真正推送
```

部署脚本 `site/scripts/deploy_claude_unlimited_site.ps1` 在**不带** `-SkipNotify` 时，部署成功后会自动跑同一份脚本。带了 `-SkipNotify` 则只上线、不通知引擎。`npm run build` 本身不推送。

一次运行的顺序：IndexNow → Bing → 百度 → 头条 → 神马 → GSC。

各通道都会跳过自己台账里已成功的 URL，只补新页。台账在 `temp/seo_push/`（本机，不入库）：

| 文件 | 2026-12-02 已记条数 | 含义 |
|---|---|---|
| `bing_pushed.txt` | 43 | Bing `SubmitUrlBatch` 成功过的 URL |
| `baidu_pushed.txt` | 45 | 百度接口返回成功的 URL |
| `toutiao_pushed.txt` | 43 | 头条 `s.gif` 返回成功的 URL |
| `shenma_pushed.txt` | 10 | 神马 `returnCode=200` 的重点页 |

`baidu_pending.txt` 是 2026-11-04 配额用尽时的备忘，里面 3 条知识库 URL 后来已经进了 `baidu_pushed.txt`。队列以 `*_pushed.txt` 为准，不要按 pending 文件再推一遍。

失败的 URL **不会**写入台账，下次还会再试。

### 推送优先级（百度 / Bing / 头条 / 神马共用）

已推过的跳过。还没推的按下面路径排，知识库文章一律垫后：

1. `/console`（裸词 rsxermu666）
2. `/agency`（Token 代理）
3. `/`、`/pricing`、`/models`、`/contact`、`/guide`、`/about`、`/faq`、`/changelog`、`/knowledge`
4. 其它非知识库页
5. `/knowledge/*`

百度默认每次最多 10 条；Bing 默认 50（`BING_LIMIT`）；头条默认 100（`TOUTIAO_LIMIT`）；神马默认 100（`SHENMA_LIMIT`）。IndexNow 与 GSC 不按这个截断：前者一次提交 sitemap 里的全部 URL，后者只交 sitemap 地址。

神马台账目前只有 10 条重点页。下次直接跑脚本就会把剩余页按上面的顺序补上，不必再登录后台。

---

## 各平台：验证、接口、坑

### IndexNow

- 密钥文件：`site/public/<INDEXNOW_KEY>.txt`，正文就是 key 本身。当前文件名 `7c2f4a91e8b34d6fa05c73be19d8426e.txt`，按站独立，不要复用别的站。
- 接口：`POST https://api.indexnow.org/indexnow`，JSON 含 `host` / `key` / `keyLocation` / `urlList`。
- 成功：HTTP 200 或 202。
- 依赖：密钥文件必须能在线上用 `https://<host>/<key>.txt` 打开。

### Bing

- 验证：子域已用 API `AddSite` + DNS CNAME（`*.claude-unlimited` → `verify.bing.com`）。页面兜底是 `msvalidate.01`（`.vitepress/config.mts`）和 `site/public/BingSiteAuth.xml`。线上首页已有 `msvalidate.01`。
- 密钥：`BING_API_KEY`、`BING_SITE_URL`（账号级 key，子域要单独加站）。
- 每次两步：
  1. `SubmitFeed`：把 `https://claude-unlimited.aiautotools.com/sitemap.xml` 交给站点。
  2. `SubmitUrlBatch`：按优先级提交还没进台账的 URL。额度按 URL 条数扣，账号级大约一天 100 条；默认单次上限 50，给当天其它发布留余量。
- 超额时响应正文会带 `Quota remaining`，以正文为准。
- 复核：用**国际版** Bing 查 `site:claude-unlimited.aiautotools.com`。`cn.bing.com` 的 `site:` 会退化成普通搜索，0 条是假象。

### Google Search Console

- 属性：`GSC_SITE_URL=sc-domain:aiautotools.com`（网域属性，一条 TXT 覆盖子域）。
- 凭据：`config/local/website_gsc_service_account.json`，服务账号对该属性要有 Full 权限。
- 脚本：`site/scripts/gsc_submit_sitemap.py`，只提交 sitemap，不逐条推 URL。
- 本机直连 `oauth2.googleapis.com` 不通。`seo_secrets.env` 里的 `HTTPS_PROXY` / `HTTP_PROXY` 要指到本机代理（Clash Verge 一类），否则这一步超时。IndexNow 与 Bing 不依赖这个代理。
- HTML 标签验证是可选兜底：构建时设 `GOOGLE_VERIFY_CODE` 才会写入 `google-site-verification`。当前线上首页没有这条 meta，验证走的是网域 DNS，不影响交 sitemap。

### 百度

- 后台：[ziyuan.baidu.com](https://ziyuan.baidu.com/)。百度按域名签发验证，没有泛域。本子域要单独加站。
- 验证两套都在：
  - meta `baidu-site-verification` 内联在 `.vitepress/config.mts`（SSR 子进程读不到 shell 环境变量，不能只靠 `BAIDU_VERIFY_CODE`）。
  - 文件 `site/public/baidu_verify_codeva-<code>`，**无后缀**。Cloudflare Pages 对 `/*.html` 一律 308，百度验证机器人不跟随，会报「未知原因: 308」。`_redirects` 里有 `/xxx.html /xxx 200`。
- 推送：`POST http://data.zz.baidu.com/urls?site=<主机名>&token=`，`Content-Type: text/plain`，正文一条 URL。`site` 不能带 `https://`。
- 密钥：`BAIDU_SITE`、`BAIDU_TOKEN`。token 是**账号级**，配额也是账号总池。本站与 Product 项目共用 aiautotools 账号下的同一个 token；拿 A 站 token 推 B 站会成功，但扣同一个池子。要独立配额，去本站「链接提交」页换 token，键名不变。
- 新站日配额很小，实测大约一天 10 条。脚本逐条推，看到 `remain=0` 或正文 `over quota` 就停，打印 `daily quota exhausted`，这是正常流程。次日再跑即可。
- sitemap 没有提交 API。后台「链接提交」里要**手工交一次** `https://claude-unlimited.aiautotools.com/sitemap.xml`。日常增量靠上面的 URL 接口。
- 复核：`site:claude-unlimited.aiautotools.com`，或后台索引量。2026-11-21 品牌词 `claude无限卡` 首页曾排在第 3。

### 头条搜索

- 后台：[zhanzhang.toutiao.com](https://zhanzhang.toutiao.com/)。加站填 `claude-unlimited.aiautotools.com`（协议下拉选 https，输入框不要再写协议）。
- 验证文件：`site/public/ByteDanceVerify`（无 `.html` 后缀，原因同百度 308）。
- 已在后台提交 sitemap：`https://claude-unlimited.aiautotools.com/sitemap.xml`。
- 没有百度那种 `POST /urls`。免登录推送是自动收录 token：

  `GET https://zhanzhang.toutiao.com/s.gif?url=<编码后的URL>&token=<TOUTIAO_ZZ_TOKEN>`

  token 在后台「数据提交 → 自动收录」的 `push.js?` 后面，公开标识，会进 HTML。键名 `TOUTIAO_ZZ_TOKEN`。后台 URL 提交日配额大约 2000，脚本默认单次 100。
- 第二条通道：`site/.vitepress/analytics_snippets.ts` 的 `toutiaoHead()` 把官方 `push.js` 注入每页 head。访客打开页面就会把当前 URL 推给头条。线上首页已能看到 `ttzz` / `bytegoofy`。
- 登录只用于：首次加站、交 sitemap、换 token。日常跑 `seo_notify.ps1`。

### 神马

- 后台：[zhanzhang.sm.cn](https://zhanzhang.sm.cn/)。站点验证文件 `site/public/shenma-site-verification.txt`，线上可访问。
- 已在「数据提交」里手工添加 sitemap 一条。
- 主动推送走 MIP，不是普通网页提交接口：

  `POST https://data.zhanzhang.sm.cn/push?site=<主机名>&user_name=<邮箱>&resource_name=mip_add&token=<Authkey>`

  正文是换行分隔的 URL。`returnCode=200` 才记台账。Authkey 前缀通常是 `TI_`，在「数据提交 → MIP数据提交 → 获取/更新」。
- 键名：`SHENMA_SITE`、`SHENMA_USER`、`SHENMA_TOKEN`。三者缺一则整段跳过。
- 2026-12-02 已成功推 10 条重点页（首页、定价、`/console`、`/agency`、模型、教程、联系、关于、FAQ、知识库索引）。其余页下次跑脚本补。

### 搜狗（未开通推送）

- 站点 `claude-unlimited.aiautotools.com` 在资源平台状态是 `verified`。验证文件 `site/public/sogousiteverification.txt` 线上 HTTP 200。
- 主动推送接口形态与百度同类（开通后才能用）：

  `POST http://zhanzhang.sogou.com/push?site=<主机名>&token=<10位准入密钥>&type=n&app=web`

  `Content-Type: text/plain`，每行一条 URL。`type`：`n` 新链接、`u` 更新、`d` 死链。调用间隔要大于 10 秒。超限返回 `Daily Limit Exceeded`。

- 当前账号 `push_type` 为空，站点 token 为空，`is_sitemap=0`。后台因此不显示「Sitemap提交」和「主动推送」，页面是「此站点未开通主动推送权限」。验证通过**不会**自动发 token，Sitemap 与主动推送都是邀请开通，需发邮件到 `zzpt@tencent.com` 申请。
- 开通后：把 10 位准入密钥写入 `config/local/seo_secrets.env`（建议键名 `SOGOU_SITE` / `SOGOU_TOKEN`），再在 `site/scripts/seo_notify.ps1` 按百度那条链路加 `Submit-Sogou`（逐条或小批量、台账 `temp/seo_push/sogou_pushed.txt`、同一套优先级）。**不要**在页面里模拟填链接。

### 360

未加站、未验证、未接入 `seo_notify.ps1`。要做时走 360 站长平台的站点验证，再看它是否提供 token 接口；有接口再接到同一脚本，没有接口就只在后台交一次 sitemap。

---

## 统计埋点（不是收录接口）

这三样只计量，不提交 URL：

| 通道 | 位置 | 作用 |
|---|---|---|
| Umami | `analytics_snippets.ts`，`cloud.umami.is` | 行为与转化，线上首页已注入 |
| 百度统计 | 同文件，`hm.baidu.com` | 国内访问量参照，线上首页已注入 |
| Cloudflare Web Analytics | Pages 控制台开关 | 不进仓库代码 |

头条 `push.js` 是收录推送，不是统计。

---

## 收录复核

| 去哪看 | 怎么查 |
|---|---|
| 百度 | `site:claude-unlimited.aiautotools.com`，或 ziyuan 索引量 |
| Bing | 国际版 `site:`，不要用 cn.bing.com 下结论 |
| Google | GSC 覆盖率 / 站点地图状态 |
| 头条 / 神马 | 各自站长后台的抓取与索引 |
| AI 是否引用本站 | [`geo_citation_ledger.md`](geo_citation_ledger.md)，与上面的收录不是同一条链路 |

首页给爬虫的正文必须在非动画节点里出现品牌名和卖点。H1 逐字动画会让蜘蛛拿到空 `span`，百度会抓得到站却排不上去。`/console`、`/agency` 要留在 sitemap 里，不要写进 `robots.txt` 的 `Disallow`。
