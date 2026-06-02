import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { NursingStaff } from '@/types'
import * as staffService from '@/services/nursingStaff'

export const useNursingStaffStore = defineStore('nursingStaff', () => {
  const staffList = ref<NursingStaff[]>([])
  const loading = ref(false)
  const currentStaff = ref<NursingStaff | null>(null)

  const availableStaff = computed(() =>
    staffList.value.filter(s => s.status === 'available')
  )

  const onDutyStaff = computed(() =>
    staffList.value.filter(s => s.status === 'on_duty')
  )

  const highRiskStaff = computed(() =>
    staffList.value.filter(s => s.riskLevel === 'high' || s.riskLevel === 'critical')
  )

  const overtimeStaff = computed(() =>
    staffList.value.filter(s => s.overtimeHours > 20)
  )

  const consecutiveNightShiftStaff = computed(() =>
    staffList.value.filter(s => s.consecutiveNightShifts >= 3)
  )

  async function fetchAll() {
    loading.value = true
    try {
      staffList.value = await staffService.getAllNursingStaff()
    } finally {
      loading.value = false
    }
  }

  async function fetchById(id: string) {
    loading.value = true
    try {
      const result = await staffService.getNursingStaffById(id)
      currentStaff.value = result || null
    } finally {
      loading.value = false
    }
  }

  async function create(data: Omit<NursingStaff, 'id' | 'createdAt' | 'updatedAt'>) {
    const staff = await staffService.createNursingStaff(data)
    staffList.value.push(staff)
    return staff
  }

  async function update(id: string, data: Partial<NursingStaff>) {
    const updated = await staffService.updateNursingStaff(id, data)
    if (updated) {
      const index = staffList.value.findIndex(s => s.id === id)
      if (index !== -1) {
        staffList.value[index] = updated
      }
    }
    return updated
  }

  async function remove(id: string) {
    await staffService.deleteNursingStaff(id)
    staffList.value = staffList.value.filter(s => s.id !== id)
  }

  async function batchUpdate(updates: Array<{ id: string; data: Partial<NursingStaff> }>) {
    await staffService.batchUpdateNursingStaff(updates)
    await fetchAll()
  }

  return {
    staffList,
    loading,
    currentStaff,
    availableStaff,
    onDutyStaff,
    highRiskStaff,
    overtimeStaff,
    consecutiveNightShiftStaff,
    fetchAll,
    fetchById,
    create,
    update,
    remove,
    batchUpdate
  }
})
