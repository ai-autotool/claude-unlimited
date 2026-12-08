/**
 * 给结构化数据节点补日期字段 —— 服务端（构建期注入产物）与客户端（降级注入）共用。
 *
 * datePublished / dateModified 的权威源是 config/page_dates.ts。
 * 只写进 JSON-LD，不驱动页面可见「更新于」文案（避免为刷 GEO 分改 UI）。
 */
import { pageDateOf } from '../../../config/page_dates'

const DATED_TYPES = new Set(['WebPage', 'CollectionPage', 'Article', 'TechArticle', 'BlogPosting'])

type Node = Record<string, unknown>

/**
 * 原地给 graph 里的页面级节点补 datePublished / dateModified。
 * 节点上已有同名字段时不动；路由没登记时不写空值。
 */
export function applyPageDates(graph: Node[], route: string): Node[] {
  const d = pageDateOf(route)
  if (!d) return graph
  return graph.map((n) => {
    if (!DATED_TYPES.has(String(n['@type']))) return n
    return {
      ...n,
      datePublished: n.datePublished ?? d.published,
      dateModified: n.dateModified ?? d.modified,
    }
  })
}
