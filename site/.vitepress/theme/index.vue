<script setup lang="ts">
/**
 * 首页（落地页）：首屏讲清价值 → 档位价 → 买前 FAQ → 买后怎么用（路径卡 + 开通 FAQ）。
 * 正文不搬家：PlanGrid / GuideSceneCards / FaqList 复用定价、教程与 FAQ 数据源
 * （路径卡与 /guide 同组件同样式，对标定价页 PlanGrid）。
 * 买后版式对标套餐区：h2「Claude 无限卡怎么接入」+ 导语 + GuideSceneCards，
 * 再同级 h2「买之后经常问」+ FaqList（默认全收起）。
 * 步骤正文主场在 /guide。小节顺序与 components/sections.ts 的 SECTION_NAV.index 一一对应。
 */
import PageShell from './components/PageShell.vue'
import JsonLd from './components/JsonLd.vue'
import HomeHero from './components/HomeHero.vue'
import PlanGrid from './components/PlanGrid.vue'
import FaqList from './components/FaqList.vue'
import GuideSceneCards from './components/GuideSceneCards.vue'
import CtaBand from './components/CtaBand.vue'
import {
  featuredFaqItems,
  afterBuyFaqItems,
  jsonLdHome,
} from './pages/data'
</script>

<template>
  <JsonLd id="cu-jsonld-home" :json="jsonLdHome" />

  <PageShell slug="index">
    <HomeHero />

    <h2 id="plans">套餐与价格</h2>
    <p>
      有效期内不限次数调用 Fable 5.2 与 Opus 5.5，不按 token 计费；差别主要在时长与同时可开几个会话窗口。
      边界与退款细则见<a href="/pricing">套餐定价</a>。
    </p>
    <PlanGrid group-id="unlimited" :show-group-head="false" />

    <h2 id="faq">买之前先确认</h2>
    <p>
      下单前最常问的几条；完整分类与更多细节见<a href="/faq">常见问题</a>。
    </p>
    <FaqList :items="featuredFaqItems" />

    <!-- 版式对标「套餐与价格」：居中 h2 + 导语 + 共享组件（GuideSceneCards = /guide 同款，对标 PlanGrid） -->
    <h2 id="howto">Claude 无限卡怎么接入</h2>
    <p>
      买完先到 rsxermu666.cn 提 API Key，再按客户端选一条路接入。下面路径卡与<a href="/guide">使用教程</a>索引相同，逐步截图在各场景页。
    </p>
    <div id="howto-clients">
      <GuideSceneCards />
    </div>

    <h2 id="howto-faq">买之后经常问</h2>
    <p>
      买完后最常问的几条；完整开通分类与更多细节见<a href="/faq#cat-setup">常见问题</a>。
    </p>
    <FaqList :items="afterBuyFaqItems" />

    <CtaBand />

  </PageShell>
</template>
