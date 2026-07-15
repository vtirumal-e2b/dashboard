import { describe, expect, it } from 'vitest'
import { AddTeamMemberSchema, EmailSchema } from '@/core/modules/teams/schemas'

describe('EmailSchema', () => {
  it('accepts a valid email', () => {
    expect(EmailSchema.safeParse('user@example.com').success).toBe(true)
  })

  it('trims surrounding whitespace', () => {
    const result = EmailSchema.safeParse('  user@example.com  ')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toBe('user@example.com')
    }
  })

  it('rejects an empty string with a required message', () => {
    const result = EmailSchema.safeParse('')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Email is required')
    }
  })

  it('rejects a whitespace-only string', () => {
    expect(EmailSchema.safeParse('   ').success).toBe(false)
  })

  it('rejects a malformed email with a friendly message', () => {
    const result = EmailSchema.safeParse('not-an-email')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        'Please enter a valid email address'
      )
    }
  })
})

describe('AddTeamMemberSchema', () => {
  it('accepts a valid email', () => {
    expect(
      AddTeamMemberSchema.safeParse({ email: 'user@example.com' }).success
    ).toBe(true)
  })

  it('rejects an invalid email', () => {
    expect(AddTeamMemberSchema.safeParse({ email: 'nope' }).success).toBe(false)
  })
})
