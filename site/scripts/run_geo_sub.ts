/**
 * 第三方 GEO 审计子命令的通用入口 —— 把 geo-optimizer-skill 的单个子命令包成 npm 入口。
 *
 * 为什么不直接把命令写在 package.json 里：geo 不在本仓依赖里（uv tool 隔离安装），
 * 可执行文件路径随平台不同（Windows 在 ~/.local/bin，Linux 在 ~/.local/share/uv/tools/…）。
 * 这层封装负责找可执行文件、拼参数、把 JSON 报告落到 temp/，找不到工具时跳过而不让 CI 变红。
 *
 * 用法：
 *   npm run audit:geo:access                    # AI 代理可达性（含 AI 发现端点检查）
 *   npm run audit:geo:authority                 # 主题权威度（需要 --sitemap，默认取站点 sitemap）
 *   npm run audit:geo:coherence                 # 术语一致性
 *   npm run audit:geo:access -- --url <URL>    # 换目标 URL
 *   npm run audit:geo:authority -- --max-pages 40
 *
 * 参数透传：--url / --sitemap / --max-pages / --brand / --format / --output 都直接转发给 geo。
 * 额外支持 --json 打印原始 JSON 便于脚本消费。
 *
 * 依赖：
 *   uv tool install geo-optimizer-skill
 * 找不到 geo 时脚本跳过并给出安装提示（这是审计工具，不是门禁）。
 */
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { siteConfig } from '../config/site'

const root = process.cwd()
const SITE = siteConfig.url.replace(/\/+$/, '')
const tempDir = join(root, 'temp', 'seo_probe')

/** 子命令名：脚本名去掉 .ts 前缀即 geo 的子命令名（run_geo_access -> access） */
const cmdName = process.argv[2]?.replace(/^run_geo_/, '') ?? ''
const argv = process.argv.slice(3)

const SUBCOMMANDS = ['access', 'authority', 'coherence', 'citations', 'perception', 'schema']
if (!SUBCOMMANDS.includes(cmdName)) {
  console.error(`[audit:geo:${cmdName || '?'}] 未知子命令。可用：${SUBCOMMANDS.join('、')}`)
  process.exit(1)
}

/** 找 geo 可执行文件：PATH → uv tool 目录 → Windows 用户目录下的 .local/bin。 */
function findGeo(): string | null {
  const isWin = process.platform === 'win32'
  const home = process.env.USERPROFILE || process.env.HOME || ''
  const candidates = [
    'geo',
    'geo.exe',
    join(home, '.local', 'bin', isWin ? 'geo.exe' : 'geo'),
    join(home, '.local', 'share', 'uv', 'tools', 'geo-optimizer-skill', 'bin', 'geo'),
  ]
  for (const c of candidates) {
    try {
      if (c.includes('/') || c.includes('\\')) {
        if (existsSync(c)) return c
      } else {
        const r = spawnSync(isWin ? 'cmd' : 'sh', isWin ? ['/c', 'where', c] : ['-c', `command -v ${c}`], {
          encoding: 'utf8',
        })
        if (r.status === 0) return c
      }
    } catch {
      /* 试下一个 */
    }
  }
  return null
}

const geo = findGeo()
if (!geo) {
  console.log(`[audit:geo:${cmdName}] 未找到 geo 可执行文件，跳过。`)
  console.log('  安装：uv tool install geo-optimizer-skill')
  process.exit(0)
}

/** 转发参数：把本仓用得上的选项接住，其余原样透传。 */
const passthrough: string[] = []
let url = SITE + '/'
let sitemap = ''
let maxPages = '20'
let brand = ''
let format = 'text'

for (let i = 0; i < argv.length; i++) {
  const a = argv[i]
  const next = () => argv[++i]
  if (a === '--url') url = next()
  else if (a === '--sitemap') sitemap = next()
  else if (a === '--max-pages') maxPages = next()
  else if (a === '--brand') brand = next()
  else if (a === '--format') format = next()
  else passthrough.push(a)
}

const args = [cmdName]
if (cmdName === 'access') {
  args.push('--url', url)
} else {
  args.push('--sitemap', sitemap || `${SITE}/sitemap.xml`)
  args.push('--max-pages', maxPages)
  if (brand) args.push('--brand', brand)
}
args.push('--format', 'json')
args.push(...passthrough)

mkdirSync(tempDir, { recursive: true })
const rawPath = join(tempDir, `geo_${cmdName}.json`)

console.log(`[audit:geo:${cmdName}] geo ${args.join(' ')}`)
const run = spawnSync(geo, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
if (run.stderr) process.stderr.write(run.stderr)

// 工具的 JSON 输出：优先 --output 文件，其次 stdout。
let raw = ''
if (existsSync(rawPath)) {
  raw = readFileSync(rawPath, 'utf8')
} else {
  raw = run.stdout ?? ''
  try {
    writeFileSync(rawPath, raw, 'utf8')
  } catch {
    /* 落盘失败不影响输出 */
  }
}

let parsed: unknown = null
try {
  parsed = JSON.parse(raw)
} catch {
  parsed = null
}

if (argv.includes('--json')) {
  console.log(typeof parsed === 'string' ? parsed : JSON.stringify(parsed ?? {}, null, 2))
} else if (parsed && typeof parsed === 'object') {
  console.log(JSON.stringify(parsed, null, 2))
} else {
  console.log(run.stdout ?? raw)
}

console.log(`[audit:geo:${cmdName}] 原始报告：${rawPath}`)
console.log(`[audit:geo:${cmdName}] 退出码 ${run.status ?? 0}（审计工具，非门禁：退出码非 0 不代表站点有问题）`)
