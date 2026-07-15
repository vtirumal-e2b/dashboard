import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  formatAveragingPeriod,
  formatChartTimestampLocal,
  formatChartTimestampUTC,
  formatCPUCores,
  formatDate,
  formatDateParts,
  formatDateRange,
  formatDateWithSpaces,
  formatDecimal,
  formatDuration,
  formatDurationCompact,
  formatMemory,
  formatNumber,
  formatTimeAgoCompact,
  formatTimeAxisLabel,
  formatTimeWithSpaces,
  parseUTCDateComponents,
  pluralize,
} from '@/lib/utils/formatting'
import { requireTimezone } from './helpers/timezone'

describe('Date & Time Formatting', () => {
  beforeEach(() => {
    // Mock the current date to ensure consistent test results
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('formatChartTimestampUTC', () => {
    it('formats timestamp as expected in UTC', () => {
      const timestamp = new Date('2024-01-05T14:30:45Z').getTime()
      expect(formatChartTimestampUTC(timestamp)).toBe('2:30:45 PM')
    })

    it('handles Date object input', () => {
      const date = new Date('2024-01-05T14:30:45Z')
      expect(formatChartTimestampUTC(date)).toBe('2:30:45 PM')
    })

    it('handles string input', () => {
      const dateString = '2024-01-05T14:30:45Z'
      expect(formatChartTimestampUTC(dateString)).toBe('2:30:45 PM')
    })

    it('formats with date when showDate is true', () => {
      const timestamp = new Date('2024-01-05T14:30:45Z').getTime()
      expect(formatChartTimestampUTC(timestamp, true)).toBe('Jan 5')
    })
  })

  describe('formatChartTimestampLocal', () => {
    it('formats timestamp in local timezone', () => {
      const timestamp = new Date('2024-01-05T14:30:45Z').getTime()
      // result will depend on local timezone
      const result = formatChartTimestampLocal(timestamp)
      expect(result).toMatch(/\d{1,2}:\d{2}:\d{2} [AP]M/)
    })

    it('formats with date when showDate is true', () => {
      const timestamp = new Date('2024-01-05T14:30:45Z').getTime()
      expect(formatChartTimestampLocal(timestamp, true)).toBe('Jan 5')
    })
  })

  describe('parseUTCDateComponents', () => {
    it('parses UTC date into components', () => {
      const date = new Date('2024-01-05T14:30:45Z')
      const components = parseUTCDateComponents(date)

      expect(components.day).toBe('Fri,')
      expect(components.date).toBe('05')
      expect(components.month).toBe('Jan')
      expect(components.year).toBe('2024')
      expect(components.time).toBe('14:30:45')
      expect(components.timezone).toBe('GMT')
      expect(components.full).toContain('Fri, 05 Jan 2024 14:30:45 GMT')
    })
  })

  describe('formatTimeAxisLabel', () => {
    it('formats time in local timezone by default', () => {
      const timestamp = new Date('2024-01-05T14:30:45Z').getTime()
      // default is useLocal=true, so result depends on local timezone
      const result = formatTimeAxisLabel(timestamp)
      expect(result).toMatch(/\d{1,2}:\d{2}:\d{2} [AP]M/)
    })

    it('formats time in UTC when useLocal is false', () => {
      const timestamp = new Date('2024-01-05T14:30:45Z').getTime()
      expect(formatTimeAxisLabel(timestamp, false, false)).toBe('2:30:45 PM')
    })

    it('formats with date when showDate is true', () => {
      const timestamp = new Date('2024-01-05T14:30:45Z').getTime()
      expect(formatTimeAxisLabel(timestamp, true, true)).toBe('Jan 5')
    })

    it('handles midnight formatting with date', () => {
      const timestamp = new Date('2024-01-05T00:00:00Z').getTime()
      // when showDate is false, should show time even at midnight
      const result = formatTimeAxisLabel(timestamp, false, true)
      expect(result).toMatch(/\d{1,2}:\d{2}:\d{2} [AP]M/)
    })
  })

  describe('formatDateParts', () => {
    it('uses US month/day and 24-hour time for log-style timestamps', () => {
      const timestamp = Date.UTC(2026, 5, 8, 13, 5, 9, 870)

      expect(
        formatDateParts(timestamp, {
          timezone: 'America/New_York',
          format: 'date-time-with-centiseconds',
        })
      ).toMatchObject({
        datePart: 'Jun 08',
        timePart: '09:05:09',
        subsecondPart: '87',
        timezonePart: 'EDT',
      })
    })

    it('keeps US order when the year is included', () => {
      const timestamp = Date.UTC(2026, 5, 8, 13, 5, 9, 870)

      expect(
        formatDateParts(timestamp, {
          timezone: 'America/New_York',
          format: 'date-year-time-no-seconds',
        })
      ).toMatchObject({
        datePart: 'Jun 08, 2026',
        timePart: '09:05',
        timezonePart: 'EDT',
      })
    })
  })

  describe('formatDuration', () => {
    it('formats seconds', () => {
      expect(formatDuration(5000)).toBe('5 seconds')
      expect(formatDuration(1000)).toBe('1 second')
    })

    it('formats minutes', () => {
      expect(formatDuration(120000)).toBe('2 minutes')
      expect(formatDuration(60000)).toBe('1 minute')
    })

    it('formats hours', () => {
      expect(formatDuration(7200000)).toBe('2 hours')
      expect(formatDuration(3600000)).toBe('1 hour')
    })
  })

  describe('formatAveragingPeriod', () => {
    it('formats averaging period text', () => {
      expect(formatAveragingPeriod(5000)).toBe('5 seconds average')
      expect(formatAveragingPeriod(60000)).toBe('1 minute average')
    })
  })

  describe('formatDurationCompact', () => {
    it('formats sub-minute durations as seconds', () => {
      expect(formatDurationCompact(5000)).toBe('5s')
    })

    it('shows a single decimal of seconds when requested', () => {
      expect(formatDurationCompact(5500, true)).toBe('5.5s')
    })

    it('formats minutes with remaining seconds', () => {
      expect(formatDurationCompact(125000)).toBe('2m 5s')
    })

    it('formats hours with remaining minutes and drops seconds', () => {
      expect(formatDurationCompact(3661000)).toBe('1h 1m')
    })
  })

  describe('formatTimeAgoCompact', () => {
    it('collapses sub-minute values', () => {
      expect(formatTimeAgoCompact(30000)).toBe('< 1m ago')
    })

    it('formats minutes', () => {
      expect(formatTimeAgoCompact(120000)).toBe('2m ago')
    })

    it('formats hours with remaining minutes', () => {
      expect(formatTimeAgoCompact(3720000)).toBe('1h 2m ago')
    })

    it('formats days with remaining hours', () => {
      expect(formatTimeAgoCompact(90000000)).toBe('1d 1h ago')
    })
  })

  describe('formatDate', () => {
    const utc = requireTimezone('UTC')

    it('returns null for an invalid date', () => {
      expect(formatDate('not a date', { timezone: utc })).toBeNull()
    })

    it('formats a calendar date by default', () => {
      expect(formatDate('2024-01-05T14:30:45Z', { timezone: utc })).toBe(
        'Jan 5, 2024'
      )
    })

    it('honors the time preset in the requested timezone', () => {
      expect(
        formatDate('2024-01-05T14:30:45Z', { timezone: utc, format: 'time' })
      ).toBe('2:30:45 PM')
    })
  })

  describe('formatDateRange', () => {
    it('appends the timezone abbreviation to non-timezone presets', () => {
      const utc = requireTimezone('UTC')

      expect(
        formatDateRange('2024-01-05T00:00:00Z', '2024-01-06T00:00:00Z', {
          timezone: utc,
        })
      ).toBe('Jan 5, 2024 - Jan 6, 2024 UTC')
    })
  })

  describe('formatDateWithSpaces', () => {
    it('formats a date with spaced separators', () => {
      expect(formatDateWithSpaces(new Date(2024, 0, 5))).toBe('05 / 01 / 2024')
    })

    it('returns an empty string for null', () => {
      expect(formatDateWithSpaces(null)).toBe('')
    })
  })

  describe('formatTimeWithSpaces', () => {
    it('zero-pads and spaces the time components', () => {
      expect(formatTimeWithSpaces(9, 5, 3)).toBe('09 : 05 : 03')
    })
  })
})

describe('Number Formatting', () => {
  describe('formatNumber', () => {
    it('formats number with default locale', () => {
      expect(formatNumber(1234567)).toBe('1,234,567')
    })

    it('formats number with custom locale', () => {
      expect(formatNumber(1234567, 'de-DE')).toBe('1.234.567')
    })
  })

  describe('formatDecimal', () => {
    it('formats decimal with default precision', () => {
      expect(formatDecimal(123.456)).toBe('123.5')
    })

    it('formats decimal with custom precision', () => {
      expect(formatDecimal(123.456, 2)).toBe('123.46')
    })

    it('formats decimal with zero precision', () => {
      expect(formatDecimal(123.456, 0)).toBe('123')
    })
  })

  describe('formatMemory', () => {
    it('formats memory in MB', () => {
      expect(formatMemory(512)).toBe('512 MB')
    })

    it('formats memory in GB', () => {
      expect(formatMemory(1536)).toBe('1.5 GB')
    })
  })

  describe('formatCPUCores', () => {
    it('formats single core', () => {
      expect(formatCPUCores(1)).toBe('1 core')
    })

    it('formats multiple cores', () => {
      expect(formatCPUCores(4)).toBe('4 cores')
    })
  })

  describe('pluralize', () => {
    it('returns the singular word for a count of one', () => {
      expect(pluralize(1, 'member')).toBe('member')
    })

    it('adds es for words ending in s-like sounds', () => {
      expect(pluralize(2, 'class')).toBe('classes')
      expect(pluralize(2, 'match')).toBe('matches')
    })

    it('changes a trailing consonant y to ies', () => {
      expect(pluralize(2, 'company')).toBe('companies')
    })

    it('supports an explicit plural override for irregular nouns', () => {
      expect(pluralize(2, 'person', 'people')).toBe('people')
    })
  })
})
