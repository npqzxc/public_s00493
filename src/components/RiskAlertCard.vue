<template>
  <n-card
    class="risk-alert-card"
    :class="`risk-${alert.riskLevel}`"
  >
    <div class="alert-header">
      <n-tag
        :type="getRiskTagType(alert.riskLevel)"
        size="small"
      >
        {{ getRiskLabel(alert.riskLevel) }}
      </n-tag>
      <span class="alert-type">{{ getAlertTypeLabel(alert.alertType) }}</span>
    </div>
    
    <div class="alert-title">
      {{ alert.name }}
    </div>
    <div class="alert-description">
      {{ alert.description }}
    </div>
    
    <div class="alert-footer">
      <span class="alert-time">{{ formatTime(alert.triggeredAt) }}</span>
      <n-space>
        <n-button 
          v-if="alert.status === 'active'" 
          size="small" 
          @click="$emit('acknowledge', alert.id)"
        >
          确认
        </n-button>
        <n-button 
          v-if="alert.status === 'active' || alert.status === 'acknowledged'" 
          size="small" 
          type="primary"
          @click="$emit('resolve', alert.id)"
        >
          解决
        </n-button>
      </n-space>
    </div>
  </n-card>
</template>

<script setup lang="ts">
import { NCard, NTag, NButton, NSpace } from 'naive-ui'
import type { RiskAlert } from '@/types'
import { formatDisplayDate } from '@/utils'

defineProps<{
  alert: RiskAlert
}>()

defineEmits<{
  acknowledge: [id: string]
  resolve: [id: string]
}>()

function getRiskTagType(level: string): 'default' | 'success' | 'warning' | 'error' | 'info' {
  const typeMap: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
    low: 'success',
    medium: 'warning',
    high: 'error',
    critical: 'error'
  }
  return typeMap[level] || 'default'
}

function getRiskLabel(level: string): string {
  const labels: Record<string, string> = {
    low: '低风险',
    medium: '中风险',
    high: '高风险',
    critical: '严重'
  }
  return labels[level] || level
}

function getAlertTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    staff_shortage: '人员缺口',
    consecutive_night: '连续夜班',
    handover_overdue: '交接超时',
    overtime_overload: '加班过载',
    task_timeout: '任务超时'
  }
  return labels[type] || type
}

function formatTime(date: string): string {
  return formatDisplayDate(date)
}
</script>

<style scoped>
.risk-alert-card {
  margin-bottom: 12px;
  border-left: 4px solid #e0e0e0;
}

.risk-alert-card.risk-low {
  border-left-color: #52c41a;
}

.risk-alert-card.risk-medium {
  border-left-color: #faad14;
}

.risk-alert-card.risk-high {
  border-left-color: #ff7875;
}

.risk-alert-card.risk-critical {
  border-left-color: #ff4d4f;
  background: #fff1f0;
}

.alert-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.alert-type {
  font-size: 12px;
  color: #999;
}

.alert-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
}

.alert-description {
  font-size: 13px;
  color: #666;
  margin-bottom: 12px;
}

.alert-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.alert-time {
  font-size: 12px;
  color: #999;
}
</style>
