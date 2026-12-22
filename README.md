# Claude Unlimited · 文档与站点源码

第三方 Claude API 网关的公开文档站（VitePress）：接入教程、知识库正文与站点前端。与 Anthropic 官方无隶属、授权或合作关系。

<p align="center">
  <a href="https://claude-unlimited.aiautotools.com/?utm_source=github&utm_medium=readme&utm_campaign=repo_home"><b>官网</b></a>
  ·
  <a href="https://claude-unlimited.aiautotools.com/guide?utm_source=github&utm_medium=readme&utm_campaign=repo_home"><b>使用教程</b></a>
  ·
  <a href="https://claude-unlimited.aiautotools.com/knowledge?utm_source=github&utm_medium=readme&utm_campaign=repo_home"><b>知识库</b></a>
  ·
  <a href="#本地开发"><b>本地开发</b></a>
</p>

<!-- readme:seo:start -->

本仓库是 [Claude Unlimited](https://claude-unlimited.aiautotools.com/?utm_source=github&utm_medium=readme&utm_campaign=repo_home) 文档站的公开源码：VitePress 站点、接入教程与 Claude Code / 桌面版知识库正文。

网关与计费实现不开源。本仓 issue / discussion 只处理文档与源码问题；服务开通与支持请走官网。

<!-- readme:seo:end -->

[![Website](https://img.shields.io/badge/Website-claude--unlimited.aiautotools.com-C85A1E?style=flat-square)](https://claude-unlimited.aiautotools.com/?utm_source=github&utm_medium=readme&utm_campaign=repo_home)
[![CI](https://github.com/ai-autotool/claude-unlimited/actions/workflows/ci.yml/badge.svg)](https://github.com/ai-autotool/claude-unlimited/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-C85A1E?style=flat-square)](LICENSE)
[![Stars](https://img.shields.io/github/stars/ai-autotool/claude-unlimited?style=flat-square)](https://github.com/ai-autotool/claude-unlimited/stargazers)

仓库内可直接读：[知识库目录](knowledge/index.md) ｜ [教程目录](tutorials/index.md) ｜ [llms.txt](llms.txt)

<a href="https://claude-unlimited.aiautotools.com/?utm_source=github&utm_medium=readme&utm_campaign=repo_home">
  <img src="docs/social-preview.png" alt="Claude Unlimited 文档站 · 官网 claude-unlimited.aiautotools.com" width="880">
</a>

## 目录

<!-- readme:toc:start -->

**目录**

- [目录](#user-content-目录)
- [这是什么](#user-content-这是什么)
- [适合谁](#user-content-适合谁)
- [开始使用](#user-content-开始使用)
- [使用教程：按你用的客户端选一条路](#user-content-使用教程按你用的客户端选一条路)
- [Claude 知识库](#user-content-claude-知识库)
- [服务边界](#user-content-服务边界)
- [常见问题](#user-content-常见问题)
- [信任与合规](#user-content-信任与合规)
- [社区与联系](#user-content-社区与联系)
- [给贡献者](#user-content-给贡献者)
- [本地开发](#user-content-本地开发)
- [文档与贡献](#user-content-文档与贡献)
- [License](#user-content-license)

<!-- readme:toc:end -->

## 这是什么

本仓库托管 [Claude Unlimited](https://claude-unlimited.aiautotools.com/?utm_source=github&utm_medium=readme&utm_campaign=repo_home) 文档站的前端与正文：第三方 API 网关的接入说明、按客户端分的教程，以及 Claude Code / 桌面版相关知识库。网关与计费实现不开源。

接入侧通常只需配置 Base URL 与 API Key；能接 Anthropic 或 OpenAI 兼容接口的客户端都可对照教程操作。完整说明见官网。

## 适合谁

- 在 Claude Code / Cursor 等客户端里配置第三方网关、需要对照截图教程的人
- 想查阅或改进知识库、教程文案的人
- 想改 VitePress 主题 / 构建脚本并提 PR 的贡献者

不适合：需要企业级 SLA，或要求每一条请求都直连 Anthropic、不经任何中间层的场景。

## 开始使用

按客户端配置的完整路径在官网（含截图）：

1. 打开 [使用教程](https://claude-unlimited.aiautotools.com/guide?utm_source=github&utm_medium=readme&utm_campaign=repo_home)，按你用的客户端选一条路。
2. 按教程填入官网控制台给出的 Base URL 与 API Key。
3. 也可以只设环境变量（具体值以官网控制台为准）：

```bash
export ANTHROPIC_BASE_URL="https://<控制台给出的 Base URL>"
export ANTHROPIC_API_KEY="sk-..."
```

## 使用教程：按你用的客户端选一条路

<!-- readme:guide:start -->

按你用的客户端选一条路，每条路都有完整步骤与真实截图。共 6 条路径。

| 客户端 | 这条路讲什么 | 规模 |
|---|---|---|
| [Claude Code 插件](https://claude-unlimited.aiautotools.com/guide/cc?utm_source=github&utm_medium=readme&utm_campaign=repo_home) | 同一款 Anthropic 官方插件，VS Code 和 Cursor 都能装。图形界面用，比命令行更好上手。 | 10 步 · 一键导入 |
| [Claude Code CLI](https://claude-unlimited.aiautotools.com/guide/cli?utm_source=github&utm_medium=readme&utm_campaign=repo_home) | 终端里的 Claude Code。官方脚本装 CLI，两个环境变量接上网关，装完就能直接用。 | 9 步 · 装 CLI + 变量 |
| [Claude 桌面版](https://claude-unlimited.aiautotools.com/guide/desktop?utm_source=github&utm_medium=readme&utm_campaign=repo_home) | 桌面版要单独建一个供应商并开路由，比 Claude Code 多两步。装完桌面版客户端即可用，也不用翻墙。 | 13 步 · 新增供应商 |
| [Codex](https://claude-unlimited.aiautotools.com/guide/codex?utm_source=github&utm_medium=readme&utm_campaign=repo_home) | Codex 多两个关键动作：上游格式必须选 Anthropic Messages，配置完必须彻底重启 Codex 才会生效。 | 11 步 · 新增供应商 |
| [WorkBuddy](https://claude-unlimited.aiautotools.com/guide/workbuddy?utm_source=github&utm_medium=readme&utm_campaign=repo_home) | 最省事的一条路，不用装 CC Switch，也不用开路由。三个值填进 WorkBuddy 的自定义模型里就行。 | 3 步 · 自定义模型 |
| [其它客户端](https://claude-unlimited.aiautotools.com/guide/cursor?utm_source=github&utm_medium=readme&utm_campaign=repo_home) | 已经会自己填 API 的人看这一页：三个值怎么填、各客户端的差异，一次说清。 | 三个值 · 两张速查表 · 手动填值 |

全部路径：[使用教程索引](https://claude-unlimited.aiautotools.com/guide?utm_source=github&utm_medium=readme&utm_campaign=repo_home)

<!-- readme:guide:end -->

## Claude 知识库

<!-- readme:knowledge:start -->

精选 7 篇（完整 26 篇见[Claude 知识库](https://claude-unlimited.aiautotools.com/knowledge?utm_source=github&utm_medium=readme&utm_campaign=repo_home)）。官网与仓库是同一份正文。

| 文章 | 一句话 | 仓库源码 |
|---|---|---|
| [Claude Code 教程：第一次会话之后怎么用](https://claude-unlimited.aiautotools.com/knowledge/claude-code-tutorial?utm_source=github&utm_medium=readme&utm_campaign=repo_home) | 配置完成后怎么把 Claude Code 用顺手：CLAUDE.md、工作流、常用命令。 | [`knowledge/claude-code-tutorial.md`](knowledge/claude-code-tutorial.md) · [源码](site/docs/knowledge/claude-code-tutorial.md) |
| [Claude Code 计划模式怎么用：四种权限模式的区别](https://claude-unlimited.aiautotools.com/knowledge/claude-code-plan-mode?utm_source=github&utm_medium=readme&utm_campaign=repo_home) | plan / manual / acceptEdits / auto 的差别，何时先要计划再动手。 | [`knowledge/claude-code-plan-mode.md`](knowledge/claude-code-plan-mode.md) · [源码](site/docs/knowledge/claude-code-plan-mode.md) |
| [CLAUDE.md 怎么写：写什么、放哪](https://claude-unlimited.aiautotools.com/knowledge/claude-md-guide?utm_source=github&utm_medium=readme&utm_campaign=repo_home) | CLAUDE.md 写什么放哪，AGENTS.md 何时被读，.claude 目录各文件用途。 | [`knowledge/claude-md-guide.md`](knowledge/claude-md-guide.md) · [源码](site/docs/knowledge/claude-md-guide.md) |
| [Claude 无限卡是什么：订阅期内不按 token 计费](https://claude-unlimited.aiautotools.com/knowledge/what-is-claude-unlimited?utm_source=github&utm_medium=readme&utm_campaign=repo_home) | 第三方订阅制网关的定义与边界；文档站与管理后台的分工。 | [`knowledge/what-is-claude-unlimited.md`](knowledge/what-is-claude-unlimited.md) · [源码](site/docs/knowledge/what-is-claude-unlimited.md) |
| [Claude API 怎么计费：token 构成与估算](https://claude-unlimited.aiautotools.com/knowledge/claude-api-pricing-explained?utm_source=github&utm_medium=readme&utm_campaign=repo_home) | 输入与输出 token 的构成、缓存价，以及一个可复用的估算公式。 | [`knowledge/claude-api-pricing-explained.md`](knowledge/claude-api-pricing-explained.md) · [源码](site/docs/knowledge/claude-api-pricing-explained.md) |
| [prompt too long 报错怎么处理](https://claude-unlimited.aiautotools.com/knowledge/claude-code-prompt-too-long-fix?utm_source=github&utm_medium=readme&utm_campaign=repo_home) | 先 /context 看构成，再按固定成本、单次输出、正常增长三种情况分别处理。 | [`knowledge/claude-code-prompt-too-long-fix.md`](knowledge/claude-code-prompt-too-long-fix.md) · [源码](site/docs/knowledge/claude-code-prompt-too-long-fix.md) |
| [Claude Code 报 429 限流怎么办](https://claude-unlimited.aiautotools.com/knowledge/claude-code-429-rate-limit?utm_source=github&utm_medium=readme&utm_campaign=repo_home) | 429 的三个上限、Agent 更容易撞上的原因、六步处理顺序。 | [`knowledge/claude-code-429-rate-limit.md`](knowledge/claude-code-429-rate-limit.md) · [源码](site/docs/knowledge/claude-code-429-rate-limit.md) |

<!-- readme:knowledge:end -->

## 服务边界

<!-- readme:plans:start -->

计费方式、服务范围与售后规则以官网为准；本仓库不维护价目表，也不受理交易类咨询。

→ [官网](https://claude-unlimited.aiautotools.com/?utm_source=github&utm_medium=readme&utm_campaign=repo_home)

<!-- readme:plans:end -->

## 常见问题

<!-- readme:faq:start -->

用法与边界相关的几个；完整 FAQ 见[官网常见问题](https://claude-unlimited.aiautotools.com/faq?utm_source=github&utm_medium=readme&utm_campaign=repo_home)。

<details>
<summary><strong>「无限额度」到底有没有上限？</strong></summary>

订阅期内不按 token 计费：每次调用无论消耗多少 token，都包含在订阅价里。

</details>

<details>
<summary><strong>目前支持哪些客户端和工具？</strong></summary>

凡是能接 Anthropic 或 OpenAI 兼容接口的都能用。站内教程已覆盖 Claude Code（CLI 与编辑器插件）、Claude 桌面版、Codex、WorkBuddy、Cursor；也可接 Trae、Cline、Roo Code、Aider、Continue、OpenCode 等，以及官方 Python / TypeScript / Go SDK。

</details>

<!-- readme:faq:end -->

## 信任与合规

- 本项目与 Anthropic 官方没有隶属、授权或合作关系；Claude、Anthropic 等名称与商标归其各自所有者。
- 网关与计费不开源。本仓库公开的是文档、接入教程、知识库正文，以及文档站前端，便于核对站上文案。
- MIT 许可只覆盖代码，不覆盖品牌、托管服务与任何商标。
- 服务范围与使用规则以[官网](https://claude-unlimited.aiautotools.com/?utm_source=github&utm_medium=readme&utm_campaign=repo_home)为准。
- 本仓库的 issue 与 discussion **只**用于文档与源码问题。

## 社区与联系

**issue 与 discussion 只处理文档与源码问题，不是客服渠道。** 其它事务请走[官网 · 联系我们](https://claude-unlimited.aiautotools.com/contact?utm_source=github&utm_medium=readme&utm_campaign=repo_home)。

- **文档或源码有 bug**：提 [issue](https://github.com/ai-autotool/claude-unlimited/issues)
- **用法讨论**：提 [discussion](https://github.com/ai-autotool/claude-unlimited/discussions)
- **站内变更历史**：[changelog](https://claude-unlimited.aiautotools.com/changelog?utm_source=github&utm_medium=readme&utm_campaign=repo_home)
- 觉得文档有用可以 [star](https://github.com/ai-autotool/claude-unlimited/stargazers)；转发或 fork 时请勿改品牌冒充官方。

## 给贡献者

想改教程、知识库、FAQ 或站点前端时看这里。

仓库结构：

```
claude-unlimited/
├─ knowledge/                Claude 知识库（仓库副本，正文 + 索引）
├─ tutorials/                使用教程（仓库副本，6 个客户端场景 + 索引）
├─ llms.txt                  给 AI 读的站点索引（与官网同源）
├─ site/                     文档站与官网前端（VitePress）
│  ├─ config/                数据源：商品、模型、FAQ、教程、知识库元数据
│  ├─ docs/                  内容根：路由壳 + knowledge/ 正文
│  ├─ .vitepress/theme/      组件与样式
│  ├─ scripts/               构建、sitemap、llms、OG、门禁
│  └─ public/                静态资源
├─ .github/                  Issue / PR 模板、CI
└─ docs/                     仓库级文档索引
```

仓库根的 `knowledge/` 与 `tutorials/` 由 `site/scripts/gen_repo_mirrors.ts` 从 `site/public/**` 生成。改内容请改 `site/config/` 或 `site/docs/knowledge/`，然后在 `site/` 下跑 `npm run gen:md && npm run gen:repo-mirrors`。

### 本地开发

需要 Node 20 与 Python 3.12（构建链里有 Python 门禁）。

```bash
git clone https://github.com/ai-autotool/claude-unlimited.git
cd claude-unlimited/site
npm ci
npm run dev:site   # 站点 dev server，端口 41800
```

改完必须跑完构建门禁与验收，任意一道红就别发布：

```bash
npm run build        # 构建链：结构门禁、SEO 与地理门禁、死链、CSS 检查
npm run verify       # 逐页验收断言
npm run check:links
npm run check:css    # 改了 .vitepress/theme/**/*.css 必跑
```

细节看 [`site/README.md`](site/README.md)、[`site/docs/README.md`](site/docs/README.md) 与 [`docs/`](docs/README.md)。

### 文档与贡献

- **只改内容**（知识库文章、FAQ、套餐文案）：先读 [`site/content/knowledge/guide.md`](site/content/knowledge/guide.md)；草稿写在 `site/content/knowledge/drafts/`。
- **改源码**：先读 [`site/CLAUDE.md`](site/CLAUDE.md)。
- 完整流程见 [CONTRIBUTING.md](CONTRIBUTING.md)。
- 行为准则见 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)，安全问题报告见 [SECURITY.md](SECURITY.md)。

## License

[MIT](LICENSE)。代码可自由取用；品牌、服务与商标不在授权范围内。
