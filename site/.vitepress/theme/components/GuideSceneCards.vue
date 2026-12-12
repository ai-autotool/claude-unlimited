<script setup lang="ts">
/**
 * 教程场景卡网格：首页「Claude 无限卡怎么接入」与 /guide 索引共用（对标 PlanGrid）。
 * 数据只派生 guideSceneCards()，步骤正文主场仍在各 /guide/<scene>。
 */
import { computed } from 'vue'
import { guideSceneCards } from '../../../config/guide'

const cards = computed(() => guideSceneCards())
</script>

<template>
  <div class="cu-guide-scene-cards">
    <a
      v-for="c in cards"
      :key="c.id"
      class="cu-guide-scene-card"
      :class="{ 'cu-guide-scene-card--wide': c.wide }"
      :href="c.url"
    >
      <h3>{{ c.title }}</h3>
      <p>{{ c.desc }}</p>
      <small class="cu-guide-scene-card__meta">{{ c.meta }}</small>
    </a>
  </div>
</template>
