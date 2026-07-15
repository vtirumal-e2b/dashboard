import { describe, expect, it } from 'vitest'
import { UpsertWebhookInputSchema } from '@/core/server/functions/webhooks/schema'

const VALID_SECRET = 'a'.repeat(32)

function issuePaths(result: { success: false; error: { issues: { path: PropertyKey[] }[] } }) {
  return result.error.issues.map((issue) => issue.path.join('.'))
}

describe('UpsertWebhookInputSchema', () => {
  describe('create mode', () => {
    it('accepts a fully specified create payload and defaults enabled to true', () => {
      const result = UpsertWebhookInputSchema.safeParse({
        mode: 'create',
        name: 'My webhook',
        url: 'https://example.com/hook',
        events: ['sandbox.lifecycle.created'],
        signatureSecret: VALID_SECRET,
      })

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.enabled).toBe(true)
      }
    })

    it('requires a signature secret', () => {
      const result = UpsertWebhookInputSchema.safeParse({
        mode: 'create',
        name: 'My webhook',
        url: 'https://example.com/hook',
        events: ['sandbox.lifecycle.created'],
      })

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(issuePaths(result)).toContain('signatureSecret')
      }
    })
  })

  describe('update mode', () => {
    it('accepts an update payload without a secret', () => {
      const result = UpsertWebhookInputSchema.safeParse({
        mode: 'update',
        webhookId: 'bcdaef01-2345-4789-8abc-def123456789',
        name: 'My webhook',
        url: 'https://example.com/hook',
        events: ['sandbox.lifecycle.created'],
      })

      expect(result.success).toBe(true)
    })

    it('requires a webhookId', () => {
      const result = UpsertWebhookInputSchema.safeParse({
        mode: 'update',
        name: 'My webhook',
        url: 'https://example.com/hook',
        events: ['sandbox.lifecycle.created'],
      })

      expect(result.success).toBe(false)
      if (!result.success) {
        expect(issuePaths(result)).toContain('webhookId')
      }
    })
  })

  describe('field validation', () => {
    const base = {
      mode: 'create' as const,
      name: 'My webhook',
      url: 'https://example.com/hook',
      events: ['sandbox.lifecycle.created'],
      signatureSecret: VALID_SECRET,
    }

    it('rejects an empty name', () => {
      expect(
        UpsertWebhookInputSchema.safeParse({ ...base, name: '' }).success
      ).toBe(false)
    })

    it('trims the name and url', () => {
      const result = UpsertWebhookInputSchema.safeParse({
        ...base,
        name: '  My webhook  ',
        url: '  https://example.com/hook  ',
      })

      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.name).toBe('My webhook')
        expect(result.data.url).toBe('https://example.com/hook')
      }
    })

    it('rejects a non-http url', () => {
      expect(
        UpsertWebhookInputSchema.safeParse({
          ...base,
          url: 'not-a-url',
        }).success
      ).toBe(false)
    })

    it('requires at least one event', () => {
      expect(
        UpsertWebhookInputSchema.safeParse({ ...base, events: [] }).success
      ).toBe(false)
    })

    it('rejects an unknown event type', () => {
      expect(
        UpsertWebhookInputSchema.safeParse({
          ...base,
          events: ['sandbox.lifecycle.exploded'],
        }).success
      ).toBe(false)
    })

    it('rejects a secret shorter than 32 characters', () => {
      expect(
        UpsertWebhookInputSchema.safeParse({
          ...base,
          signatureSecret: 'a'.repeat(31),
        }).success
      ).toBe(false)
    })
  })
})
