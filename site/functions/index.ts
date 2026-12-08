/**
 * 首页的 Markdown 内容协商（Cloudflare Pages Function）。
 *
 * 背景：AI 与爬虫会带 `Accept: text/markdown` 来探页面。按 llmstxt.org 惯例，
 * 带这份请求头时应当直接拿到 Markdown，而不是 HTML。
 *
 * 为什么不走 Cloudflare 官方的 Markdown for Agents：那是 zone 级开关，
 * 只对 Pro / Business / Enterprise 套餐开放，本站 zone 是 Free。
 * Pages Function 在免费套餐可用。
 *
 * 只处理首页：AI 探测端点时拿的是站点根 URL。调用范围由 public/_routes.json
 * 限定为只有 "/" 进函数，其余路径仍是纯静态资源。
 *
 * 类型：本地声明最小集合，不引 @cloudflare/workers-types（与 DOM lib 冲突）。
 */

interface Fetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>
}

interface PagesContext {
  request: Request
  next(): Promise<Response>
  env: { ASSETS: Fetcher }
}

/** 与 public/_headers 的 /* 段保持一致；函数响应不经 _headers，须显式补。 */
const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
}

/** 与 public/_headers 的 /*.html 段一致 */
const HOME_CACHE_CONTROL = 'public, max-age=0, must-revalidate'

export const onRequest = async (context: PagesContext): Promise<Response> => {
  try {
    return await handle(context)
  } catch (err) {
    console.error('[functions] 首页 markdown 协商失败，回落到静态资源', err)
    return context.next()
  }
}

async function handle(context: PagesContext): Promise<Response> {
  const accept = context.request.headers.get('accept') ?? ''

  if (!accept.includes('text/markdown')) {
    const res = await context.next()
    const headers = new Headers(res.headers)
    headers.set('Vary', 'Accept')
    headers.set('Cache-Control', HOME_CACHE_CONTROL)
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v)
    return new Response(res.body, { status: res.status, headers })
  }

  const mdUrl = new URL('/index.md', context.request.url)
  const mdReq = new Request(mdUrl, {
    method: context.request.method === 'HEAD' ? 'HEAD' : 'GET',
  })
  const mdRes = await context.env.ASSETS.fetch(mdReq)
  if (!mdRes.ok) {
    return context.next()
  }

  const headers = new Headers(mdRes.headers)
  headers.set('Content-Type', 'text/markdown; charset=utf-8')
  headers.set('Vary', 'Accept')
  headers.set('Cache-Control', HOME_CACHE_CONTROL)
  headers.delete('Content-Encoding')
  headers.delete('ETag')
  headers.delete('Last-Modified')
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) headers.set(k, v)
  return new Response(mdRes.body, { status: mdRes.status, headers })
}
