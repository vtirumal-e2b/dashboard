'use client'

import type { ReactNode } from 'react'
import { Button } from '@/ui/primitives/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/ui/primitives/dialog'
import { RemoveIcon, WarningIcon } from '@/ui/primitives/icons'

interface RemoveMemberDialogProps {
  isRemoving: boolean
  memberEmail: string
  memberName?: string
  onRemove: () => void
  open: boolean
  setOpen: (v: boolean) => void
  teamName?: string | null
  trigger: ReactNode
}

export const RemoveMemberDialog = ({
  isRemoving,
  memberEmail,
  memberName,
  onRemove,
  open,
  setOpen,
  teamName,
  trigger,
}: RemoveMemberDialogProps) => {
  const shortMemberName = memberName?.trim().split(/\s+/)[0] || memberEmail
  const fullMemberName = memberName ?? memberEmail
  const teamLabel = teamName || 'this team'

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent hideClose>
        <DialogHeader className="flex-row items-center gap-3 text-left">
          <div className="bg-accent-error-bg text-accent-error-highlight flex size-9 shrink-0 items-center justify-center rounded-full">
            <WarningIcon className="size-4" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <DialogTitle>Remove {shortMemberName}?</DialogTitle>
            <DialogDescription className="prose-body">
              <span className="text-fg">{fullMemberName}</span> will be removed
              from {teamLabel}. This action cannot be undone.
            </DialogDescription>
          </div>
        </DialogHeader>
        <DialogFooter className="mt-2">
          <DialogClose asChild>
            <Button
              className="font-sans normal-case text-fg-tertiary hover:text-fg-tertiary focus:text-fg-tertiary"
              disabled={isRemoving}
              type="button"
              variant="tertiary"
            >
              Cancel
            </Button>
          </DialogClose>
          <Button
            className="font-sans normal-case"
            loading={isRemoving ? 'Removing...' : undefined}
            onClick={onRemove}
            type="button"
            variant="error"
          >
            <RemoveIcon className="size-4" />
            Remove
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
