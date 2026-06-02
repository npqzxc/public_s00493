import type { BedsideTask } from '@/types'
import { getDB } from './database'
import { generateId, formatDate } from '@/utils'

export async function getAllBedsideTasks(): Promise<BedsideTask[]> {
  const db = await getDB()
  return db.getAll('bedsideTasks')
}

export async function getBedsideTaskById(id: string): Promise<BedsideTask | undefined> {
  const db = await getDB()
  return db.get('bedsideTasks', id)
}

export async function createBedsideTask(data: Omit<BedsideTask, 'id' | 'createdAt' | 'updatedAt'>): Promise<BedsideTask> {
  const db = await getDB()
  const now = formatDate(new Date())
  const task: BedsideTask = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now
  }
  await db.add('bedsideTasks', task)
  return task
}

export async function updateBedsideTask(id: string, data: Partial<BedsideTask>): Promise<BedsideTask | undefined> {
  const db = await getDB()
  const existing = await db.get('bedsideTasks', id)
  if (!existing) return undefined

  const updated: BedsideTask = {
    ...existing,
    ...data,
    id,
    updatedAt: formatDate(new Date())
  }
  await db.put('bedsideTasks', updated)
  return updated
}

export async function deleteBedsideTask(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('bedsideTasks', id)
}

export async function getBedsideTasksByStatus(status: string): Promise<BedsideTask[]> {
  const db = await getDB()
  return db.getAllFromIndex('bedsideTasks', 'by-status', status)
}

export async function getBedsideTasksByBed(bedNumber: string): Promise<BedsideTask[]> {
  const db = await getDB()
  return db.getAllFromIndex('bedsideTasks', 'by-bed', bedNumber)
}

export async function batchUpdateBedsideTasks(updates: Array<{ id: string; data: Partial<BedsideTask> }>): Promise<void> {
  const db = await getDB()
  const tx = db.transaction('bedsideTasks', 'readwrite')
  
  await Promise.all([
    ...updates.map(async ({ id, data }) => {
      const existing = await tx.store.get(id)
      if (existing) {
        const updated: BedsideTask = {
          ...existing,
          ...data,
          updatedAt: formatDate(new Date())
        }
        await tx.store.put(updated)
      }
    }),
    tx.done
  ])
}

export async function completeBedsideTask(id: string): Promise<BedsideTask | undefined> {
  return updateBedsideTask(id, {
    status: 'closed',
    completedAt: formatDate(new Date())
  })
}
