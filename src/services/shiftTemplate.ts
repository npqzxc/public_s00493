import type { ShiftTemplate } from '@/types'
import { getDB } from './database'
import { generateId, formatDate } from '@/utils'

export async function getAllShiftTemplates(): Promise<ShiftTemplate[]> {
  const db = await getDB()
  return db.getAll('shiftTemplates')
}

export async function getShiftTemplateById(id: string): Promise<ShiftTemplate | undefined> {
  const db = await getDB()
  return db.get('shiftTemplates', id)
}

export async function createShiftTemplate(data: Omit<ShiftTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<ShiftTemplate> {
  const db = await getDB()
  const now = formatDate(new Date())
  const template: ShiftTemplate = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now
  }
  await db.add('shiftTemplates', template)
  return template
}

export async function updateShiftTemplate(id: string, data: Partial<ShiftTemplate>): Promise<ShiftTemplate | undefined> {
  const db = await getDB()
  const existing = await db.get('shiftTemplates', id)
  if (!existing) return undefined

  const updated: ShiftTemplate = {
    ...existing,
    ...data,
    id,
    updatedAt: formatDate(new Date())
  }
  await db.put('shiftTemplates', updated)
  return updated
}

export async function deleteShiftTemplate(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('shiftTemplates', id)
}

export async function getShiftTemplatesByStatus(status: string): Promise<ShiftTemplate[]> {
  const db = await getDB()
  return db.getAllFromIndex('shiftTemplates', 'by-status', status)
}

export async function getShiftTemplatesByType(shiftType: string): Promise<ShiftTemplate[]> {
  const db = await getDB()
  return db.getAllFromIndex('shiftTemplates', 'by-type', shiftType)
}

export async function batchUpdateShiftTemplates(updates: Array<{ id: string; data: Partial<ShiftTemplate> }>): Promise<void> {
  const db = await getDB()
  const tx = db.transaction('shiftTemplates', 'readwrite')
  
  await Promise.all([
    ...updates.map(async ({ id, data }) => {
      const existing = await tx.store.get(id)
      if (existing) {
        const updated: ShiftTemplate = {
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
