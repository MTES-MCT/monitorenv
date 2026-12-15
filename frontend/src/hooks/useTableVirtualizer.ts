import { useVirtualizer } from '@tanstack/react-virtual'
import { useCallback, type RefObject } from 'react'

type UseTableVirtualizerProps = {
  estimateSize: number
  overscan?: number
  ref: RefObject<HTMLDivElement | null>
  rows: any[]
}

export function useTableVirtualizer({ estimateSize, ref, rows }: UseTableVirtualizerProps) {
  return useVirtualizer({
    count: rows.length,
    estimateSize: () => estimateSize,
    getItemKey: useCallback((index: number) => `${rows[index]?.id}`, [rows]),
    getScrollElement: () => ref.current,
    measureElement: typeof window !== 'undefined' ? element => element?.getBoundingClientRect().height : undefined,
    overscan: 5,
    scrollPaddingEnd: 40,
    scrollPaddingStart: 40
  })
}
