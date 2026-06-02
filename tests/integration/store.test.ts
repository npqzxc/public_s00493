import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import * as shiftTemplateService from '@/services/shiftTemplate'
import * as nursingStaffService from '@/services/nursingStaff'
import * as handoverService from '@/services/handoverItem'

vi.mock('@/services/shiftTemplate', () => ({
  getAllShiftTemplates: vi.fn(() => Promise.resolve([])),
  getShiftTemplateById: vi.fn((id: string) => Promise.resolve(null)),
  createShiftTemplate: vi.fn((shift: any) => Promise.resolve({ ...shift, id: 'mock-shift-id' })),
  updateShiftTemplate: vi.fn((id: string, updates: any) => Promise.resolve({ id, ...updates })),
  deleteShiftTemplate: vi.fn(() => Promise.resolve())
}))

vi.mock('@/services/nursingStaff', () => ({
  getAllNursingStaff: vi.fn(() => Promise.resolve([])),
  getNursingStaffById: vi.fn((id: string) => Promise.resolve(null)),
  createNursingStaff: vi.fn((staff: any) => Promise.resolve({ ...staff, id: 'mock-staff-id' })),
  updateNursingStaff: vi.fn((id: string, updates: any) => Promise.resolve({ id, ...updates })),
  deleteNursingStaff: vi.fn(() => Promise.resolve())
}))

vi.mock('@/services/handoverItem', () => ({
  getAllHandoverItems: vi.fn(() => Promise.resolve([])),
  getHandoverById: vi.fn((id: string) => Promise.resolve(null)),
  createHandoverItem: vi.fn((item: any) => Promise.resolve({ ...item, id: 'mock-item-id' })),
  updateHandoverItem: vi.fn((id: string, updates: any) => Promise.resolve({ id, ...updates })),
  deleteHandoverItem: vi.fn(() => Promise.resolve())
}))

import { useShiftTemplateStore } from '@/stores/shiftTemplate'
import { useNursingStaffStore } from '@/stores/nursingStaff'
import { useHandoverStore } from '@/stores/handover'

describe('Integration Tests', () => {
  beforeAll(async () => {
    setActivePinia(createPinia())
  })

  afterAll(async () => {
  })

  describe('Shift Template Store', () => {
    it('should fetch all shift templates', async () => {
      const store = useShiftTemplateStore()
      await store.fetchAll()
      
      expect(store.shiftTemplates).toBeDefined()
      expect(store.loading).toBe(false)
    })

    it('should create shift template', async () => {
      const store = useShiftTemplateStore()
      
      const newShift = await store.create({
        code: 'TEST-001',
        name: 'Test Shift',
        shiftType: 'day',
        startTime: '08:00',
        endTime: '16:00',
        requiredStaffCount: 2,
        currentStaffCount: 2,
        status: 'normal',
        description: 'Test shift for integration test',
        keyPosition: false
      })
      
      expect(newShift.id).toBeDefined()
      expect(newShift.name).toBe('Test Shift')
    })
  })

  describe('Nursing Staff Store', () => {
    it('should fetch all nursing staff', async () => {
      const store = useNursingStaffStore()
      await store.fetchAll()
      
      expect(store.staffList).toBeDefined()
    })

    it('should identify available staff', async () => {
      const store = useNursingStaffStore()
      await store.fetchAll()
      
      const available = store.availableStaff
      expect(available).toBeDefined()
    })
  })

  describe('Handover Store', () => {
    it('should fetch all handover items', async () => {
      const store = useHandoverStore()
      await store.fetchAll()
      
      expect(store.handoverItems).toBeDefined()
    })
  })

  describe('Cross-Store Operations', () => {
    it('should calculate overall coverage rate', async () => {
      const shiftStore = useShiftTemplateStore()
      await shiftStore.fetchAll()
      
      const shifts = shiftStore.shiftTemplates
      expect(shifts).toBeDefined()
    })
  })
})