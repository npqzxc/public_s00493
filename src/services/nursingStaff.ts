import type { NursingStaff } from '@/types'
import { getDB } from './database'
import { generateId, formatDate } from '@/utils'

export async function getAllNursingStaff(): Promise<NursingStaff[]> {
  const db = await getDB()
  return db.getAll('nursingStaff')
}

export async function getNursingStaffById(id: string): Promise<NursingStaff | undefined> {
  const db = await getDB()
  return db.get('nursingStaff', id)
}

export async function createNursingStaff(data: Omit<NursingStaff, 'id' | 'createdAt' | 'updatedAt'>): Promise<NursingStaff> {
  const db = await getDB()
  const now = formatDate(new Date())
  const staff: NursingStaff = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now
  }
  await db.add('nursingStaff', staff)
  return staff
}

export async function updateNursingStaff(id: string, data: Partial<NursingStaff>): Promise<NursingStaff | undefined> {
  const db = await getDB()
  const existing = await db.get('nursingStaff', id)
  if (!existing) return undefined

  const updated: NursingStaff = {
    ...existing,
    ...data,
    id,
    updatedAt: formatDate(new Date())
  }
  await db.put('nursingStaff', updated)
  return updated
}

export async function deleteNursingStaff(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('nursingStaff', id)
}

export async function getNursingStaffByStatus(status: string): Promise<NursingStaff[]> {
  const db = await getDB()
  return db.getAllFromIndex('nursingStaff', 'by-status', status)
}

export async function getAvailableStaff(): Promise<NursingStaff[]> {
  return getNursingStaffByStatus('available')
}

export async function getNursingStaffByDepartment(department: string): Promise<NursingStaff[]> {
  const db = await getDB()
  return db.getAllFromIndex('nursingStaff', 'by-department', department)
}

export async function batchUpdateNursingStaff(updates: Array<{ id: string; data: Partial<NursingStaff> }>): Promise<void> {
  const db = await getDB()
  const tx = db.transaction('nursingStaff', 'readwrite')
  
  await Promise.all([
    ...updates.map(async ({ id, data }) => {
      const existing = await tx.store.get(id)
      if (existing) {
        const updated: NursingStaff = {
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
