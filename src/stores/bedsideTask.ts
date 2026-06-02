import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { BedsideTask } from '@/types'
import * as taskService from '@/services/bedsideTask'

export const useBedsideTaskStore = defineStore('bedsideTask', () => {
  const tasks = ref<BedsideTask[]>([])
  const loading = ref(false)
  const currentTask = ref<BedsideTask | null>(null)

  const pendingTasks = computed(() =>
    tasks.value.filter(t => t.status !== 'closed')
  )

  const completedTasks = computed(() =>
    tasks.value.filter(t => t.status === 'closed')
  )

  const abnormalTasks = computed(() =>
    tasks.value.filter(t => t.status === 'abnormal' || t.status === 'timeout')
  )

  const pendingReviewTasks = computed(() =>
    tasks.value.filter(t => t.status === 'pending_review')
  )

  async function fetchAll() {
    loading.value = true
    try {
      tasks.value = await taskService.getAllBedsideTasks()
    } finally {
      loading.value = false
    }
  }

  async function fetchById(id: string) {
    loading.value = true
    try {
      const result = await taskService.getBedsideTaskById(id)
      currentTask.value = result || null
    } finally {
      loading.value = false
    }
  }

  async function create(data: Omit<BedsideTask, 'id' | 'createdAt' | 'updatedAt'>) {
    const task = await taskService.createBedsideTask(data)
    tasks.value.push(task)
    return task
  }

  async function update(id: string, data: Partial<BedsideTask>) {
    const updated = await taskService.updateBedsideTask(id, data)
    if (updated) {
      const index = tasks.value.findIndex(t => t.id === id)
      if (index !== -1) {
        tasks.value[index] = updated
      }
    }
    return updated
  }

  async function remove(id: string) {
    await taskService.deleteBedsideTask(id)
    tasks.value = tasks.value.filter(t => t.id !== id)
  }

  async function complete(id: string) {
    const updated = await taskService.completeBedsideTask(id)
    if (updated) {
      const index = tasks.value.findIndex(t => t.id === id)
      if (index !== -1) {
        tasks.value[index] = updated
      }
    }
    return updated
  }

  async function batchUpdate(updates: Array<{ id: string; data: Partial<BedsideTask> }>) {
    await taskService.batchUpdateBedsideTasks(updates)
    await fetchAll()
  }

  return {
    tasks,
    loading,
    currentTask,
    pendingTasks,
    completedTasks,
    abnormalTasks,
    pendingReviewTasks,
    fetchAll,
    fetchById,
    create,
    update,
    remove,
    complete,
    batchUpdate
  }
})
