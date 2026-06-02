import type { HandoverItem } from '@/types'
import { getDB } from './database'
import { generateId, formatDate } from '@/utils'

export async function getAllHandoverItems(): Promise<HandoverItem[]> {
  const db = await getDB()
  return db.getAll('handoverItems')
}

export async function getHandoverItemById(id: string): Promise<HandoverItem | undefined> {
  const db = await getDB()
  return db.get('handoverItems', id)
}

export async function createHandoverItem(data: Omit<HandoverItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<HandoverItem> {
  const db = await getDB()
  const now = formatDate(new Date())
  const item: HandoverItem = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now
  }
  await db.add('handoverItems', item)
  return item
}

export async function updateHandoverItem(id: string, data: Partial<HandoverItem>): Promise<HandoverItem | undefined> {
  const db = await getDB()
  const existing = await db.get('handoverItems', id)
  if (!existing) return undefined

  const updated: HandoverItem = {
    ...existing,
    ...data,
    id,
    updatedAt: formatDate(new Date())
  }
  await db.put('handoverItems', updated)
  return updated
}

export async function deleteHandoverItem(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('handoverItems', id)
}

export async function getHandoverItemsByStatus(status: string): Promise<HandoverItem[]> {
  const db = await getDB()
  return db.getAllFromIndex('handoverItems', 'by-status', status)
}

export async function getHandoverItemsByShift(shiftId: string): Promise<HandoverItem[]> {
  const db = await getDB()
  return db.getAllFromIndex('handoverItems', 'by-shift', shiftId)
}

export async function batchUpdateHandoverItems(updates: Array<{ id: string; data: Partial<HandoverItem> }>): Promise<void> {
  const db = await getDB()
  const tx = db.transaction('handoverItems', 'readwrite')
  
  await Promise.all([
    ...updates.map(async ({ id, data }) => {
      const existing = await tx.store.get(id)
      if (existing) {
        const updated: HandoverItem = {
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

export async function completeHandoverItem(id: string): Promise<HandoverItem | undefined> {
  return updateHandoverItem(id, {
    status: 'closed',
    completedAt: formatDate(new Date())
  })
}
