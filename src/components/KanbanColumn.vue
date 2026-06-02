<template>
  <div class="kanban-column">
    <div class="column-header">
      <div class="header-left">
        <span class="column-title">{{ title }}</span>
        <n-badge
          :value="count"
          :max="99"
          type="info"
        />
      </div>
      <n-button
        text
        @click="$emit('add')"
      >
        <template #icon>
          <n-icon><add-outline /></n-icon>
        </template>
      </n-button>
    </div>
    
    <div class="column-content">
      <n-scrollbar style="max-height: calc(100vh - 280px)">
        <div class="card-list">
          <slot />
        </div>
      </n-scrollbar>
    </div>
  </div>
</template>

<script setup lang="ts">
import { NBadge, NButton, NIcon, NScrollbar } from 'naive-ui'
import { AddOutline } from '@vicons/ionicons5'

defineProps<{
  title: string
  count: number
}>()

defineEmits<{
  add: []
}>()
</script>

<style scoped>
.kanban-column {
  background: #f5f7fa;
  border-radius: 8px;
  padding: 12px;
  min-width: 320px;
  max-width: 360px;
  flex-shrink: 0;
}

.column-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e8e8e8;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.column-title {
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.column-content {
  min-height: 200px;
}

.card-list {
  padding-right: 4px;
}
</style>
