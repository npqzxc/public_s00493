export type EntityStatus = 'normal' | 'abnormal' | 'timeout' | 'closed' | 'pending_review'

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'

export type ShiftType = 'day' | 'night' | 'evening'

export interface BaseEntity {
  id: string
  createdAt: string
  updatedAt: string
}

export interface ShiftTemplate extends BaseEntity {
  code: string
  name: string
  shiftType: ShiftType
  startTime: string
  endTime: string
  requiredStaffCount: number
  currentStaffCount: number
  status: EntityStatus
  description: string
  keyPosition: boolean
}

export interface NursingStaff extends BaseEntity {
  employeeId: string
  name: string
  department: string
  status: 'available' | 'on_duty' | 'off_duty' | 'leave' | 'sick'
  currentShiftId: string | null
  nightShiftCount: number
  overtimeHours: number
  lastNightShiftDate: string | null
  consecutiveNightShifts: number
  skills: string[]
  riskLevel: RiskLevel
}

export interface HandoverItem extends BaseEntity {
  name: string
  description: string
  responsiblePersonId: string
  responsiblePersonName: string
  shiftId: string
  shiftName: string
  status: EntityStatus
  riskLevel: RiskLevel
  deadline: string
  completedAt: string | null
  bedNumber: string
  patientName: string
  priority: number
}

export interface BedsideTask extends BaseEntity {
  name: string
  description: string
  bedNumber: string
  patientName: string
  assignedStaffId: string
  assignedStaffName: string
  timeWindow: {
    start: string
    end: string
  }
  status: EntityStatus
  taskType: string
  completedAt: string | null
  notes: string
}

export interface GapApplication extends BaseEntity {
  name: string
  shiftTemplateId: string
  shiftTemplateName: string
  gapDate: string
  gapCount: number
  reason: string
  status: EntityStatus
  applicantId: string
  applicantName: string
  approvedAt: string | null
  approvedBy: string | null
  notes: string
}

export interface OvertimeRecord extends BaseEntity {
  staffId: string
  staffName: string
  shiftId: string
  shiftName: string
  overtimeHours: number
  overtimeDate: string
  reason: string
  status: EntityStatus
  riskLevel: RiskLevel
  approvedBy: string | null
  approvedAt: string | null
}

export interface RiskAlert extends BaseEntity {
  name: string
  description: string
  alertType: 'staff_shortage' | 'consecutive_night' | 'handover_overdue' | 'overtime_overload' | 'task_timeout'
  relatedBatchId: string
  relatedEntityType: string
  relatedEntityId: string
  status: 'active' | 'acknowledged' | 'resolved' | 'closed'
  riskLevel: RiskLevel
  triggeredAt: string
  resolvedAt: string | null
  resolvedBy: string | null
  notes: string
}

export interface ShiftCoverage {
  shiftId: string
  shiftName: string
  requiredCount: number
  actualCount: number
  coverageRate: number
  gapCount: number
  keyPositionCovered: boolean
}

export interface OvertimeBalance {
  staffId: string
  staffName: string
  totalOvertimeHours: number
  nightShiftCount: number
  balanceScore: number
  last30DaysOvertime: number
  last30DaysNights: number
}

export interface HandoverSortResult {
  itemId: string
  itemName: string
  priority: number
  sortReason: string
  riskFactor: number
  timeFactor: number
  shiftFactor: number
}

export interface NightShiftValidation {
  staffId: string
  staffName: string
  canAssign: boolean
  reason: string
  consecutiveNights: number
  maxAllowed: number
  requiresOverride: boolean
}

export interface KeyPositionCoverage {
  positionName: string
  shiftId: string
  shiftName: string
  isCovered: boolean
  assignedStaff: string[]
  gapCount: number
}

export interface DashboardStats {
  totalShifts: number
  coveredShifts: number
  gapCount: number
  pendingHandovers: number
  activeAlerts: number
  overtimeStaffCount: number
  coverageRate: number
  handoverOnTimeRate: number
}
