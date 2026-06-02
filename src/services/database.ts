import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type {
  ShiftTemplate,
  NursingStaff,
  HandoverItem,
  BedsideTask,
  GapApplication,
  OvertimeRecord,
  RiskAlert
} from '@/types'

interface NursingStationDB extends DBSchema {
  shiftTemplates: {
    key: string
    value: ShiftTemplate
    indexes: { 'by-status': string; 'by-type': string }
  }
  nursingStaff: {
    key: string
    value: NursingStaff
    indexes: { 'by-status': string; 'by-department': string }
  }
  handoverItems: {
    key: string
    value: HandoverItem
    indexes: { 'by-status': string; 'by-shift': string }
  }
  bedsideTasks: {
    key: string
    value: BedsideTask
    indexes: { 'by-status': string; 'by-bed': string }
  }
  gapApplications: {
    key: string
    value: GapApplication
    indexes: { 'by-status': string; 'by-shift': string }
  }
  overtimeRecords: {
    key: string
    value: OvertimeRecord
    indexes: { 'by-staff': string; 'by-date': string }
  }
  riskAlerts: {
    key: string
    value: RiskAlert
    indexes: { 'by-status': string; 'by-type': string }
  }
}

const DB_NAME = 'nursing-station-db'
const DB_VERSION = 1

let dbInstance: IDBPDatabase<NursingStationDB> | null = null

export async function getDB(): Promise<IDBPDatabase<NursingStationDB>> {
  if (dbInstance) return dbInstance

  dbInstance = await openDB<NursingStationDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const shiftStore = db.createObjectStore('shiftTemplates', { keyPath: 'id' })
      shiftStore.createIndex('by-status', 'status')
      shiftStore.createIndex('by-type', 'shiftType')

      const staffStore = db.createObjectStore('nursingStaff', { keyPath: 'id' })
      staffStore.createIndex('by-status', 'status')
      staffStore.createIndex('by-department', 'department')

      const handoverStore = db.createObjectStore('handoverItems', { keyPath: 'id' })
      handoverStore.createIndex('by-status', 'status')
      handoverStore.createIndex('by-shift', 'shiftId')

      const taskStore = db.createObjectStore('bedsideTasks', { keyPath: 'id' })
      taskStore.createIndex('by-status', 'status')
      taskStore.createIndex('by-bed', 'bedNumber')

      const gapStore = db.createObjectStore('gapApplications', { keyPath: 'id' })
      gapStore.createIndex('by-status', 'status')
      gapStore.createIndex('by-shift', 'shiftTemplateId')

      const overtimeStore = db.createObjectStore('overtimeRecords', { keyPath: 'id' })
      overtimeStore.createIndex('by-staff', 'staffId')
      overtimeStore.createIndex('by-date', 'overtimeDate')

      const alertStore = db.createObjectStore('riskAlerts', { keyPath: 'id' })
      alertStore.createIndex('by-status', 'status')
      alertStore.createIndex('by-type', 'alertType')
    }
  })

  return dbInstance
}

export async function clearAllStores(): Promise<void> {
  const db = await getDB()
  const tx = db.transaction(
    ['shiftTemplates', 'nursingStaff', 'handoverItems', 'bedsideTasks', 'gapApplications', 'overtimeRecords', 'riskAlerts'],
    'readwrite'
  )
  
  await Promise.all([
    tx.objectStore('shiftTemplates').clear(),
    tx.objectStore('nursingStaff').clear(),
    tx.objectStore('handoverItems').clear(),
    tx.objectStore('bedsideTasks').clear(),
    tx.objectStore('gapApplications').clear(),
    tx.objectStore('overtimeRecords').clear(),
    tx.objectStore('riskAlerts').clear(),
    tx.done
  ])
}

export async function exportAllData(): Promise<{
  shiftTemplates: ShiftTemplate[]
  nursingStaff: NursingStaff[]
  handoverItems: HandoverItem[]
  bedsideTasks: BedsideTask[]
  gapApplications: GapApplication[]
  overtimeRecords: OvertimeRecord[]
  riskAlerts: RiskAlert[]
}> {
  const db = await getDB()
  
  return {
    shiftTemplates: await db.getAll('shiftTemplates'),
    nursingStaff: await db.getAll('nursingStaff'),
    handoverItems: await db.getAll('handoverItems'),
    bedsideTasks: await db.getAll('bedsideTasks'),
    gapApplications: await db.getAll('gapApplications'),
    overtimeRecords: await db.getAll('overtimeRecords'),
    riskAlerts: await db.getAll('riskAlerts')
  }
}

export async function importAllData(data: {
  shiftTemplates?: ShiftTemplate[]
  nursingStaff?: NursingStaff[]
  handoverItems?: HandoverItem[]
  bedsideTasks?: BedsideTask[]
  gapApplications?: GapApplication[]
  overtimeRecords?: OvertimeRecord[]
  riskAlerts?: RiskAlert[]
}): Promise<void> {
  const db = await getDB()
  const tx = db.transaction(
    ['shiftTemplates', 'nursingStaff', 'handoverItems', 'bedsideTasks', 'gapApplications', 'overtimeRecords', 'riskAlerts'],
    'readwrite'
  )

  const promises: Promise<unknown>[] = []

  if (data.shiftTemplates) {
    data.shiftTemplates.forEach(item => {
      promises.push(tx.objectStore('shiftTemplates').put(item))
    })
  }
  if (data.nursingStaff) {
    data.nursingStaff.forEach(item => {
      promises.push(tx.objectStore('nursingStaff').put(item))
    })
  }
  if (data.handoverItems) {
    data.handoverItems.forEach(item => {
      promises.push(tx.objectStore('handoverItems').put(item))
    })
  }
  if (data.bedsideTasks) {
    data.bedsideTasks.forEach(item => {
      promises.push(tx.objectStore('bedsideTasks').put(item))
    })
  }
  if (data.gapApplications) {
    data.gapApplications.forEach(item => {
      promises.push(tx.objectStore('gapApplications').put(item))
    })
  }
  if (data.overtimeRecords) {
    data.overtimeRecords.forEach(item => {
      promises.push(tx.objectStore('overtimeRecords').put(item))
    })
  }
  if (data.riskAlerts) {
    data.riskAlerts.forEach(item => {
      promises.push(tx.objectStore('riskAlerts').put(item))
    })
  }

  promises.push(tx.done)
  await Promise.all(promises)
}
