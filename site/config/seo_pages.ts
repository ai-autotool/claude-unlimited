/**
 * 营销页 per-page keywords —— 首页 / 定价 / 模型广场的唯一 tags 真源。
 *
 * 由 config.mts 的 transformHead 按路由注入 meta keywords，覆盖全局那一串。
 * 约定与 consoleTags / agencyTags 相同：只放用户真会搜的词，不堆砌；
 * 购买意图复合词（opus/fable 无限卡）主场在 /pricing，/models 只挂型号与 ID。
 */

/**
 * 首页：品牌四问主场（是什么 / 续杯别名 / 国内·中转 / 怎么用）
 *
 * 一词一主场：客户端 × 无限卡（cursor/workbuddy/codex/claude code）归各 /guide/*；
 * 裸词 rsxermu666 归 /console；opus/fable 复合购买词归 /pricing。
 * 这些词可在首页正文/FAQ 展示并内链出去，但不进本页 keywords，避免与深度页互抢。
 *
 * 「多少钱」整句保留：用户常把品牌词和价格词捆在一起搜；档位细则主场仍在 /pricing。
 */
export const homeTags: string[] = [
  'claude 无限卡',
  'claude 无限额度',
  'claude api 无限',
  'claude无限续杯',
  'claude 无限续杯',
  'claude code 国内',
  'claude api 中转',
  'claude api key',
  'claude 无限卡 多少钱',
  'claude 无限卡怎么用',
]

/** 套餐定价：购买意图主场（模型×产品复合词只挂这里） */
export const pricingTags: string[] = [
  'claude 无限卡价格',
  'claude 无限卡 多少钱',
  'claude 无限卡 月卡',
  'opus 无限卡',
  'opus无限卡',
  'claude opus 无限卡',
  'opus 5.5 无限卡',
  'fable 无限卡',
  'fable无限卡',
  'claude fable 无限卡',
  'fable 5.2 无限卡',
  'fable 5.1 无限卡',
  'sonnet 无限卡',
  'claude 不按 token 计费',
  'claude 无限卡 价格',
  'claude 无限卡 购买',
  'claude 无限卡 周卡',
]

/** 模型广场：型号与 model ID（购买仍指定价） */
export const modelsTags: string[] = [
  'claude opus 5.5',
  'claude fable 5.2',
  'claude fable 5.1',
  'claude sonnet 5.5',
  'opus 模型 id',
  'fable 模型 id',
  'claude-opus-5-5',
  'claude-fable-5-2',
  'claude-fable-5-1',
  'claude 无限卡 模型',
  'claude 模型列表',
  'claude 5.2',
]
