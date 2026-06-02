import { describe, it, expect } from 'vitest'
import {
  calculateShiftCoverage,
  calculateOvertimeBalance,
  sortHandoverItems,
  validateNightShiftAssignment,
  checkKeyPositionCoverage,
  calculateHandoverOnTimeRate
} from '@/utils/business'
import type { ShiftTemplate, NursingStaff, HandoverItem, OvertimeRecord } from '@/types'

describe('Business Rules', () => {
  describe('calculateShiftCoverage', () => {
    it('should calculate coverage rate correctly', () => {
      const shift: ShiftTemplate = {
        id: 'test-1',
        code: 'TEST-001',
        name: 'Test Shift',
        shiftType: 'day',
        startTime: '08:00',
        endTime: '16:00',
        requiredStaffCount: 4,
        currentStaffCount: 3,
        status: 'normal',
        description: 'Test',
        keyPosition: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      const coverage = calculateShiftCoverage(shift)
      
      expect(coverage.coverageRate).toBe(75)
      expect(coverage.gapCount).toBe(1)
      expect(coverage.keyPositionCovered).toBe(true)
    })

    it('should handle zero required staff', () => {
      const shift: ShiftTemplate = {
        id: 'test-2',
        code: 'TEST-002',
        name: 'Test Shift',
        shiftType: 'day',
        startTime: '08:00',
        endTime: '16:00',
        requiredStaffCount: 0,
        currentStaffCount: 0,
        status: 'normal',
        description: 'Test',
        keyPosition: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      const coverage = calculateShiftCoverage(shift)
      
      expect(coverage.coverageRate).toBe(0)
      expect(coverage.gapCount).toBe(0)
    })
  })

  describe('validateNightShiftAssignment', () => {
    it('should allow assignment when under threshold', () => {
      const staff: NursingStaff = {
        id: 'staff-1',
        employeeId: 'N001',
        name: 'Test Staff',
        department: 'ICU',
        status: 'available',
        currentShiftId: null,
        nightShiftCount: 2,
        overtimeHours: 10,
        lastNightShiftDate: new Date().toISOString(),
        consecutiveNightShifts: 2,
        skills: [],
        riskLevel: 'low',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      const validation = validateNightShiftAssignment(staff)
      
      expect(validation.canAssign).toBe(true)
      expect(validation.requiresOverride).toBe(false)
    })

    it('should block assignment when over threshold', () => {
      const staff: NursingStaff = {
        id: 'staff-2',
        employeeId: 'N002',
        name: 'Test Staff',
        department: 'ICU',
        status: 'available',
        currentShiftId: null,
        nightShiftCount: 5,
        overtimeHours: 20,
        lastNightShiftDate: new Date().toISOString(),
        consecutiveNightShifts: 4,
        skills: [],
        riskLevel: 'high',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      const validation = validateNightShiftAssignment(staff)
      
      expect(validation.canAssign).toBe(false)
      expect(validation.requiresOverride).toBe(true)
    })

    it('should allow override when explicitly permitted', () => {
      const staff: NursingStaff = {
        id: 'staff-3',
        employeeId: 'N003',
        name: 'Test Staff',
        department: 'ICU',
        status: 'available',
        currentShiftId: null,
        nightShiftCount: 5,
        overtimeHours: 20,
        lastNightShiftDate: new Date().toISOString(),
        consecutiveNightShifts: 4,
        skills: [],
        riskLevel: 'high',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      const validation = validateNightShiftAssignment(staff, true)
      
      expect(validation.canAssign).toBe(true)
      expect(validation.requiresOverride).toBe(true)
    })
  })

  describe('sortHandoverItems', () => {
    it('should sort items by priority correctly', () => {
      const items: HandoverItem[] = [
        {
          id: 'h1',
          name: 'Low Priority Item',
          description: '',
          responsiblePersonId: 's1',
          responsiblePersonName: 'Staff 1',
          shiftId: 'shift1',
          shiftName: 'Shift 1',
          status: 'normal',
          riskLevel: 'low',
          deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          completedAt: null,
          bedNumber: '1',
          patientName: 'Patient 1',
          priority: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'h2',
          name: 'Critical Item',
          description: '',
          responsiblePersonId: 's2',
          responsiblePersonName: 'Staff 2',
          shiftId: 'shift1',
          shiftName: 'Shift 1',
          status: 'abnormal',
          riskLevel: 'critical',
          deadline: new Date(Date.now() - 1000).toISOString(),
          completedAt: null,
          bedNumber: '2',
          patientName: 'Patient 2',
          priority: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]

      const sorted = sortHandoverItems(items)
      
      expect(sorted[0].itemId).toBe('h2')
      expect(sorted[0].priority).toBeGreaterThan(sorted[1].priority)
    })
  })

  describe('calculateOvertimeBalance', () => {
    it('should calculate balance score correctly', () => {
      const staff: NursingStaff = {
        id: 'staff-1',
        employeeId: 'N001',
        name: 'Test Staff',
        department: 'ICU',
        status: 'available',
        currentShiftId: null,
        nightShiftCount: 5,
        overtimeHours: 30,
        lastNightShiftDate: new Date().toISOString(),
        consecutiveNightShifts: 2,
        skills: [],
        riskLevel: 'medium',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      const records: OvertimeRecord[] = [
        {
          id: 'ot1',
          staffId: 'staff-1',
          staffName: 'Test Staff',
          shiftId: 'shift1',
          shiftName: 'Shift 1',
          overtimeHours: 10,
          overtimeDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
          reason: 'Test',
          status: 'closed',
          riskLevel: 'low',
          approvedBy: 'Manager',
          approvedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]

      const balance = calculateOvertimeBalance(staff, records)
      
      expect(balance.balanceScore).toBeLessThan(100)
      expect(balance.last30DaysOvertime).toBe(10)
      expect(balance.last30DaysNights).toBe(5)
    })
  })

  describe('checkKeyPositionCoverage', () => {
    it('should identify uncovered key positions', () => {
      const shifts: ShiftTemplate[] = [
        {
          id: 'shift-1',
          code: 'KP-001',
          name: 'Key Position Shift',
          shiftType: 'night',
          startTime: '16:00',
          endTime: '08:00',
          requiredStaffCount: 2,
          currentStaffCount: 0,
          status: 'abnormal',
          description: 'Key position',
          keyPosition: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 'shift-2',
          code: 'NP-001',
          name: 'Normal Position Shift',
          shiftType: 'day',
          startTime: '08:00',
          endTime: '16:00',
          requiredStaffCount: 2,
          currentStaffCount: 2,
          status: 'normal',
          description: 'Normal position',
          keyPosition: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]

      const coverage = checkKeyPositionCoverage(shifts)
      
      expect(coverage).toHaveLength(1)
      expect(coverage[0].isCovered).toBe(false)
      expect(coverage[0].gapCount).toBe(2)
    })
  })

  describe('calculateHandoverOnTimeRate', () => {
    it('should calculate on-time rate correctly', () => {
      const now = new Date()
      const items: HandoverItem[] = [
        {
          id: 'h1',
          name: 'On Time',
          description: '',
          responsiblePersonId: 's1',
          responsiblePersonName: 'Staff 1',
          shiftId: 'shift1',
          shiftName: 'Shift 1',
          status: 'closed',
          riskLevel: 'low',
          deadline: now.toISOString(),
          completedAt: new Date(now.getTime() - 1000).toISOString(),
          bedNumber: '1',
          patientName: 'Patient 1',
          priority: 0,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        },
        {
          id: 'h2',
          name: 'Late',
          description: '',
          responsiblePersonId: 's2',
          responsiblePersonName: 'Staff 2',
          shiftId: 'shift1',
          shiftName: 'Shift 1',
          status: 'closed',
          riskLevel: 'low',
          deadline: new Date(now.getTime() - 1000).toISOString(),
          completedAt: new Date(now.getTime() + 1000).toISOString(),
          bedNumber: '2',
          patientName: 'Patient 2',
          priority: 0,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString()
        }
      ]

      const rate = calculateHandoverOnTimeRate(items)
      
      expect(rate).toBe(50)
    })
  })
})
