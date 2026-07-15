import { describe, expect, it } from 'vitest'
import {
  getBasename,
  getParentPath,
  getPathDepth,
  isChildPath,
  isRootPath,
  joinPath,
  normalizePath,
} from '@/lib/utils/filesystem'

describe('normalizePath', () => {
  it('returns root for empty input', () => {
    expect(normalizePath('')).toBe('/')
  })

  it('collapses duplicate slashes', () => {
    expect(normalizePath('/foo//bar///baz')).toBe('/foo/bar/baz')
  })

  it('resolves . and .. segments', () => {
    expect(normalizePath('/foo/./bar/../baz')).toBe('/foo/baz')
  })

  it('leaves an already-normalized path unchanged', () => {
    expect(normalizePath('/foo/bar')).toBe('/foo/bar')
  })
})

describe('getParentPath', () => {
  it('returns root for the root path', () => {
    expect(getParentPath('/')).toBe('/')
  })

  it('returns the parent directory of a nested path', () => {
    expect(getParentPath('/foo/bar/baz')).toBe('/foo/bar')
  })

  it('returns root for a top-level entry', () => {
    expect(getParentPath('/foo')).toBe('/')
  })

  it('normalizes before resolving the parent', () => {
    expect(getParentPath('/foo//bar/')).toBe('/foo')
  })
})

describe('getBasename', () => {
  it('returns root for the root path', () => {
    expect(getBasename('/')).toBe('/')
  })

  it('returns the final segment of a path', () => {
    expect(getBasename('/foo/bar/baz.txt')).toBe('baz.txt')
  })

  it('ignores a trailing slash', () => {
    expect(getBasename('/foo/bar/')).toBe('bar')
  })
})

describe('joinPath', () => {
  it('returns root when no segments are provided', () => {
    expect(joinPath()).toBe('/')
  })

  it('joins segments into a normalized path', () => {
    expect(joinPath('/foo', 'bar', 'baz')).toBe('/foo/bar/baz')
  })

  it('skips empty and nullish segments', () => {
    expect(joinPath('/foo', '', null, undefined, 'bar')).toBe('/foo/bar')
  })

  it('resolves relative segments while joining', () => {
    expect(joinPath('/foo/bar', '..', 'baz')).toBe('/foo/baz')
  })
})

describe('isChildPath', () => {
  it('detects a direct child', () => {
    expect(isChildPath('/foo', '/foo/bar')).toBe(true)
  })

  it('detects a deeply nested child', () => {
    expect(isChildPath('/foo', '/foo/bar/baz')).toBe(true)
  })

  it('returns false for identical paths', () => {
    expect(isChildPath('/foo', '/foo')).toBe(false)
  })

  it('treats everything as a child of root', () => {
    expect(isChildPath('/', '/foo')).toBe(true)
  })

  it('returns false for sibling-prefixed paths', () => {
    expect(isChildPath('/foo', '/foobar')).toBe(false)
  })
})

describe('getPathDepth', () => {
  it('returns 0 for the root path', () => {
    expect(getPathDepth('/')).toBe(0)
  })

  it('counts directory levels', () => {
    expect(getPathDepth('/foo')).toBe(1)
    expect(getPathDepth('/foo/bar/baz')).toBe(3)
  })
})

describe('isRootPath', () => {
  it('returns true for the root path', () => {
    expect(isRootPath('/')).toBe(true)
  })

  it('returns true for a path that normalizes to root', () => {
    expect(isRootPath('/foo/..')).toBe(true)
  })

  it('returns false for non-root paths', () => {
    expect(isRootPath('/foo')).toBe(false)
  })
})
