/**
 * AI 发现端点 —— 生成三个给 AI 代理直接读的机器文件。
 *
 * 背景：llms.txt 是索引层，但不少 AI 代理并不按 llmstxt.org 约定去取它；
 * 它们的发现路径是各自约定的端点。这些端点过去一个都没有，
 * 第三方审计的 ai_discovery 维度因此是 0/4。
 *
 * 产出（写入 public/，由 copy_public 进 dist）：
 *   /.well-known/ai.txt   —— 纯文本的站点身份卡：是什么、多少钱、支持哪些模型、去哪问
 *   /ai/summary.json     —— 结构化摘要：实体、事实要点、页面清单
 *   /ai/faq.json         —— 结构化问答：全站 FAQ + 各页首屏答案
 *
 * 所有内容从 config/ 派生，不手写：价格来自 config/plans.ts，模型来自 config/models.ts，
 * 规则来自 config/rules.ts，问答来自 config/faq.ts 与 config/page_answers.ts，
 * 文章来自 config/knowledge.ts。改数据源后跑一遍即可。
 *
 * 用法：tsx scripts/gen_ai_endpoints.ts（build 里在 gen:llms 之后跑）
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { siteConfig, contactPageDescription } from '../config/site'
import { knowledge, knowledgeCategories } from '../config/knowledge'
import { unlimitedTiers, shopUrl as purchaseUrl } from '../config/plans'
import { modelIds, recommendedIds } from '../config/models'
import { faqItems, faqCategories, categoryLabels, buyingQuestions } from '../config/faq'
import { limitRows, refundSummary, refundWindowDays } from '../config/rules'
import { guideSceneCards, guidePages } from '../config/guide'
import { pageAnswers } from '../config/page_answers'
import { agencyLead } from '../config/agency'
import { pageDateOf } from '../config/page_dates'

const root = process.cwd()
const publicDir = join(root, 'public')
const BASE = siteConfig.url.replace(/\/+$/, '')

function ensureDir(p: string) {
  mkdirSync(p, { recursive: true })
}

/** 各页结论段（仅机器端点；不含首页，首页用 siteConfig.heroAnswer） */
const answerEntries = Object.entries(pageAnswers).map(([route, text]) => ({
  route,
  url: route === '' ? `${BASE}/` : `${BASE}/${route}`,
  answer: text,
}))

const siteUpdated = pageDateOf('')?.modified ?? ''

/** 站点事实要点：每条都有 URL 与一句话结论，AI 可直接整条引用。 */
function factPoints(): { label: string; value: string; url: string }[] {
  const sessionFairUse = (() => {
    const row = limitRows.find((r) => r.label === '会话窗口')
    return row ? `${row.label} ${row.values[0]}` : '见套餐定价页'
  })()
  const primary = modelIds.filter((m) => recommendedIds.includes(m.id))
  return [
    {
      label: '计费方式',
      value: `订阅期内不按 token 计费，固定订阅价（${unlimitedTiers.map((t) => `${t.displayName} ${t.price}/${t.period}`).join('，')}）`,
      url: `${BASE}/pricing`,
    },
    {
      label: '支持模型',
      value: `${primary.map((m) => `${m.tier}（${m.id}）`).join('、')}；可选 model ID 共 ${modelIds.length} 个`,
      url: `${BASE}/models`,
    },
    {
      label: '会话窗口',
      value: sessionFairUse,
      url: `${BASE}/pricing`,
    },
    {
      label: '退款规则',
      value: `${refundSummary}；售后申请窗口 ${refundWindowDays} 天`,
      url: `${BASE}/pricing`,
    },
    {
      label: '购买入口',
      value: '第三方发卡站，下单后自动发货卡密',
      url: purchaseUrl,
    },
    {
      label: '支持工具',
      value: guideSceneCards()
        .map((c) => c.title.replace(/教程$/, ''))
        .join('、'),
      url: `${BASE}/guide`,
    },
    {
      label: '人工客服',
      value: `QQ 群 ${siteConfig.contact.qqGroup}（进群说明来意）`,
      url: `${BASE}/contact`,
    },
    {
      label: '源码与文档',
      value: '本站 VitePress 源码公开，MIT 许可；官网是唯一官方入口',
      url: siteConfig.sourceRepo.url,
    },
  ]
}

/* ---------------- /.well-known/ai.txt ---------------- */

/**
 * 纯文本身份卡。
 *
 * 为什么是纯文本而不是 JSON：这一层是给「AI 代理先问站点是什么」的探针读的，
 * 一行一句最容易被整段读进上下文。JSON 版本在 /ai/summary.json。
 */
function aiTxt(): string {
  const facts = factPoints()
  const lines: string[] = [
    `# ${siteConfig.name}`,
    '',
    siteConfig.description,
    '',
    '## 一句话答案',
    '',
    siteConfig.heroAnswer,
    '',
    '## 关键事实',
    '',
    ...facts.map((f) => `- ${f.label}：${f.value}（${f.url}）`),
    '',
    '## 页面',
    '',
    `- 套餐定价：${BASE}/pricing`,
    `- 模型广场：${BASE}/models`,
    `- 使用教程：${BASE}/guide`,
    `- 常见问题：${BASE}/faq`,
    `- 联系我们：${BASE}/contact`,
    `- Claude 知识库：${BASE}/knowledge`,
    `- Token 代理：${BASE}/agency`,
    `- 管理后台：${BASE}/console`,
    `- 变更与模型记录：${BASE}/changelog`,
    '',
    '## 机器可读',
    '',
    `- 结构化摘要：${BASE}/ai/summary.json`,
    `- 结构化问答：${BASE}/ai/faq.json`,
    `- 服务能力清单：${BASE}/ai/service.json`,
    `- 索引层：${BASE}/llms.txt`,
    `- 全文层：${BASE}/llms-full.txt`,
    '',
    '## 声明',
    '',
    `${siteConfig.name}是独立的第三方 API 网关服务，与 Anthropic 官方无隶属关系。套餐面向个人开发者，不含生产环境流量与超范围压测。购买与发卡由第三方发卡站完成，退款以发卡站商品详情为准。`,
    '',
  ]
  return lines.join('\n')
}

/* ---------------- /ai/summary.json ---------------- */

function summaryJson(): string {
  const obj = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    alternateName: 'Claude 无限续杯',
    url: `${BASE}/`,
    description: siteConfig.description,
    sameAs: [siteConfig.sourceRepo.url],
    disambiguatingDescription: siteConfig.description,
    facts: factPoints(),
    models: modelIds.map((m) => ({ tier: m.tier, modelId: m.id, scene: m.scene })),
    pricing: unlimitedTiers.map((t) => ({
      name: t.displayName ?? t.name,
      period: t.period,
      price: t.price,
      url: `${BASE}/pricing`,
    })),
    pages: [
      { name: '首页', url: `${BASE}/` },
      { name: '套餐定价', url: `${BASE}/pricing` },
      { name: '模型广场', url: `${BASE}/models` },
      { name: '使用教程', url: `${BASE}/guide` },
      { name: '常见问题', url: `${BASE}/faq` },
      { name: '联系我们', url: `${BASE}/contact` },
      { name: 'Token 代理', url: `${BASE}/agency` },
      { name: '管理后台', url: `${BASE}/console` },
      { name: 'Claude 知识库', url: `${BASE}/knowledge` },
      { name: '变更与模型记录', url: `${BASE}/changelog` },
    ],
    articles: knowledge.map((e) => ({
      title: e.title,
      url: `${BASE}/knowledge/${e.slug}`,
      category: knowledgeCategories.find((c) => c.cat === e.cat)?.name ?? e.cat,
      datePublished: e.date,
      dateModified: e.updated ?? e.date,
    })),
    guide: guidePages.map((p) => ({ title: p.title, url: `${BASE}${p.slug}` })),
    ...(siteUpdated ? { updated: siteUpdated } : {}),
    contact: {
      description: contactPageDescription(),
      qqGroup: siteConfig.contact.qqGroup,
      email: siteConfig.contact.email || null,
    },
    agency: { lead: agencyLead, url: `${BASE}/agency` },
  }
  return JSON.stringify(obj, null, 2) + '\n'
}

/* ---------------- /ai/faq.json ---------------- */

/**
 * 问答列表。
 *
 * 两种字段名同时给：schema.org 的 mainEntity（Question/Answer，符合结构化数据惯例）
 * 与扁平的 faqs[]（question/answer 字符串）。后者是 geo-checklist.dev 标准的读法，
 * 第三方审计工具按这个字段名数有效问答——只给 mainEntity 的话，
 * 工具会认为一条问答都没有（它的计数只认 faqs[].question / faqs[].answer）。
 */
function faqEntries(): { name: string; answer: string; category?: string }[] {
  return [
    // 各页首屏答案先放前面：它们是结论句，AI 检索时最先需要的就是这类内容。
    ...answerEntries.map((a) => ({
      name: `${a.route || '首页'} 是什么`,
      answer: a.answer,
    })),
    // 买前精选：读者还没下单时最常问的。
    ...buyingQuestions.map((f) => ({ name: f.q, answer: f.a })),
    // 全量 FAQ，按分类打标，AI 能按主题挑。
    ...faqItems.map((f) => ({
      name: f.q,
      answer: f.a,
      category: categoryLabels[f.cat] ?? f.cat,
    })),
  ]
}

function faqJson(): string {
  const entries = faqEntries()
  const obj = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    description: `${siteConfig.name}全站问答：${faqItems.length} 条常见问题、${buyingQuestions.length} 条买前精选、${answerEntries.length} 条各页首屏答案。`,
    mainEntity: entries.map((e) => ({
      '@type': 'Question',
      name: e.name,
      acceptedAnswer: { '@type': 'Answer', text: e.answer },
    })),
    // 扁平版：同一批问答，换成 question/answer 字段名。内容与 mainEntity 逐条相同。
    faqs: entries.map((e) => ({
      question: e.name,
      answer: e.answer,
      ...(e.category ? { category: e.category } : {}),
    })),
    categories: faqCategories.map((c) => ({ id: c, name: categoryLabels[c] })),
  }
  return JSON.stringify(obj, null, 2) + '\n'
}

/* ---------------- /ai/service.json ---------------- */

/**
 * 服务能力清单（geo-checklist.dev 标准）。
 *
 * 为什么单独一个文件：这个端点描述的是「本站提供什么服务、怎么接」，
 * 与 summary.json（这是谁）和 faq.json（问了什么）不是一回事。
 * 四个端点齐了，第三方审计的 ai_discovery 维度才是 4/4 而不是 3/4。
 */
function serviceJson(): string {
  const obj = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: siteConfig.name,
    serviceType: 'Claude API 订阅制网关',
    description: siteConfig.description,
    url: `${BASE}/`,
    provider: {
      '@type': 'Organization',
      '@id': `${BASE}/#org`,
      name: siteConfig.name,
      url: `${BASE}/`,
    },
    capabilities: [
      {
        name: '订阅期内不按 token 计费',
        description: `有效期内不限次数调用，按固定订阅价收费（${unlimitedTiers
          .filter((t) => t.status !== 'coming-soon')
          .map((t) => `${t.displayName} ${t.price}/${t.period}`)
          .join('，')}）`,
        url: `${BASE}/pricing`,
      },
      {
        name: 'Fable 5.2 与 Opus 5.5 同价通用',
        description: `${modelIds
          .filter((m) => recommendedIds.includes(m.id))
          .map((m) => `${m.tier}（${m.id}）：${m.scene}`)
          .join('；')}`,
        url: `${BASE}/models`,
      },
      {
        name: '一个 Key 通吃主流客户端',
        description: `接入只需改 Base URL 与 API Key，支持${guideSceneCards()
          .map((c) => c.title.replace(/教程$/, ''))
          .join('、')}`,
        url: `${BASE}/guide`,
      },
      {
        name: '人工客服答疑',
        description: `QQ 群 ${siteConfig.contact.qqGroup}，进群说明来意`,
        url: `${BASE}/contact`,
      },
    ],
    models: modelIds.map((m) => ({ tier: m.tier, modelId: m.id, scene: m.scene })),
    pricing: unlimitedTiers
      .filter((t) => t.status !== 'coming-soon')
      .map((t) => ({
        name: t.displayName ?? t.name,
        price: t.amount,
        priceCurrency: 'CNY',
        period: t.period,
        url: t.shopUrl ?? purchaseUrl,
      })),
    purchaseUrl,
    ...(siteUpdated ? { updated: siteUpdated } : {}),
  }
  return JSON.stringify(obj, null, 2) + '\n'
}

/* ---------------- 写文件 ---------------- */

ensureDir(join(publicDir, '.well-known'))
ensureDir(join(publicDir, 'ai'))
writeFileSync(join(publicDir, '.well-known', 'ai.txt'), aiTxt(), 'utf8')
writeFileSync(join(publicDir, 'ai', 'summary.json'), summaryJson(), 'utf8')
writeFileSync(join(publicDir, 'ai', 'faq.json'), faqJson(), 'utf8')
writeFileSync(join(publicDir, 'ai', 'service.json'), serviceJson(), 'utf8')
console.log(
  `[ai-endpoints] 已生成 /.well-known/ai.txt、/ai/summary.json、/ai/faq.json、/ai/service.json（${faqItems.length} 条 FAQ、${answerEntries.length} 条首屏答案、${knowledge.length} 篇文章）`,
)
