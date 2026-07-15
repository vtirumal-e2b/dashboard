'use client'

import { KeyIcon } from '@/ui/primitives/icons'

export const ApiKeysEmpty = () => {
  return (
    <div className="h-[35svh] w-full flex flex-col items-center justify-center gap-2 text-center px-4">
      <KeyIcon className="size-6 text-fg-tertiary" />
      <div className="flex flex-col gap-1">
        <p className="prose-body-highlight text-fg">No API keys yet</p>
        <p className="prose-body text-fg-tertiary max-w-80 text-balance">
          API keys authenticate requests from your team&apos;s applications.
          Create one to get started.
        </p>
      </div>
    </div>
  )
}
