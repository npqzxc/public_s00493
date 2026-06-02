import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { RiskAlert } from '@/types'
import * as alertService from '@/services/riskAlert'

export const useRiskAlertStore = defineStore('riskAlert', () => {
  const alerts = ref<RiskAlert[]>([])
  const loading = ref(false)
  const currentAlert = ref<RiskAlert | null>(null)

  const activeAlerts = computed(() =>
    alerts.value.filter(a => a.status === 'active')
  )

  const acknowledgedAlerts = computed(() =>
    alerts.value.filter(a => a.status === 'acknowledged')
  )

  const resolvedAlerts = computed(() =>
    alerts.value.filter(a => a.status === 'resolved' || a.status === 'closed')
  )

  const criticalAlerts = computed(() =>
    alerts.value.filter(a => a.riskLevel === 'critical' && a.status === 'active')
  )

  const highAlerts = computed(() =>
    alerts.value.filter(a => a.riskLevel === 'high' && a.status === 'active')
  )

  async function fetchAll() {
    loading.value = true
    try {
      alerts.value = await alertService.getAllRiskAlerts()
    } finally {
      loading.value = false
    }
  }

  async function fetchById(id: string) {
    loading.value = true
    try {
      const result = await alertService.getRiskAlertById(id)
      currentAlert.value = result || null
    } finally {
      loading.value = false
    }
  }

  async function create(data: Omit<RiskAlert, 'id' | 'createdAt' | 'updatedAt'>) {
    const alert = await alertService.createRiskAlert(data)
    alerts.value.push(alert)
    return alert
  }

  async function update(id: string, data: Partial<RiskAlert>) {
    const updated = await alertService.updateRiskAlert(id, data)
    if (updated) {
      const index = alerts.value.findIndex(a => a.id === id)
      if (index !== -1) {
        alerts.value[index] = updated
      }
    }
    return updated
  }

  async function remove(id: string) {
    await alertService.deleteRiskAlert(id)
    alerts.value = alerts.value.filter(a => a.id !== id)
  }

  async function acknowledge(id: string) {
    const updated = await alertService.acknowledgeRiskAlert(id)
    if (updated) {
      const index = alerts.value.findIndex(a => a.id === id)
      if (index !== -1) {
        alerts.value[index] = updated
      }
    }
    return updated
  }

  async function resolve(id: string, resolvedBy: string) {
    const updated = await alertService.resolveRiskAlert(id, resolvedBy)
    if (updated) {
      const index = alerts.value.findIndex(a => a.id === id)
      if (index !== -1) {
        alerts.value[index] = updated
      }
    }
    return updated
  }

  async function batchUpdate(updates: Array<{ id: string; data: Partial<RiskAlert> }>) {
    await alertService.batchUpdateRiskAlerts(updates)
    await fetchAll()
  }

  return {
    alerts,
    loading,
    currentAlert,
    activeAlerts,
    acknowledgedAlerts,
    resolvedAlerts,
    criticalAlerts,
    highAlerts,
    fetchAll,
    fetchById,
    create,
    update,
    remove,
    acknowledge,
    resolve,
    batchUpdate
  }
})
