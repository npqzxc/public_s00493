import type { RiskAlert } from '@/types'
import { getDB } from './database'
import { generateId, formatDate } from '@/utils'

export async function getAllRiskAlerts(): Promise<RiskAlert[]> {
  const db = await getDB()
  return db.getAll('riskAlerts')
}

export async function getRiskAlertById(id: string): Promise<RiskAlert | undefined> {
  const db = await getDB()
  return db.get('riskAlerts', id)
}

export async function createRiskAlert(data: Omit<RiskAlert, 'id' | 'createdAt' | 'updatedAt'>): Promise<RiskAlert> {
  const db = await getDB()
  const now = formatDate(new Date())
  const alert: RiskAlert = {
    ...data,
    id: generateId(),
    createdAt: now,
    updatedAt: now
  }
  await db.add('riskAlerts', alert)
  return alert
}

export async function updateRiskAlert(id: string, data: Partial<RiskAlert>): Promise<RiskAlert | undefined> {
  const db = await getDB()
  const existing = await db.get('riskAlerts', id)
  if (!existing) return undefined

  const updated: RiskAlert = {
    ...existing,
    ...data,
    id,
    updatedAt: formatDate(new Date())
  }
  await db.put('riskAlerts', updated)
  return updated
}

export async function deleteRiskAlert(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('riskAlerts', id)
}

export async function getRiskAlertsByStatus(status: string): Promise<RiskAlert[]> {
  const db = await getDB()
  return db.getAllFromIndex('riskAlerts', 'by-status', status)
}

export async function getRiskAlertsByType(alertType: string): Promise<RiskAlert[]> {
  const db = await getDB()
  return db.getAllFromIndex('riskAlerts', 'by-type', alertType)
}

export async function getActiveAlerts(): Promise<RiskAlert[]> {
  return getRiskAlertsByStatus('active')
}

export async function acknowledgeRiskAlert(id: string): Promise<RiskAlert | undefined> {
  return updateRiskAlert(id, { status: 'acknowledged' })
}

export async function resolveRiskAlert(id: string, resolvedBy: string): Promise<RiskAlert | undefined> {
  return updateRiskAlert(id, {
    status: 'resolved',
    resolvedBy,
    resolvedAt: formatDate(new Date())
  })
}

export async function batchUpdateRiskAlerts(updates: Array<{ id: string; data: Partial<RiskAlert> }>): Promise<void> {
  const db = await getDB()
  const tx = db.transaction('riskAlerts', 'readwrite')
  
  await Promise.all([
    ...updates.map(async ({ id, data }) => {
      const existing = await tx.store.get(id)
      if (existing) {
        const updated: RiskAlert = {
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
