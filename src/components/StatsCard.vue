<template>
  <n-card
    class="stats-card"
    :class="{ clickable }"
    @click="handleClick"
  >
    <div class="stats-content">
      <div
        class="stats-value"
        :style="{ color: valueColor }"
      >
        {{ value }}
        <span
          v-if="unit"
          class="stats-unit"
        >{{ unit }}</span>
      </div>
      <div class="stats-label">
        {{ label }}
      </div>
      <div
        v-if="trend"
        class="stats-trend"
        :class="trendClass"
      >
        <n-icon>
          <trending-up-outline v-if="trend === 'up'" />
          <trending-down-outline v-else-if="trend === 'down'" />
        </n-icon>
        <span>{{ trendValue }}</span>
      </div>
    </div>
  </n-card>
</template>

<script setup lang="ts">
import { NCard, NIcon } from 'naive-ui'
import { TrendingUpOutline, TrendingDownOutline } from '@vicons/ionicons5'
import { computed } from 'vue'

const props = defineProps<{
  label: string
  value: string | number
  unit?: string
  trend?: 'up' | 'down' | 'neutral'
  trendValue?: string
  valueColor?: string
  clickable?: boolean
}>()

const emit = defineEmits<{
  click: []
}>()

const trendClass = computed(() => {
  if (props.trend === 'up') return 'trend-up'
  if (props.trend === 'down') return 'trend-down'
  return 'trend-neutral'
})

function handleClick() {
  if (props.clickable) {
    emit('click')
  }
}
</script>

<style scoped>
.stats-card {
  cursor: default;
}

.stats-card.clickable {
  cursor: pointer;
  transition: all 0.3s ease;
}

.stats-card.clickable:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stats-content {
  text-align: center;
}

.stats-value {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
}

.stats-unit {
  font-size: 14px;
  font-weight: 400;
  margin-left: 4px;
}

.stats-label {
  font-size: 13px;
  color: #666;
  margin-top: 4px;
}

.stats-trend {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  margin-top: 8px;
  font-size: 12px;
}

.trend-up {
  color: #52c41a;
}

.trend-down {
  color: #ff4d4f;
}

.trend-neutral {
  color: #999;
}
</style>
