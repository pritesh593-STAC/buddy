'use client'

import { useMemo, useSyncExternalStore } from 'react'
import type { createLocalStore } from '@/lib/local-store'

export function useLocalStore<T>(store: ReturnType<typeof createLocalStore<T>>) {
  const raw = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  )
  const value = useMemo(() => store.decode(raw), [raw, store])
  return [value, store.set] as const
}
