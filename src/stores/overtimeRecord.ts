import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { OvertimeRecord } from '@/types'
import * as overtimeService from '@/services/overtimeRecord'

export const useOvertimeRecordStore = defineStore('overtimeRecord', () => {
  const records = ref<OvertimeRecord[]>([])
  const loading = ref(false)
  const currentRecord = ref<OvertimeRecord | null>(null)

  const pendingRecords = computed(() =>
    records.value.filter(r => r.status === 'pending_review')
  )

  const approvedRecords = computed(() =>
    records.value.filter(r => r.status === 'closed')
  )

  const highRiskRecords = computed(() =>
    records.value.filter(r => r.riskLevel === 'high' || r.riskLevel === 'critical')
  )

  const abnormalRecords = computed(() =>
    records.value.filter(r => r.status === 'abnormal')
  )

  async function fetchAll() {
    loading.value = true
    try {
      records.value = await overtimeService.getAllOvertimeRecords()
    } finally {
      loading.value = false
    }
  }

  async function fetchById(id: string) {
    loading.value = true
    try {
      const result = await overtimeService.getOvertimeRecordById(id)
      currentRecord.value = result || null
    } finally {
      loading.value = false
    }
  }

  async function create(data: Omit<OvertimeRecord, 'id' | 'createdAt' | 'updatedAt'>) {
    const record = await overtimeService.createOvertimeRecord(data)
    records.value.push(record)
    return record
  }

  async function update(id: string, data: Partial<OvertimeRecord>) {
    const updated = await overtimeService.updateOvertimeRecord(id, data)
    if (updated) {
      const index = records.value.findIndex(r => r.id === id)
      if (index !== -1) {
        records.value[index] = updated
      }
    }
    return updated
  }

  async function remove(id: string) {
    await overtimeService.deleteOvertimeRecord(id)
    records.value = records.value.filter(r => r.id !== id)
  }

  async function approve(id: string, approvedBy: string) {
    const updated = await overtimeService.approveOvertimeRecord(id, approvedBy)
    if (updated) {
      const index = records.value.findIndex(r => r.id === id)
      if (index !== -1) {
        records.value[index] = updated
      }
    }
    return updated
  }

  async function batchUpdate(updates: Array<{ id: string; data: Partial<OvertimeRecord> }>) {
    await overtimeService.batchUpdateOvertimeRecords(updates)
    await fetchAll()
  }

  return {
    records,
    loading,
    currentRecord,
    pendingRecords,
    approvedRecords,
    highRiskRecords,
    abnormalRecords,
    fetchAll,
    fetchById,
    create,
    update,
    remove,
    approve,
    batchUpdate
  }
})
