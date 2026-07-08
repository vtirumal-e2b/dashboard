'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import type React from 'react'
import { useMemo, useState } from 'react'
import { PROTECTED_URLS } from '@/configs/urls'
import {
  defaultErrorToast,
  defaultSuccessToast,
  toast,
} from '@/lib/hooks/use-toast'
import { useTRPC } from '@/trpc/client'
import { Button } from '@/ui/primitives/button'
import {
  ExternalLinkIcon,
  InfoIcon,
  TerminalIcon,
  WarningIcon,
} from '@/ui/primitives/icons'
import { Input } from '@/ui/primitives/input'

type DevinOutpostsSetupFormProps = {
  teamSlug: string
}

export function DevinOutpostsSetupForm({
  teamSlug,
}: DevinOutpostsSetupFormProps) {
  const router = useRouter()
  const trpc = useTRPC()
  const [template, setTemplate] = useState('devin-outposts')
  const [apiUrl, setApiUrl] = useState('https://api.devin.ai')
  const [poolId, setPoolId] = useState('')
  const [acceptorId, setAcceptorId] = useState('')
  const [outpostsToken, setOutpostsToken] = useState('')

  const launchMutation = useMutation(
    trpc.sandbox.launchDevinOutposts.mutationOptions({
      onSuccess: (data) => {
        setOutpostsToken('')
        toast(
          defaultSuccessToast(
            `Started Devin worker ${data.workerPid}. Opening sandbox terminal.`
          )
        )
        router.push(PROTECTED_URLS.SANDBOX_TERMINAL(teamSlug, data.sandboxId))
      },
      onError: (error) => {
        toast(
          defaultErrorToast(
            error.message || 'Failed to start Devin Outposts worker.'
          )
        )
      },
    })
  )

  const canSubmit = useMemo(
    () =>
      template.trim().length > 0 &&
      apiUrl.trim().length > 0 &&
      poolId.trim().length > 0 &&
      outpostsToken.trim().length > 0,
    [apiUrl, outpostsToken, poolId, template]
  )

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit || launchMutation.isPending) return

    launchMutation.mutate({
      acceptorId: acceptorId.trim() || undefined,
      apiUrl: apiUrl.trim(),
      outpostsToken,
      poolId: poolId.trim(),
      teamSlug,
      template: template.trim(),
    })
  }

  return (
    <section className="border-stroke bg-bg-1 flex flex-col gap-5 border p-4 md:p-5">
      <div className="flex items-start gap-3">
        <div className="border-stroke bg-bg flex size-9 shrink-0 items-center justify-center border">
          <TerminalIcon className="size-4" aria-hidden />
        </div>
        <div className="min-w-0">
          <h2 className="prose-body-highlight text-fg">
            Start an Outposts worker sandbox
          </h2>
          <p className="prose-body text-fg-tertiary mt-1 max-w-2xl">
            Credentials are sent to the server once and injected as sandbox
            runtime environment variables. Nothing from this setup form is
            stored in browser storage.
          </p>
        </div>
      </div>

      <form className="grid gap-4" onSubmit={handleSubmit}>
        <Field label="Template">
          <Input
            autoComplete="off"
            value={template}
            onChange={(event) => setTemplate(event.target.value)}
            placeholder="devin-outposts"
          />
        </Field>

        <Field label="Devin API URL">
          <Input
            autoComplete="off"
            value={apiUrl}
            onChange={(event) => setApiUrl(event.target.value)}
            placeholder="https://api.devin.ai"
          />
        </Field>

        <Field label="Outposts pool ID">
          <Input
            autoComplete="off"
            value={poolId}
            onChange={(event) => setPoolId(event.target.value)}
            placeholder="outpost_env-..."
          />
        </Field>

        <Field label="Acceptor ID">
          <Input
            autoComplete="off"
            value={acceptorId}
            onChange={(event) => setAcceptorId(event.target.value)}
            placeholder="generated if empty"
          />
        </Field>

        <Field label="Outposts token">
          <Input
            autoComplete="off"
            data-1p-ignore
            data-form-type="other"
            type="password"
            value={outpostsToken}
            onChange={(event) => setOutpostsToken(event.target.value)}
            placeholder="Scoped Devin Outposts worker token"
          />
        </Field>

        <div className="border-stroke bg-bg flex gap-2 border p-3">
          <InfoIcon className="text-icon-tertiary mt-0.5 size-4 shrink-0" />
          <p className="prose-body text-fg-tertiary">
            Start the Devin Cloud session with this pool selected under
            Configuration, then this E2B worker sandbox can claim and serve it.
          </p>
        </div>

        <div className="border-stroke bg-bg flex gap-2 border p-3">
          <WarningIcon className="text-icon-tertiary mt-0.5 size-4 shrink-0" />
          <p className="prose-body text-fg-tertiary">
            Use a scoped Outposts token. Do not paste a broad Devin API key into
            this form.
          </p>
        </div>

        <Button
          className="w-full md:w-fit"
          disabled={!canSubmit || launchMutation.isPending}
          loading={launchMutation.isPending ? 'Starting worker' : undefined}
          type="submit"
        >
          Start worker sandbox
          <ExternalLinkIcon />
        </Button>
      </form>
    </section>
  )
}

function Field({
  children,
  label,
}: {
  children: React.ReactNode
  label: string
}) {
  return (
    <div className="grid gap-1.5">
      <span className="prose-label-highlight text-fg-secondary uppercase">
        {label}
      </span>
      {children}
    </div>
  )
}
