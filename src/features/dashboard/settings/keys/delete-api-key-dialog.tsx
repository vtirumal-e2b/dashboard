'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { type FC, useState } from 'react'
import type { TeamAPIKey } from '@/core/modules/keys/models'
import { useDashboard } from '@/features/dashboard/context'
import {
  defaultErrorToast,
  defaultSuccessToast,
  useToast,
} from '@/lib/hooks/use-toast'
import { formatRelativeAgo } from '@/lib/utils/formatting'
import { useTRPC } from '@/trpc/client'
import { Button } from '@/ui/primitives/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/ui/primitives/dialog'
import { RemoveIcon } from '@/ui/primitives/icons'
import { Input } from '@/ui/primitives/input'
import { Label } from '@/ui/primitives/label'
import {
  getApiKeyLabel,
  matchesApiKeyDeleteConfirmation,
} from './api-keys-utils'

interface DeleteApiKeyDialogProps {
  apiKey: TeamAPIKey | null
  onClose: () => void
}

export const DeleteApiKeyDialog: FC<DeleteApiKeyDialogProps> = ({
  apiKey,
  onClose,
}) => {
  const { team } = useDashboard()
  const { toast } = useToast()
  const trpc = useTRPC()
  const queryClient = useQueryClient()

  const [confirmation, setConfirmation] = useState('')

  const handleClose = () => {
    setConfirmation('')
    onClose()
  }

  const listQueryKey = trpc.teams.listApiKeys.queryOptions({
    teamSlug: team.slug,
  }).queryKey

  const deleteMutation = useMutation(
    trpc.teams.deleteApiKey.mutationOptions({
      onSuccess: () => {
        toast(defaultSuccessToast('API key has been deleted.'))
        handleClose()
        void queryClient.invalidateQueries({ queryKey: listQueryKey })
      },
      onError: (err) => {
        toast(defaultErrorToast(err.message || 'Failed to delete API key.'))
        handleClose()
      },
    })
  )

  if (!apiKey) return null

  const keyLabel = getApiKeyLabel(apiKey)
  const lastUsedAt = apiKey.lastUsed
  const lastUsedLabel = lastUsedAt
    ? `Last used: ${formatRelativeAgo(new Date(lastUsedAt))}`
    : null
  const confirmInputId = `delete-api-key-confirm-${apiKey.id}`
  const isConfirmed = matchesApiKeyDeleteConfirmation(confirmation, apiKey)

  return (
    <Dialog
      open={apiKey !== null}
      onOpenChange={(open) => !open && handleClose()}
    >
      <DialogContent hideClose className="gap-0 sm:max-w-[520px]">
        <DialogHeader className="text-left">
          <DialogTitle>{`Delete '${keyLabel}' key?`}</DialogTitle>
          <DialogDescription className="sr-only">
            Confirm deletion of this API key. This cannot be undone.
          </DialogDescription>
          {lastUsedLabel ? (
            <div className="mt-3 flex flex-col gap-3">
              <p className="text-fg-secondary font-sans text-sm">
                Deleting this key will immediately disable all associated
                applications
              </p>
              <p className="text-fg-tertiary font-sans text-sm">
                {lastUsedLabel}
              </p>
            </div>
          ) : (
            <p className="text-fg-secondary mt-2 font-sans text-sm">
              It was never used
            </p>
          )}
        </DialogHeader>

        <form
          className="mt-5 flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!isConfirmed || deleteMutation.isPending) return
            deleteMutation.mutate({
              teamSlug: team.slug,
              apiKeyId: apiKey.id,
            })
          }}
        >
          <Label htmlFor={confirmInputId} className="normal-case">
            {`Type `}
            <span className="text-fg font-medium">{keyLabel}</span>
            {` to confirm`}
          </Label>
          <Input
            id={confirmInputId}
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            placeholder={keyLabel}
            autoComplete="off"
            autoFocus
            data-1p-ignore
            data-form-type="other"
            disabled={deleteMutation.isPending}
            className="h-9 min-h-9 rounded-none border-stroke bg-bg font-sans text-sm normal-case"
          />

          <div className="mt-3 flex items-center justify-end gap-5">
            <DialogClose asChild>
              <Button
                type="button"
                variant="tertiary"
                disabled={deleteMutation.isPending}
                className="text-fg-tertiary font-sans normal-case hover:text-fg-tertiary focus:text-fg-tertiary"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              variant="error"
              loading={deleteMutation.isPending ? 'Deleting' : undefined}
              disabled={!isConfirmed || deleteMutation.isPending}
              className="gap-2 font-sans normal-case"
            >
              <RemoveIcon className="size-4" aria-hidden />
              Delete
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
