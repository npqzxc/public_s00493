import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { HandoverItem } from '@/types'
import * as handoverService from '@/services/handoverItem'

export const useHandoverStore = defineStore('handover', () => {
  const handoverItems = ref<HandoverItem[]>([])
  const loading = ref(false)
  const currentItem = ref<HandoverItem | null>(null)

  const pendingItems = computed(() =>
    handoverItems.value.filter(h => h.status !== 'closed')
  )

  const completedItems = computed(() =>
    handoverItems.value.filter(h => h.status === 'closed')
  )

  const highRiskItems = computed(() =>
    handoverItems.value.filter(h => h.riskLevel === 'high' || h.riskLevel === 'critical')
  )

  const timeoutItems = computed(() =>
    handoverItems.value.filter(h => h.status === 'timeout')
  )

  const pendingReviewItems = computed(() =>
    handoverItems.value.filter(h => h.status === 'pending_review')
  )

  async function fetchAll() {
    loading.value = true
    try {
      handoverItems.value = await handoverService.getAllHandoverItems()
    } finally {
      loading.value = false
    }
  }

  async function fetchById(id: string) {
    loading.value = true
    try {
      const result = await handoverService.getHandoverItemById(id)
      currentItem.value = result || null
    } finally {
      loading.value = false
    }
  }

  async function create(data: Omit<HandoverItem, 'id' | 'createdAt' | 'updatedAt'>) {
    const item = await handoverService.createHandoverItem(data)
    handoverItems.value.push(item)
    return item
  }

  async function update(id: string, data: Partial<HandoverItem>) {
    const updated = await handoverService.updateHandoverItem(id, data)
    if (updated) {
      const index = handoverItems.value.findIndex(h => h.id === id)
      if (index !== -1) {
        handoverItems.value[index] = updated
      }
    }
    return updated
  }

  async function remove(id: string) {
    await handoverService.deleteHandoverItem(id)
    handoverItems.value = handoverItems.value.filter(h => h.id !== id)
  }

  async function complete(id: string) {
    const updated = await handoverService.completeHandoverItem(id)
    if (updated) {
      const index = handoverItems.value.findIndex(h => h.id === id)
      if (index !== -1) {
        handoverItems.value[index] = updated
      }
    }
    return updated
  }

  async function batchUpdate(updates: Array<{ id: string; data: Partial<HandoverItem> }>) {
    await handoverService.batchUpdateHandoverItems(updates)
    await fetchAll()
  }

  return {
    handoverItems,
    loading,
    currentItem,
    pendingItems,
    completedItems,
    highRiskItems,
    timeoutItems,
    pendingReviewItems,
    fetchAll,
    fetchById,
    create,
    update,
    remove,
    complete,
    batchUpdate
  }
})
