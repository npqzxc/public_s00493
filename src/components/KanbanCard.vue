<template>
  <n-card
    :class="['kanban-card', `status-${status}`, `risk-${riskLevel}`]"
    hoverable
    @click="$emit('click')"
  >
    <template #header>
      <div class="card-header">
        <span class="card-title">{{ title }}</span>
        <n-tag
          :type="getStatusTagType(status)"
          size="small"
        >
          {{ getStatusLabel(status) }}
        </n-tag>
      </div>
    </template>
    
    <div class="card-content">
      <slot />
    </div>
    
    <template
      v-if="showFooter"
      #footer
    >
      <div class="card-footer">
        <slot name="footer" />
      </div>
    </template>
  </n-card>
</template>

<script setup lang="ts">
import { NCard, NTag } from 'naive-ui'
import { getStatusLabel } from '@/utils'

defineProps<{
  title: string
  status: string
  riskLevel?: string
  showFooter?: boolean
}>()

defineEmits<{
  click: []
}>()

function getStatusTagType(status: string): 'default' | 'success' | 'warning' | 'error' | 'info' {
  const typeMap: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
    normal: 'success',
    abnormal: 'warning',
    timeout: 'error',
    closed: 'default',
    pending_review: 'info'
  }
  return typeMap[status] || 'default'
}
</script>

<style scoped>
.kanban-card {
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border-left: 4px solid #e0e0e0;
}

.kanban-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.kanban-card.status-normal {
  border-left-color: #52c41a;
}

.kanban-card.status-abnormal {
  border-left-color: #faad14;
}

.kanban-card.status-timeout {
  border-left-color: #ff7875;
}

.kanban-card.status-closed {
  border-left-color: #d9d9d9;
}

.kanban-card.status-pending_review {
  border-left-color: #1890ff;
}

.kanban-card.risk-low {
  background: #f6ffed;
}

.kanban-card.risk-medium {
  background: #fffbe6;
}

.kanban-card.risk-high {
  background: #fff1f0;
}

.kanban-card.risk-critical {
  background: #fff0f0;
  border: 1px solid #ff4d4f;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-weight: 600;
  font-size: 14px;
}

.card-content {
  font-size: 13px;
  color: #666;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #999;
}
</style>
