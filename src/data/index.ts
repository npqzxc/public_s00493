import { allSeedData } from './seed'
import { clearAllStores, importAllData, exportAllData } from '@/services/database'

export * from './seed'
export { exportAllData, importAllData, clearAllStores }

export async function initializeDatabase(): Promise<void> {
  const existingData = await exportAllData()
  const hasData = Object.values(existingData).some(arr => arr && arr.length > 0)
  
  if (!hasData) {
    await importAllData(allSeedData)
  }
}

export async function resetDatabase(): Promise<void> {
  await clearAllStores()
  await importAllData(allSeedData)
}

export async function clearDatabase(): Promise<void> {
  await clearAllStores()
}
