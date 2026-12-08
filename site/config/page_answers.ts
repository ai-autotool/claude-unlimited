/**
 * 各营销页给 AI 用的结论段（喂 /ai/*.json、Markdown 副本）。
 *
 * 只服务机器可读端点，不挂到 PageShell / 首页可见 UI。
 * 数字全部从 config/ 派生；文案硬约束见 answerProblems()。
 */

/** 中文语境下「一个数字」：阿拉伯数字或中文数字都算 */
const HAS_DIGIT = /[0-9]|[一二三四五六七八九十百千万亿]/

/** 依赖上下文、脱离本页就读不懂的措辞 */
const CONTEXT_DEPENDENT = ['如上所述', '如上', '上文', '下文', '本页', '以上', '如下所述', '接下来将', '接下来会']

/** 一段答案的硬约束检查。构建期由 check_dist 调用。 */
export function answerProblems(text: string): string[] {
  const problems: string[] = []
  const bare = text.replace(/\s+/g, '')
  if (bare.length < 40) problems.push(`过短（${bare.length} 字），至少 40 字`)
  if (bare.length > 90) problems.push(`过长（${bare.length} 字），应压到 90 字内`)
  if (!HAS_DIGIT.test(text)) problems.push('没有具体数字')
  for (const bad of CONTEXT_DEPENDENT) {
    if (text.includes(bad)) problems.push(`含依赖上下文的措辞「${bad}」`)
  }
  return problems
}

/* ---------------- 各页答案（数字全部派生） ---------------- */

/* 各页答案的数字全部从 config/ 派生（档位、模型、FAQ 条数、文章数、群号），
   手写数字必然漂移——「限流数字单点化」是本项目已有的规矩，这里沿用。 */
import { modelIds, recommendedIds } from './models'
import { faqItems, faqCategories, buyingQuestions } from './faq'
import { siteConfig } from './site'
import { agencyBenefits } from './agency'
import { consoleSteps } from './console'
import { knowledge } from './knowledge'

/** /models：承诺的模型数与两个主推 model ID 都从 config/models.ts 取 */
const modelsAnswer = (() => {
  const primary = modelIds.filter((m) => recommendedIds.includes(m.id))
  const ids = primary.map((m) => `${m.tier}（${m.id}）`).join(' 与 ')
  return `Claude 无限卡承诺 ${primary.length} 个模型：${ids}。有效期内不限次数调用，不按 token 计费。`
})()

/** /faq：条数、分类数、买前精选条数都从 config/faq.ts 取 */
const faqAnswer = (() => {
  const cats = faqCategories.length
  return `Claude 无限卡常见问题共 ${faqItems.length} 条，分商品与套餐、开通与配置、日常使用、限速与报错、安全与联系 ${cats} 类；买前最关心的 ${buyingQuestions.length} 条摊开在页首。`
})()

/** /contact：群号从 config/site.ts 取 */
const contactAnswer = (() => {
  const qq = siteConfig.contact.qqGroup
  return `Claude 无限卡的售后、技术支持、代理与商务都进 QQ 群 ${qq ? qq : ''}，扫码或复制群号加入、进群说明来意即可；不对外承诺个人微信。`
})()

/** /agency：优势条数从 config/agency.ts 取 */
const agencyAnswer = (() => {
  return `Token 代理零押金起步，官方给 ${agencyBenefits.length} 条支持理由与基础 Agent 用法教学答疑；适合已有社群、私域或个人副业者长期供货与复购。`
})()

/** /console：后台上手步数从 config/console.ts 取 */
const consoleAnswer = (() => {
  return `rsxermu666.cn 是 Claude 无限卡官方管理后台，${consoleSteps.length} 步上手：粘贴激活码兑换、提取 sk- 开头的 API Key、一键导入 Claude Code 与 Cursor 配置。`
})()

/**
 * /knowledge：文章数、分类数与总阅读时长都从 config/knowledge.ts 取。
 * 分钟数是「分钟」不是「字数」——页面上的「约 N 分钟」用的是同一份 minutes 字段，AI 读到的与人类一致。
 */
const knowledgeAnswer = (() => {
  const cats = new Set(knowledge.map((k) => k.cat)).size
  const minutes = knowledge.reduce((a, k) => a + (k.minutes ?? 0), 0)
  return `Claude 知识库现有 ${knowledge.length} 篇原创文章，分 ${cats} 类主题、约 ${minutes} 分钟读完；每篇先给一句话答案，再给常见问题与正文。`
})()

/**
 * 路由 → AI 结论段（无前导斜杠）。
 * 首页 / guide / pricing 的结论在各自既有字段里，不重复登记。
 */
export const pageAnswers: Record<string, string> = {
  models: modelsAnswer,
  faq: faqAnswer,
  contact: contactAnswer,
  agency: agencyAnswer,
  console: consoleAnswer,
  knowledge: knowledgeAnswer,
}

export function pageAnswerOf(route: string): string | undefined {
  return pageAnswers[route]
}
