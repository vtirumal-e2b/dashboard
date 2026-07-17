import { useCallback, useRef } from 'react'
import { useSandboxListTableStore } from '@/features/dashboard/sandboxes/list/stores/table-store'
import useKeydown from '@/lib/hooks/use-keydown'
import { DebouncedInput } from '@/ui/primitives/input'
import { Kbd } from '@/ui/primitives/kbd'

interface SearchInputProps {
  noResults?: boolean
}

export const SearchInput = ({ noResults = false }: SearchInputProps) => {
  const globalFilter = useSandboxListTableStore((state) => state.globalFilter)
  const setGlobalFilter = useSandboxListTableStore(
    (state) => state.setGlobalFilter
  )
  const inputRef = useRef<HTMLInputElement>(null)
  const handleGlobalFilterChange = useCallback(
    (value: string | number) => {
      setGlobalFilter(String(value))
    },
    [setGlobalFilter]
  )

  useKeydown((e) => {
    if (e.key === '/') {
      e.preventDefault()
      inputRef.current?.focus()
      return true
    }
  })

  return (
    <div className="w-full sm:w-[280px]">
      <div className="relative w-full">
        <DebouncedInput
          value={globalFilter}
          onChange={handleGlobalFilterChange}
          placeholder="Search by ID"
          className="h-9 w-full pr-14"
          debounce={500}
          ref={inputRef}
        />
        <Kbd
          keys={['/']}
          className="absolute top-1/2 right-2 -translate-y-1/2"
        />
      </div>
      {noResults && Boolean(globalFilter) && (
        <p className="prose-body mt-1.5 text-fg-tertiary">No results found</p>
      )}
    </div>
  )
}
