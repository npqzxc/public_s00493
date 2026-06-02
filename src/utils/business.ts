import type {
  ShiftTemplate,
  NursingStaff,
  HandoverItem,
  OvertimeRecord,
  RiskLevel,
  ShiftCoverage,
  OvertimeBalance,
  HandoverSortResult,
  NightShiftValidation,
  KeyPositionCoverage
} from '@/types'
import { isWithinDays } from './date'

export const MAX_CONSECUTIVE_NIGHT_SHIFTS = 3
export const OVERTIME_WARNING_THRESHOLD = 40
export const OVERTIME_CRITICAL_THRESHOLD = 60

export function calculateShiftCoverage(shift: ShiftTemplate): ShiftCoverage {
  const coverageRate = shift.requiredStaffCount > 0
    ? (shift.currentStaffCount / shift.requiredStaffCount) * 100
    : 0
  
  return {
    shiftId: shift.id,
    shiftName: shift.name,
    requiredCount: shift.requiredStaffCount,
    actualCount: shift.currentStaffCount,
    coverageRate: Math.round(coverageRate * 100) / 100,
    gapCount: Math.max(0, shift.requiredStaffCount - shift.currentStaffCount),
    keyPositionCovered: !shift.keyPosition || shift.currentStaffCount > 0
  }
}

export function calculateOvertimeBalance(
  staff: NursingStaff,
  overtimeRecords: OvertimeRecord[]
): OvertimeBalance {
  const last30DaysRecords = overtimeRecords.filter(r => {
    const recordDate = new Date(r.overtimeDate)
    return r.staffId === staff.id && isWithinDays(recordDate, 30)
  })

  const last30DaysOvertime = last30DaysRecords.reduce((sum, r) => sum + r.overtimeHours, 0)
  const last30DaysNights = staff.nightShiftCount

  const overtimeWeight = 0.6
  const nightWeight = 0.4
  const overtimeScore = Math.min(100, (last30DaysOvertime / OVERTIME_CRITICAL_THRESHOLD) * 100)
  const nightScore = Math.min(100, (last30DaysNights / 10) * 100)
  const balanceScore = 100 - (overtimeScore * overtimeWeight + nightScore * nightWeight)

  return {
    staffId: staff.id,
    staffName: staff.name,
    totalOvertimeHours: staff.overtimeHours,
    nightShiftCount: staff.nightShiftCount,
    balanceScore: Math.max(0, Math.round(balanceScore * 100) / 100),
    last30DaysOvertime,
    last30DaysNights
  }
}

export function sortHandoverItems(items: HandoverItem[]): HandoverSortResult[] {
  const riskWeights: Record<RiskLevel, number> = {
    low: 1,
    medium: 2,
    high: 3,
    critical: 4
  }

  const now = new Date()

  return items.map(item => {
    const riskFactor = riskWeights[item.riskLevel] * 25
    const deadline = new Date(item.deadline)
    const hoursUntilDeadline = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60)
    const timeFactor = hoursUntilDeadline < 0 ? 40 : hoursUntilDeadline < 2 ? 30 : hoursUntilDeadline < 6 ? 20 : 10
    
    const shiftFactor = item.status === 'pending_review' ? 20 : item.status === 'abnormal' ? 15 : 5
    
    const priority = riskFactor + timeFactor + shiftFactor

    return {
      itemId: item.id,
      itemName: item.name,
      priority: Math.round(priority),
      sortReason: `风险等级贡献${riskFactor}分, 时间紧迫度贡献${timeFactor}分, 班次状态贡献${shiftFactor}分`,
      riskFactor,
      timeFactor,
      shiftFactor
    }
  }).sort((a, b) => b.priority - a.priority)
}

export function validateNightShiftAssignment(
  staff: NursingStaff,
  allowOverride: boolean = false
): NightShiftValidation {
  const maxAllowed = MAX_CONSECUTIVE_NIGHT_SHIFTS
  const consecutiveNights = staff.consecutiveNightShifts
  const canAssign = consecutiveNights < maxAllowed || allowOverride

  let reason = ''
  if (consecutiveNights >= maxAllowed) {
    reason = `已连续${consecutiveNights}个夜班，超过规则阈值${maxAllowed}个`
    if (allowOverride) {
      reason += '，已标记为临时支援'
    }
  } else {
    reason = `符合夜班分配规则，当前连续${consecutiveNights}个夜班`
  }

  return {
    staffId: staff.id,
    staffName: staff.name,
    canAssign,
    reason,
    consecutiveNights,
    maxAllowed,
    requiresOverride: consecutiveNights >= maxAllowed
  }
}

export function checkKeyPositionCoverage(
  shifts: ShiftTemplate[]
): KeyPositionCoverage[] {
  return shifts
    .filter(s => s.keyPosition)
    .map(shift => ({
      positionName: shift.name,
      shiftId: shift.id,
      shiftName: shift.name,
      isCovered: shift.currentStaffCount > 0,
      assignedStaff: [],
      gapCount: Math.max(0, shift.requiredStaffCount - shift.currentStaffCount)
    }))
}

export function calculateHandoverOnTimeRate(items: HandoverItem[]): number {
  if (items.length === 0) return 100

  const onTimeItems = items.filter(item => {
    if (item.status === 'closed') {
      if (!item.completedAt) return true
      const completedAt = new Date(item.completedAt)
      const deadline = new Date(item.deadline)
      return completedAt <= deadline
    }
    return false
  })

  return Math.round((onTimeItems.length / items.length) * 10000) / 100
}

export function getRiskLevelColor(level: RiskLevel): string {
  const colors: Record<RiskLevel, string> = {
    low: '#52c41a',
    medium: '#faad14',
    high: '#ff7875',
    critical: '#f5222d'
  }
  return colors[level]
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    normal: '正常',
    abnormal: '异常',
    timeout: '超时',
    closed: '已关闭',
    pending_review: '待复核',
    available: '可用',
    on_duty: '值班中',
    off_duty: '休息',
    leave: '请假',
    sick: '病假',
    active: '活跃',
    acknowledged: '已确认',
    resolved: '已解决'
  }
  return labels[status] || status
}

export function getShiftTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    day: '白班',
    night: '夜班',
    evening: '晚班'
  }
  return labels[type] || type
}
