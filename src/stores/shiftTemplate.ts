import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ShiftTemplate } from '@/types'
import * as shiftService from '@/services/shiftTemplate'

export const useShiftTemplateStore = defineStore('shiftTemplate', () => {
  const shiftTemplates = ref<ShiftTemplate[]>([])
  const loading = ref(false)
  const currentShift = ref<ShiftTemplate | null>(null)

  const gapShifts = computed(() => 
    shiftTemplates.value.filter(s => s.currentStaffCount < s.requiredStaffCount)
  )

  const keyPositionShifts = computed(() =>
    shiftTemplates.value.filter(s => s.keyPosition)
  )

  const normalShifts = computed(() =>
    shiftTemplates.value.filter(s => s.status === 'normal')
  )

  const abnormalShifts = computed(() =>
    shiftTemplates.value.filter(s => s.status === 'abnormal' || s.status === 'timeout')
  )

  const pendingReviewShifts = computed(() =>
    shiftTemplates.value.filter(s => s.status === 'pending_review')
  )

  async function fetchAll() {
    loading.value = true
    try {
      shiftTemplates.value = await shiftService.getAllShiftTemplates()
    } finally {
      loading.value = false
    }
  }

  async function fetchById(id: string) {
    loading.value = true
    try {
      const result = await shiftService.getShiftTemplateById(id)
      currentShift.value = result || null
    } finally {
      loading.value = false
    }
  }

  async function create(data: Omit<ShiftTemplate, 'id' | 'createdAt' | 'updatedAt'>) {
    const template = await shiftService.createShiftTemplate(data)
    shiftTemplates.value.push(template)
    return template
  }

  async function update(id: string, data: Partial<ShiftTemplate>) {
    const updated = await shiftService.updateShiftTemplate(id, data)
    if (updated) {
      const index = shiftTemplates.value.findIndex(s => s.id === id)
      if (index !== -1) {
        shiftTemplates.value[index] = updated
      }
    }
    return updated
  }

  async function remove(id: string) {
    await shiftService.deleteShiftTemplate(id)
    shiftTemplates.value = shiftTemplates.value.filter(s => s.id !== id)
  }

  async function batchUpdate(updates: Array<{ id: string; data: Partial<ShiftTemplate> }>) {
    await shiftService.batchUpdateShiftTemplates(updates)
    await fetchAll()
  }

  return {
    shiftTemplates,
    loading,
    currentShift,
    gapShifts,
    keyPositionShifts,
    normalShifts,
    abnormalShifts,
    pendingReviewShifts,
    fetchAll,
    fetchById,
    create,
    update,
    remove,
    batchUpdate
  }
})
