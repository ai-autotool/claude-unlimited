/**
 * 从 config/ 与 docs/ 生成仓库根 README.md 里的清单区块。
 *
 * 为什么生成：知识库精选与总篇数、教程场景、FAQ、定价导流句全部从单一数据源派生，
 * README 只做呈现（项目铁律「数字不许手写进文档」）。
 *
 * 仓面定位：文档 / 源码仓。价格表、发卡站购买链、QQ 客服码不进 README（GitHub AUP §10）。
 * 官网转化靠链接栏与深链；生成的官网 URL 统一带 UTM。
 *
 * 两种模式：
 *   npm run gen:readme          写入 README.md
 *   npm run check:readme -- --check  只校验，不一致则 exit 1（CI 用）
 *
 * 幂等：只替换哨兵注释之间的内容，手写区永不触碰。哨兵缺失或不成对 → 报错退出。
 *
 * 用法：npx tsx scripts/gen_readme_index.ts [--check]
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import GithubSlugger from 'github-slugger'

import { siteConfig } from '../config/site'
import { knowledge, knowledgeCategories } from '../config/knowledge'
import { faqItems } from '../config/faq'
import { guideSceneCards } from '../config/guide'
import { REPO_MIRROR_DIRS } from './md_link_rules'

const HERE = dirname(fileURLToPath(import.meta.url))
const SITE = join(HERE, '..')
const REPO = join(SITE, '..')
const README = join(REPO, 'README.md')

const BASE = siteConfig.url.replace(/\/+$/, '')
const CHECK_ONLY = process.argv.includes('--check')

/** README → 官网归因；各区块共用，避免手写漏参 */
const UTM = 'utm_source=github&utm_medium=readme&utm_campaign=repo_home'

/** 拼官网绝对 URL，自动带 UTM（已有 query 则追加） */
function siteUrl(path = ''): string {
  const p = path.startsWith('/') ? path : path ? `/${path}` : ''
  const base = `${BASE}${p}`
  return base.includes('?') ? `${base}&${UTM}` : `${base}?${UTM}`
}

/** 仓库内相对路径（README 在仓库根，链接要能直接点开） */
function repoPath(abs: string): string {
  return relative(REPO, abs).split(sep).join('/')
}

/**
 * README 禁词：防止再生成/手写回「仓内收银」信号。
 * 命中则 gen / check 一律失败。
 */
const README_BAN_PATTERNS: { re: RegExp; why: string }[] = [
  { re: /catfk\.com/i, why: '发卡站购买链不得出现在 README' },
  { re: /\[购买\]\(/, why: '不得在 README 放「购买」链' },
  { re: /立即购买/, why: '不得在 README 出现「立即购买」话术' },
  { re: /QQ\s*交流群/, why: '售后群号/话术放官网联系页，不进 README' },
  { re: /1128031797/, why: 'QQ 群号不得出现在 README' },
  { re: /qq-group-qr/i, why: 'QQ 二维码不得出现在 README' },
  { re: /客服微信/, why: '客服微信不得出现在 README / 社区文件' },
  { re: /^关键词：.*(购买|多少钱|月卡|周卡|续杯)/m, why: '不得堆砌购买意图关键词行' },
]

function assertReadmeSafe(src: string, label: string): void {
  const hits: string[] = []
  for (const { re, why } of README_BAN_PATTERNS) {
    if (re.test(src)) hits.push(`- ${why}（匹配 ${re}）`)
  }
  if (!hits.length) return
  console.error(`[readme] ${label} 未通过防广告禁词门禁：`)
  for (const h of hits) console.error(h)
  process.exit(1)
}

/* ---------------------------------------------------------------- 区块生成 */

function guideBlock(): string {
  const cards = guideSceneCards()
  const rows = cards.map((c) => {
    const url = siteUrl(c.url)
    return `| [${c.title}](${url}) | ${c.desc} | ${c.meta} |`
  })
  return [
    `按你用的客户端选一条路，每条路都有完整步骤与真实截图。共 ${cards.length} 条路径。`,
    '',
    '| 客户端 | 这条路讲什么 | 规模 |',
    '|---|---|---|',
    ...rows,
    '',
    `全部路径：[使用教程索引](${siteUrl('/guide')})`,
  ].join('\n')
}

function knowledgeBlock(): string {
  let items = knowledge.filter((k) => k.featured)
  if (!items.length) {
    const cats = [...knowledgeCategories].sort((a, b) => a.order - b.order)
    items = cats
      .map((c) => knowledge.find((k) => k.cat === c.cat))
      .filter((k): k is (typeof knowledge)[number] => Boolean(k))
  }
  const parts: string[] = [
    `精选 ${items.length} 篇（完整 ${knowledge.length} 篇见[Claude 知识库](${siteUrl('/knowledge')})）。官网与仓库是同一份正文。`,
    '',
    '| 文章 | 一句话 | 仓库源码 |',
    '|---|---|---|',
  ]
  for (const k of items) {
    const mirror = `${REPO_MIRROR_DIRS.knowledge}/${k.slug}.md`
    const src = repoPath(join(SITE, 'docs', 'knowledge', `${k.slug}.md`))
    // 仓面摘要脱敏：管理后台域名等只留官网，不改 config 原文
    const summary = (k.summary || k.desc).replace(
      /\s*rsxermu666\.cn\s*/gi,
      '',
    )
    parts.push(
      `| [${k.title}](${siteUrl(`/knowledge/${k.slug}`)}) | ${summary} | [\`${mirror}\`](${mirror}) · [源码](${src}) |`,
    )
  }
  return parts.join('\n')
}

/**
 * 取答案的结论段：按空行切段，取第一段。
 * 第一段以冒号结尾时，把列表段一并带上。
 */
function answerLead(a: string): string {
  const parts = a.split('\n\n')
  let out = parts[0].trim()
  if (/[：:]$/.test(out) && parts[1]) out += '\n\n' + parts[1].trim()
  return out
}

/**
 * README 只收技术/用法类精选。
 * 退款、有效期、套餐选型、「另买一张卡」等交易决策全文留在官网 FAQ，避免仓面像广告落地页。
 */
const README_FAQ_EXCLUDE = new Set([
  'cat-product-refund',
  'cat-product-period',
  'cat-product-price',
  'cat-product-opus-fable-card',
  'cat-product-client-unlimited',
])

function faqBlock(): string {
  const items = faqItems.filter((f) => f.featured && !README_FAQ_EXCLUDE.has(f.id))
  if (!items.length) return '（还没有标记精选问题）'
  const parts: string[] = [
    `用法与边界相关的几个；完整 FAQ 见[官网常见问题](${siteUrl('/faq')})。`,
  ]
  for (const f of items) {
    parts.push('')
    parts.push('<details>')
    parts.push(`<summary><strong>${f.q}</strong></summary>`)
    parts.push('')
    parts.push(answerLead(f.a))
    parts.push('')
    parts.push('</details>')
  }
  return parts.join('\n')
}

/** 不定价、不卖货：仓面不挂价目与购买 CTA，细则只指向官网总入口 */
function plansBlock(): string {
  return [
    '计费方式、服务范围与售后规则以官网为准；本仓库不维护价目表，也不受理交易类咨询。',
    '',
    `→ [官网](${siteUrl('/')})`,
  ].join('\n')
}

/* ---------------------------------------------------------------- 目录与简介 */

function readmeH2Titles(src: string): string[] {
  const out: string[] = []
  for (const line of src.split('\n')) {
    const m = line.match(/^(##|###)\s+(.+?)\s*$/)
    if (!m) continue
    const t = m[2].trim()
    if (!t || t.startsWith('<!--')) continue
    out.push(t)
  }
  return out
}

function tocBlock(src: string): string {
  const titles = readmeH2Titles(src)
  const slugger = new GithubSlugger()
  const selfSlug = slugger.slug('目录')
  const rows = titles
    .filter((t) => t !== '目录')
    .map((t) => {
      const slug = slugger.slug(t)
      return `- [${t}](#user-content-${slug})`
    })
  return ['**目录**', '', `- [目录](#user-content-${selfSlug})`, ...rows].join('\n')
}

/**
 * 仓库定位短述（技术向）。购买意图 keywords 只留在官网 meta，不进 GitHub README。
 */
function seoBlock(): string {
  return [
    `本仓库是 [Claude Unlimited](${siteUrl('/')}) 文档站的公开源码：VitePress 站点、接入教程与 Claude Code / 桌面版知识库正文。`,
    '',
    '网关与计费实现不开源。本仓 issue / discussion 只处理文档与源码问题；服务开通与支持请走官网。',
  ].join('\n')
}

/* ---------------------------------------------------------------- 哨兵替换 */

const BLOCKS: { key: string; gen: (src: string) => string }[] = [
  { key: 'guide', gen: () => guideBlock() },
  { key: 'knowledge', gen: () => knowledgeBlock() },
  { key: 'faq', gen: () => faqBlock() },
  { key: 'plans', gen: () => plansBlock() },
  { key: 'seo', gen: () => seoBlock() },
  { key: 'toc', gen: (src) => tocBlock(src) },
]

function replaceBlock(src: string, key: string, body: string): string {
  const start = `<!-- readme:${key}:start -->`
  const end = `<!-- readme:${key}:end -->`
  const si = src.indexOf(start)
  const ei = src.indexOf(end)
  if (si < 0 || ei < 0) {
    throw new Error(`README 缺少哨兵 ${start} / ${end}，请手工补上再跑（脚本不自动插入）`)
  }
  if (ei < si) {
    throw new Error(`README 的哨兵顺序反了：${end} 出现在 ${start} 之前`)
  }
  const head = src.slice(0, si + start.length)
  const tail = src.slice(ei)
  return `${head}\n\n${body}\n\n${tail}`
}

/* ---------------------------------------------------------------- 主流程 */

if (!existsSync(README)) {
  console.error(`[readme] 找不到 ${README}`)
  process.exit(1)
}

const original = readFileSync(README, 'utf-8')
let next = original
for (const b of BLOCKS) {
  next = replaceBlock(next, b.key, b.gen(next))
}

assertReadmeSafe(next, CHECK_ONLY ? '校验稿' : '生成稿')

if (next === original) {
  console.log('[readme] README 与生成结果一致')
  process.exit(0)
}

if (CHECK_ONLY) {
  console.error('[readme] README 与生成结果不一致。跑 `npm run gen:readme` 更新。')
  const a = original.split('\n')
  const b = next.split('\n')
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i]) {
      console.error(`  第 ${i + 1} 行：`)
      console.error(`    现状: ${a[i] ?? '(无)'}`)
      console.error(`    应为: ${b[i] ?? '(无)'}`)
      break
    }
  }
  process.exit(1)
}

writeFileSync(README, next, 'utf-8')
console.log(`[readme] 已更新 ${README}（${BLOCKS.length} 个区块）`)
