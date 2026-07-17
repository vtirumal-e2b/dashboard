import { describe, expect, it, vi } from 'vitest'
import { AUTHORIZATION_HEADER, BEARER_TOKEN_PREFIX } from '@/configs/api'
import {
  createSandboxesRepository,
  type SandboxesRequestScope,
} from '@/core/modules/sandboxes/repository.server'

const loggerMocks = vi.hoisted(() => ({
  warn: vi.fn(),
  error: vi.fn(),
}))

vi.mock('@/core/shared/clients/logger/logger', () => ({
  l: loggerMocks,
  serializeErrorForLog: vi.fn((error: unknown) => error),
}))

function createApiResponse<T>(input: {
  ok: boolean
  status: number
  data?: T
  error?: { message?: string } | null
  headers?: Record<string, string>
}) {
  const headers = new Headers(input.headers)
  return {
    data: input.data,
    error: input.error ?? null,
    response: {
      ok: input.ok,
      status: input.status,
      headers,
    },
  }
}

const scope: SandboxesRequestScope = {
  accessToken: 'token',
  teamId: 'team-id',
}

function createRepository(get: ReturnType<typeof vi.fn>) {
  const infraClient = {
    GET: get,
  }

  return createSandboxesRepository(scope, {
    apiClient: {} as unknown as typeof import('@/core/shared/clients/api').api,
    infraClient:
      infraClient as unknown as typeof import('@/core/shared/clients/api').infra,
    authHeaders: vi.fn(() => ({
      [AUTHORIZATION_HEADER]: `${BEARER_TOKEN_PREFIX}token`,
    })),
  })
}

describe('createSandboxesRepository.listSandboxesPaginated', () => {
  it('forwards cursor, limit and states and returns the next cursor header', async () => {
    const sandbox = { sandboxID: 'sbx-1' }
    const get = vi.fn().mockResolvedValue(
      createApiResponse({
        ok: true,
        status: 200,
        data: [sandbox],
        headers: { 'x-next-token': 'cursor-2' },
      })
    )

    const repository = createRepository(get)

    const result = await repository.listSandboxesPaginated({
      cursor: 'cursor-1',
      limit: 25,
      states: ['running'],
    })

    expect(get).toHaveBeenCalledWith(
      '/v2/sandboxes',
      expect.objectContaining({
        params: {
          query: {
            state: ['running'],
            nextToken: 'cursor-1',
            limit: 25,
          },
        },
      })
    )
    expect(result).toEqual({
      ok: true,
      data: {
        sandboxes: [sandbox],
        nextCursor: 'cursor-2',
      },
    })
  })

  it('defaults states and returns a null cursor when the header is absent', async () => {
    const get = vi.fn().mockResolvedValue(
      createApiResponse({
        ok: true,
        status: 200,
        data: [],
      })
    )

    const repository = createRepository(get)

    const result = await repository.listSandboxesPaginated({ limit: 50 })

    expect(get).toHaveBeenCalledWith(
      '/v2/sandboxes',
      expect.objectContaining({
        params: {
          query: {
            state: ['running', 'paused'],
            nextToken: undefined,
            limit: 50,
          },
        },
      })
    )
    expect(result).toEqual({
      ok: true,
      data: {
        sandboxes: [],
        nextCursor: null,
      },
    })
  })

  it('returns an error result when the infra request fails', async () => {
    const get = vi.fn().mockResolvedValue(
      createApiResponse({
        ok: false,
        status: 500,
        error: { message: 'boom' },
      })
    )

    const repository = createRepository(get)

    const result = await repository.listSandboxesPaginated({ limit: 10 })

    expect(result.ok).toBe(false)
    expect(loggerMocks.error).toHaveBeenCalled()
  })
})
