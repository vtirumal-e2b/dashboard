import { describe, expect, it } from 'vitest'
import { getBasename } from '@/lib/utils/filesystem'

describe('getBasename', () => {
  it('returns the final segment of a path', () => {
    expect(getBasename('/foo/bar/baz.txt')).toBe('baz.txt')
  })

  it('normalizes a trailing slash before extracting the basename', () => {
    expect(getBasename('/foo/bar/')).toBe('bar')
  })

  it('returns "/" for the root path', () => {
    expect(getBasename('/')).toBe('/')
  })

  it('returns "/" for an empty path', () => {
    expect(getBasename('')).toBe('/')
  })
})
