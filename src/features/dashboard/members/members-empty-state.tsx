'use client'

import { PersonsIcon } from '@/ui/primitives/icons'
import { TableCell, TableRow } from '@/ui/primitives/table'
import { AddMemberDialog } from './add-member-dialog'

export const MembersEmptyState = () => (
  <TableRow className="hover:bg-transparent">
    <TableCell className="py-12" colSpan={3}>
      <div className="flex w-full flex-col items-center justify-center gap-4 text-center">
        <PersonsIcon aria-hidden className="text-fg-tertiary size-6" />
        <div className="flex flex-col gap-1">
          <p className="prose-body-highlight text-fg">No team members yet</p>
          <p className="prose-body text-fg-tertiary max-w-80 text-balance">
            Invite people to your team to collaborate on sandboxes, templates,
            and usage.
          </p>
        </div>
        <AddMemberDialog />
      </div>
    </TableCell>
  </TableRow>
)
