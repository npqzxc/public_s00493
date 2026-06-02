import type { OvertimeRecord } from '@/types'
import { getDB } from './database'
import { generateId, formatDate } from '@/utils'

export async function getAllOvertimeRecords(): Promise<OvertimeRecord[]> {
  const db = await getDB()
  return db.getAll('overtimeRecords')
}

export async function getOvertimeRecordById(id: string): Promise<OvertimeRecord | undefined> {
  const db = await getDB()
  return db.get('overtimeRecords', id)
}

export async function createOvertimeRecord(data: Omit<OvertimeRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<OvertimeRecord> {
  const db = await getDB()
  const now = formatDate(new Date())
  const record: OvertimeRecord = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now
  }
  await db.add('overtimeRecords', record)
  return record
}

export async function updateOvertimeRecord(id: string, data: Partial<OvertimeRecord>): Promise<OvertimeRecord | undefined> {
  const db = await getDB()
  const existing = await db.get('overtimeRecords', id)
  if (!existing) return undefined

  const updated: OvertimeRecord = {
    ...existing,
    ...data,
    id,
    updatedAt: formatDate(new Date())
  }
  await db.put('overtimeRecords', updated)
  return updated
}

export async function deleteOvertimeRecord(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('overtimeRecords', id)
}

export async function getOvertimeRecordsByStaff(staffId: string): Promise<OvertimeRecord[]> {
  const db = await getDB()
  return db.getAllFromIndex('overtimeRecords', 'by-staff', staffId)
}

export async function getOvertimeRecordsByDate(date: string): Promise<OvertimeRecord[]> {
  const db = await getDB()
  return db.getAllFromIndex('overtimeRecords', 'by-date', date)
}

export async function batchUpdateOvertimeRecords(updates: Array<{ id: string; data: Partial<OvertimeRecord> }>): Promise<void> {
  const db = await getDB()
  const tx = db.transaction('overtimeRecords', 'readwrite')
  
  await Promise.all([
    ...updates.map(async ({ id, data }) => {
      const existing = await tx.store.get(id)
      if (existing) {
        const updated: OvertimeRecord = {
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

export async function approveOvertimeRecord(id: string, approvedBy: string): Promise<OvertimeRecord | undefined> {
  return updateOvertimeRecord(id, {
    status: 'closed',
    approvedBy,
    approvedAt: formatDate(new Date())
  })
}
