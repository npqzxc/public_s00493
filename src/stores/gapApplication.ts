import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GapApplication } from '@/types'
import * as gapService from '@/services/gapApplication'

export const useGapApplicationStore = defineStore('gapApplication', () => {
  const applications = ref<GapApplication[]>([])
  const loading = ref(false)
  const currentApplication = ref<GapApplication | null>(null)

  const pendingApplications = computed(() =>
    applications.value.filter(g => g.status === 'pending_review')
  )

  const approvedApplications = computed(() =>
    applications.value.filter(g => g.status === 'closed')
  )

  const abnormalApplications = computed(() =>
    applications.value.filter(g => g.status === 'abnormal')
  )

  async function fetchAll() {
    loading.value = true
    try {
      applications.value = await gapService.getAllGapApplications()
    } finally {
      loading.value = false
    }
  }

  async function fetchById(id: string) {
    loading.value = true
    try {
      const result = await gapService.getGapApplicationById(id)
      currentApplication.value = result || null
    } finally {
      loading.value = false
    }
  }

  async function create(data: Omit<GapApplication, 'id' | 'createdAt' | 'updatedAt'>) {
    const application = await gapService.createGapApplication(data)
    applications.value.push(application)
    return application
  }

  async function update(id: string, data: Partial<GapApplication>) {
    const updated = await gapService.updateGapApplication(id, data)
    if (updated) {
      const index = applications.value.findIndex(g => g.id === id)
      if (index !== -1) {
        applications.value[index] = updated
      }
    }
    return updated
  }

  async function remove(id: string) {
    await gapService.deleteGapApplication(id)
    applications.value = applications.value.filter(g => g.id !== id)
  }

  async function approve(id: string, approvedBy: string) {
    const updated = await gapService.approveGapApplication(id, approvedBy)
    if (updated) {
      const index = applications.value.findIndex(g => g.id === id)
      if (index !== -1) {
        applications.value[index] = updated
      }
    }
    return updated
  }

  async function batchUpdate(updates: Array<{ id: string; data: Partial<GapApplication> }>) {
    await gapService.batchUpdateGapApplications(updates)
    await fetchAll()
  }

  return {
    applications,
    loading,
    currentApplication,
    pendingApplications,
    approvedApplications,
    abnormalApplications,
    fetchAll,
    fetchById,
    create,
    update,
    remove,
    approve,
    batchUpdate
  }
})
