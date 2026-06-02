import { describe, it, expect } from 'vitest'
import { generateId, formatDate, getDaysDifference, isWithinDays } from '@/utils/date'

describe('Date Utils', () => {
  describe('generateId', () => {
    it('should generate unique IDs', () => {
      const id1 = generateId()
      const id2 = generateId()
      
      expect(id1).toBeDefined()
      expect(id2).toBeDefined()
      expect(id1).not.toBe(id2)
    })

    it('should generate ID with correct format', () => {
      const id = generateId()
      const parts = id.split('-')
      
      expect(parts.length).toBeGreaterThanOrEqual(2)
      expect(parseInt(parts[0])).not.toBeNaN()
    })
  })

  describe('formatDate', () => {
    it('should format date to ISO string', () => {
      const date = new Date('2024-01-15T10:30:00')
      const formatted = formatDate(date)
      
      expect(formatted).toContain('2024-01-15')
    })

    it('should handle string input', () => {
      const dateStr = '2024-01-15T10:30:00'
      const formatted = formatDate(dateStr)
      
      expect(formatted).toContain('2024-01-15')
    })
  })

  describe('getDaysDifference', () => {
    it('should calculate days difference correctly', () => {
      const date1 = new Date('2024-01-15')
      const date2 = new Date('2024-01-20')
      
      const diff = getDaysDifference(date1, date2)
      
      expect(diff).toBe(5)
    })

    it('should handle negative difference', () => {
      const date1 = new Date('2024-01-20')
      const date2 = new Date('2024-01-15')
      
      const diff = getDaysDifference(date1, date2)
      
      expect(diff).toBe(5)
    })
  })

  describe('isWithinDays', () => {
    it('should return true for recent dates', () => {
      const date = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      
      const result = isWithinDays(date, 7)
      
      expect(result).toBe(true)
    })

    it('should return false for old dates', () => {
      const date = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
      
      const result = isWithinDays(date, 7)
      
      expect(result).toBe(false)
    })
  })
})
