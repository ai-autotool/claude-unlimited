/**
 * 为知识库、教程与营销页生成 AI 可读的 Markdown 副本（GEO）。
 *
 * 产出（写入 public/，由 copy_public 进 dist）：
 *   /index.md /pricing.md /models.md /faq.md /about.md /contact.md /agency.md /console.md /changelog.md
 *   /knowledge/<slug>.md  /guide/<scene>.md  /guide.md
 *
 * HTML 页在 transformHead 挂 rel=alternate type=text/markdown。
 * 首页镜像与当前可见首页同源：套餐摘要 + 买前 FAQ + 买后路径卡 + 开通 FAQ。
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { knowledge } from '../config/knowledge'
import { guideIndex, guidePages, guideBlocks, guideSceneCards } from '../config/guide'
import { siteConfig, contactPageDescription } from '../config/site'
import { rewriteMdLinks } from './md_link_rules'
import { pageAnswers } from '../config/page_answers'
import { unlimitedTiers, shopUrl as purchaseUrl, planPromos, refundNotes } from '../config/plans'
import { limits, excludes, refundWindowDays } from '../config/rules'
import { modelIds, verifiedAt } from '../config/models'
import { faqItems, faqCategories, categoryLabels, categoryLeads, buyingQuestions, afterBuyQuestions } from '../config/faq'
import { aboutPage, aboutBlocks, operator } from '../config/trust'
import { agencyLead, agencyBenefits, agencyAudiences, agencyFaqs } from '../config/agency'
import { consoleSteps, consoleFeatures, consoleFaqs } from '../config/console'

const root = process.cwd()
const publicDir = join(root, 'public')
const docsKnowledge = join(root, 'docs', 'knowledge')
const BASE = siteConfig.url.replace(/\/+$/, '')

function ensureDir(p: string) {
  mkdirSync(p, { recursive: true })
}

function writeKnowledgeMirrors(): number {
  const outDir = join(publicDir, 'knowledge')
  ensureDir(outDir)
  let n = 0
  for (const e of knowledge) {
    const src = join(docsKnowledge, `${e.slug}.md`)
    if (!existsSync(src)) {
      console.warn(`[md] 缺源文件 docs/knowledge/${e.slug}.md，跳过`)
      continue
    }
    const body = readFileSync(src, 'utf8')
    const header = [
      `<!-- markdown mirror for AI / agents; HTML: ${BASE}/knowledge/${e.slug} -->`,
      '',
    ].join('\n')
    writeFileSync(join(outDir, `${e.slug}.md`), header + rewriteMdLinks(body, { repoRelative: false }), 'utf8')
    n++
  }
  return n
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]+>/g, '').trim()
}

function writeGuideMirrors(): number {
  const outDir = join(publicDir, 'guide')
  ensureDir(outDir)
  let n = 0
  for (const p of guidePages) {
    const lines: string[] = [
      `<!-- markdown mirror for AI / agents; HTML: ${BASE}${p.slug} -->`,
      '',
      `# ${p.title}`,
      '',
      `> **一句话答案**：${p.answer}`,
      '',
      p.lead,
      '',
    ]
    for (const b of guideBlocks(p)) {
      lines.push(`## ${b.h2}`)
      lines.push('')
      if (b.lead) {
        lines.push(stripHtml(b.lead))
        lines.push('')
      }
      if (b.steps?.length) {
        for (const s of b.steps) {
          lines.push(`### ${s.title}`)
          lines.push('')
          if (s.goal) {
            lines.push(s.goal)
            lines.push('')
          }
          for (const a of s.action ?? []) {
            lines.push(`- ${stripHtml(a)}`)
          }
          lines.push('')
        }
      }
      if (b.notes?.length) {
        lines.push('注意：')
        for (const note of b.notes) lines.push(`- ${stripHtml(note)}`)
        lines.push('')
      }
    }
    if (p.faq.length) {
      lines.push('## 常见问题')
      lines.push('')
      for (const f of p.faq) {
        lines.push(`### ${f.q}`)
        lines.push('')
        lines.push(f.a)
        lines.push('')
      }
    }
    if (p.related.length) {
      lines.push('## 相关阅读')
      lines.push('')
      for (const r of p.related) lines.push(`- [${r.text}](${BASE}${r.url})`)
      lines.push('')
    }
    const scene = p.slug.replace(/^\/guide\//, '')
    writeFileSync(join(outDir, `${scene}.md`), lines.join('\n'), 'utf8')
    n++
  }

  const indexLines: string[] = [
    `<!-- markdown mirror for AI / agents; HTML: ${BASE}/guide -->`,
    '',
    `# ${guideIndex.title}`,
    '',
    `> **一句话答案**：${guideIndex.answer}`,
    '',
    '## 选择一条路径',
    '',
    ...guideSceneCards().map(
      (c) => `- [${c.title}](${BASE}${c.url}.md)：${c.desc}（${c.meta}）`,
    ),
    '',
  ]
  writeFileSync(join(publicDir, 'guide.md'), indexLines.join('\n'), 'utf8')
  return n + 1
}

function mdHeader(route: string): string {
  const url = route === 'index' ? '/' : `/${route}`
  return `<!-- markdown mirror for AI / agents; HTML: ${BASE}${url} -->\n`
}

function answerLine(route: string): string[] {
  const a = pageAnswers[route]
  return a ? ['', `> **一句话答案**：${a}`, ''] : []
}

function writeMirror(route: string, body: string): void {
  writeFileSync(join(publicDir, `${route}.md`), rewriteMdLinks(mdHeader(route) + body, { repoRelative: false }), 'utf8')
}

/** 首页：与当前可见结构同源——套餐与价格 + 买之前先确认 */
function homeMirror(): string {
  const lines: string[] = []
  lines.push(`# ${siteConfig.name}`, '')
  lines.push(`> **一句话答案**：${siteConfig.heroAnswer}`, '')
  lines.push('## 套餐与价格', '')
  lines.push(
    '有效期内不限次数调用 Fable 5.2 与 Opus 5.5，不按 token 计费；差别主要在时长与同时可开几个会话窗口。' +
      `边界与退款细则见[套餐定价](${BASE}/pricing)。`,
    '',
  )
  lines.push('| 档位 | 有效期 | 价格 | 卖点 |', '|---|---|---|---|')
  for (const t of unlimitedTiers.filter((x) => x.status !== 'coming-soon')) {
    lines.push(`| ${t.displayName ?? t.name} | ${t.period} | ${t.price} | ${t.tagline ?? ''} |`)
  }
  lines.push('')
  lines.push('## 买之前先确认', '')
  lines.push(`下单前最常问的几条；完整分类与更多细节见[常见问题](${BASE}/faq)。`, '')
  for (const it of buyingQuestions) {
    lines.push(`### ${it.q}`, '')
    lines.push(it.a, '')
    if (it.links?.length) {
      lines.push(it.links.map((l) => `[${l.text}](${l.url.startsWith('http') ? l.url : BASE + l.url})`).join(' · '), '')
    }
  }
  lines.push('## Claude 无限卡怎么接入', '')
  lines.push(
    `买完先到 rsxermu666.cn 提 API Key，再按客户端选一条路接入。下面路径卡与[使用教程](${BASE}/guide)索引相同，逐步截图在各场景页。`,
    '',
  )
  for (const c of guideSceneCards()) {
    lines.push(`- [${c.title}](${BASE}${c.url}) — ${c.desc}（${c.meta}）`)
  }
  lines.push('', '## 买之后经常问', '')
  lines.push(
    `买完后最常问的几条；完整开通分类与更多细节见[常见问题](${BASE}/faq#cat-setup)。`,
    '',
  )
  for (const it of afterBuyQuestions) {
    lines.push(`### ${it.q}`, '')
    lines.push(it.a, '')
    if (it.links?.length) {
      lines.push(it.links.map((l) => `[${l.text}](${l.url.startsWith('http') ? l.url : BASE + l.url})`).join(' · '), '')
    }
  }
  return lines.join('\n')
}

function pricingMirror(): string {
  const lines: string[] = []
  lines.push('# Claude 无限卡套餐与价格', '')
  lines.push(...answerLine('pricing'))
  lines.push('## 在售档位', '')
  lines.push('| 档位 | 有效期 | 价格 | 会话窗口 | 卖点 |', '|---|---|---|---|---|')
  for (const t of unlimitedTiers) {
    const win = t.features.find((f) => f.includes('会话窗口'))?.replace(/^同时(可开)?\s*/, '') ?? `${limits.sessions} 个`
    lines.push(`| ${t.displayName ?? t.name} | ${t.period} | ${t.price} | ${win} | ${t.tagline ?? ''} |`)
  }
  lines.push('')
  lines.push('购买入口：第三方发卡站 ' + purchaseUrl + '（下单后自动发货卡密）。', '')
  lines.push('## 退款规则', '')
  lines.push(`- 售后申请窗口为购买后 ${refundWindowDays} 天内。`)
  for (const n of refundNotes) lines.push(`- ${n}`)
  lines.push('')
  lines.push('## 公平使用', '')
  lines.push(`- 基础档同时可开 ${limits.sessions} 个会话窗口；双窗 / 三窗档以对应套餐为准。`)
  lines.push('- 不按 token 计费不代表没有边界：套餐按同时可开的会话窗口数区分。')
  lines.push('')
  lines.push('## 不包含的项目', '')
  for (const e of excludes) lines.push(`- ${e.label}：${e.value}`)
  lines.push('')
  lines.push('## 说明', '')
  for (const p of planPromos) lines.push(`- ${p.text}`)
  lines.push('')
  return lines.join('\n')
}

function modelsMirror(): string {
  const lines: string[] = []
  lines.push('# Claude 模型广场', '')
  lines.push(...answerLine('models'))
  lines.push('## 可选模型', '')
  lines.push(`档位信息核对时间：${verifiedAt}。`, '')
  lines.push('| 层级 | model ID | 适合场景 | 定位 |', '|---|---|---|---|')
  for (const m of modelIds) {
    lines.push(`| ${m.tier} | ${m.id} | ${m.scene} | ${m.pick === 'primary' ? '推荐添加' : '备用'} |`)
  }
  lines.push('')
  lines.push('## 关于模型', '')
  for (const f of faqItems.filter((q) => q.cat === 'product' && /模型/.test(q.q))) {
    lines.push(`### ${f.q}`, '')
    lines.push(f.a, '')
  }
  lines.push('## 相关页面', '')
  lines.push(`- [套餐与价格](${BASE}/pricing)：订阅期内不按 token 计费，选 Opus 不另加价`)
  lines.push(`- [常见问题](${BASE}/faq)：全量问答`)
  lines.push('')
  return lines.join('\n')
}

function faqMirror(): string {
  const lines: string[] = []
  lines.push('# Claude 无限卡常见问题', '')
  lines.push(...answerLine('faq'))
  lines.push(`共 ${faqItems.length} 条，分 ${faqCategories.length} 类。`, '')
  for (const cat of faqCategories) {
    lines.push(`## ${categoryLabels[cat]}`, '')
    lines.push(categoryLeads[cat], '')
    for (const it of faqItems.filter((q) => q.cat === cat)) {
      lines.push(`### ${it.q}`, '')
      lines.push(it.a, '')
      if (it.links?.length) {
        lines.push(it.links.map((l) => `[${l.text}](${l.url.startsWith('http') ? l.url : BASE + l.url})`).join(' · '), '')
      }
    }
  }
  lines.push('## 还没解决？', '')
  lines.push(`联系人工客服：见[联系我们](${BASE}/contact)（QQ 群，进群说明来意）。`, '')
  return lines.join('\n')
}

function aboutMirror(): string {
  const lines: string[] = []
  lines.push('# 关于我们', '')
  lines.push('', aboutPage.lead, '')
  for (const b of aboutBlocks) {
    lines.push(`## ${b.h2 || b.nav}`, '')
    if (b.lead) lines.push(b.lead, '')
    for (const f of b.facts ?? []) {
      lines.push(`- **${f.label}**：${f.body}`)
    }
    if (b.facts?.length) lines.push('')
    for (const s of b.subsections ?? []) {
      lines.push(`### ${s.h3}`, '')
      for (const it of s.items) lines.push(`- ${it}`)
      lines.push('')
    }
    for (const it of b.items ?? []) lines.push(`- ${it}`)
    if (b.items?.length) lines.push('')
  }
  lines.push('## 联系方式', '')
  lines.push(`- 运营主体：${operator.company || '未对外公示'}`)
  lines.push(`- ICP 备案：${operator.icp || '暂无'}`)
  lines.push(`- 人工客服：QQ 群 ${operator.qqGroup || ''}`)
  lines.push(`- 邮箱：${operator.email || '暂无'}`)
  lines.push(`- 管理后台：${operator.consoleUrl}`)
  lines.push(`- 购买与支付：${operator.purchaseUrl}`)
  lines.push('')
  return lines.join('\n')
}

function contactMirror(): string {
  const lines: string[] = []
  lines.push('# 联系我们', '')
  lines.push(...answerLine('contact'))
  lines.push(contactPageDescription(), '')
  lines.push(`- 人工客服：QQ 群 ${siteConfig.contact.qqGroup || ''}（进群说明来意）`)
  lines.push(`- 邮件：${siteConfig.contact.email || '暂无'}`)
  lines.push(`- 在线助手：页面右下角浮标，输入关键词可直接回答常见问题`)
  lines.push('')
  return lines.join('\n')
}

function agencyMirror(): string {
  const lines: string[] = []
  lines.push('# Token 代理', '')
  lines.push(...answerLine('agency'))
  lines.push(agencyLead, '')
  lines.push('## 为什么值得做', '')
  for (const b of agencyBenefits) lines.push(`- **${b.title}**：${b.desc}`)
  lines.push('')
  lines.push('## 适合谁', '')
  for (const a of agencyAudiences) lines.push(`- **${a.title}**：${a.desc}`)
  lines.push('')
  lines.push('## 常见问题', '')
  for (const f of agencyFaqs) {
    lines.push(`### ${f.q}`, '')
    lines.push(f.a, '')
  }
  lines.push(`合作方式：进 QQ 群备注「代理」。人工客服：QQ 群 ${siteConfig.contact.qqGroup || ''}。`, '')
  return lines.join('\n')
}

function consoleMirror(): string {
  const lines: string[] = []
  lines.push('# rsxermu666.cn 管理后台', '')
  lines.push(...answerLine('console'))
  lines.push('## 上手三步', '')
  for (const s of consoleSteps) lines.push(`${s.n}. **${s.title}**：${s.blurb}`)
  lines.push('')
  lines.push('## 能做什么', '')
  for (const f of consoleFeatures) lines.push(`- **${f.name}**：${f.blurb}`)
  lines.push('')
  lines.push('## 常见问题', '')
  for (const f of consoleFaqs) {
    lines.push(`### ${f.q}`, '')
    lines.push(f.a, '')
    if (f.links?.length) {
      lines.push(f.links.map((l) => `[${l.text}](${l.url.startsWith('http') ? l.url : BASE + l.url})`).join(' · '), '')
    }
  }
  lines.push(`操作台：${siteConfig.partners.find((p) => p.id === 'console')?.url ?? ''}`, '')
  return lines.join('\n')
}

/** changelog：直接镜像 docs 正文（AI 端点用；不改公开 HTML 页结构） */
function changelogMirror(): string {
  const src = join(root, 'docs', 'changelog.md')
  if (!existsSync(src)) return '# Claude 无限卡更新与模型变更记录\n'
  const body = readFileSync(src, 'utf8')
  const stripped = body.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
  const content = stripped.replace(/^#\s+.*$/m, '').trim()
  return ['# Claude 无限卡更新与模型变更记录', '', content, ''].join('\n')
}

function writeMarketingMirrors(): number {
  const builders: [string, () => string][] = [
    ['index', homeMirror],
    ['pricing', pricingMirror],
    ['models', modelsMirror],
    ['faq', faqMirror],
    ['about', aboutMirror],
    ['contact', contactMirror],
    ['agency', agencyMirror],
    ['console', consoleMirror],
    ['changelog', changelogMirror],
  ]
  for (const [route, build] of builders) writeMirror(route, build())
  return builders.length
}

const k = writeKnowledgeMirrors()
const g = writeGuideMirrors()
const m = writeMarketingMirrors()
console.log(`[md] 已生成知识库 ${k} 篇 + 教程 ${g} 份 + 营销页 ${m} 份 Markdown 副本 → public/`)
