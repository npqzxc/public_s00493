import type { GapApplication } from '@/types'
import { getDB } from './database'
import { generateId, formatDate } from '@/utils'

export async function getAllGapApplications(): Promise<GapApplication[]> {
  const db = await getDB()
  return db.getAll('gapApplications')
}

export async function getGapApplicationById(id: string): Promise<GapApplication | undefined> {
  const db = await getDB()
  return db.get('gapApplications', id)
}

export async function createGapApplication(data: Omit<GapApplication, 'id' | 'createdAt' | 'updatedAt'>): Promise<GapApplication> {
  const db = await getDB()
  const now = formatDate(new Date())
  const application: GapApplication = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now
  }
  await db.add('gapApplications', application)
  return application
}

export async function updateGapApplication(id: string, data: Partial<GapApplication>): Promise<GapApplication | undefined> {
  const db = await getDB()
  const existing = await db.get('gapApplications', id)
  if (!existing) return undefined

  const updated: GapApplication = {
    ...existing,
    ...data,
    id,
    updatedAt: formatDate(new Date())
  }
  await db.put('gapApplications', updated)
  return updated
}

export async function deleteGapApplication(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('gapApplications', id)
}

export async function getGapApplicationsByStatus(status: string): Promise<GapApplication[]> {
  const db = await getDB()
  return db.getAllFromIndex('gapApplications', 'by-status', status)
}

export async function getGapApplicationsByShift(shiftTemplateId: string): Promise<GapApplication[]> {
  const db = await getDB()
  return db.getAllFromIndex('gapApplications', 'by-shift', shiftTemplateId)
}

export async function batchUpdateGapApplications(updates: Array<{ id: string; data: Partial<GapApplication> }>): Promise<void> {
  const db = await getDB()
  const tx = db.transaction('gapApplications', 'readwrite')
  
  await Promise.all([
    ...updates.map(async ({ id, data }) => {
      const existing = await tx.store.get(id)
      if (existing) {
        const updated: GapApplication = {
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

export async function approveGapApplication(id: string, approvedBy: string): Promise<GapApplication | undefined> {
  return updateGapApplication(id, {
    status: 'closed',
    approvedBy,
    approvedAt: formatDate(new Date())
  })
}
