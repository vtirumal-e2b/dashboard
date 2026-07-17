import { describe, expect, it } from 'vitest'
import { isValidEmail } from '@/lib/utils/email'

describe('isValidEmail', () => {
  it('accepts well-formed addresses', () => {
    expect(isValidEmail('user@example.com')).toBe(true)
    expect(isValidEmail('ben.fornefeld@gmail.com')).toBe(true)
    expect(isValidEmail('first+tag@sub.domain.co')).toBe(true)
  })

  it('rejects malformed addresses', () => {
    expect(isValidEmail('')).toBe(false)
    expect(isValidEmail('plainaddress')).toBe(false)
    expect(isValidEmail('missing@domain')).toBe(false)
    expect(isValidEmail('@no-local.com')).toBe(false)
    expect(isValidEmail('spaces in@email.com')).toBe(false)
    expect(isValidEmail('trailing@space.com ')).toBe(false)
  })
})
