/**
 * 页面更新日期 —— sitemap lastmod 与 JSON-LD dateModified 的唯一数据源。
 *
 * 只服务机器信号（sitemap / JSON-LD），不驱动页面可见「更新于」标签。
 * 改某页正文或配置时，把对应项的 modified 往后挪；只改代码不改文案不算。
 */

export interface PageDate {
  /** 首次上线日（YYYY-MM-DD） */
  published: string
  /** 最后改动日（YYYY-MM-DD） */
  modified: string
}

/**
 * 键 = 路由（首页是 ''，其余不带前导斜杠；教程场景页是 guide/cc）。
 */
export const pageDates: Record<string, PageDate> = {
  // 首页：theme/index.vue + config/site.ts heroAnswer（套餐摘要 + 买前 FAQ）
  '': { published: '2026-10-09', modified: '2026-11-05' },

  pricing: { published: '2026-10-09', modified: '2026-12-01' },
  models: { published: '2026-10-12', modified: '2026-11-18' },
  faq: { published: '2026-10-09', modified: '2026-12-02' },
  // 2026-12-02：对外隐藏微信
  contact: { published: '2026-11-17', modified: '2026-12-02' },
  console: { published: '2026-10-12', modified: '2026-11-17' },
  agency: { published: '2026-11-17', modified: '2026-12-02' },
  about: { published: '2026-10-13', modified: '2026-11-13' },
  changelog: { published: '2026-10-13', modified: '2026-11-20' },
  knowledge: { published: '2026-10-12', modified: '2026-11-20' },
  guide: { published: '2026-10-09', modified: '2026-11-20' },

  'guide/cc': { published: '2026-10-20', modified: '2026-11-18' },
  'guide/cli': { published: '2026-10-28', modified: '2026-11-18' },
  'guide/codex': { published: '2026-10-20', modified: '2026-11-18' },
  'guide/cursor': { published: '2026-10-20', modified: '2026-11-18' },
  'guide/desktop': { published: '2026-10-20', modified: '2026-11-18' },
  'guide/workbuddy': { published: '2026-10-20', modified: '2026-11-18' },
}

export function pageDateOf(route: string): PageDate | undefined {
  return pageDates[route]
}

export function pageModifiedOf(route: string, guideUpdated?: string): string | undefined {
  if (route.startsWith('guide/') && guideUpdated) return guideUpdated
  return pageDateOf(route)?.modified
}
