/**
 * A small LocalStorage store. String snapshots stay stable between reads;
 * the server snapshot keeps the first hydration render deterministic.
 */
export function createLocalStore<T>(
  key: string,
  initialValue: T,
  validate: (value: unknown) => T,
) {
  const listeners = new Set<() => void>()
  let memoryFallback: string | undefined

  function getSnapshot(): string | null {
    if (typeof window === 'undefined') return null
    if (memoryFallback !== undefined) return memoryFallback
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  }

  function decode(raw: string | null): T {
    if (raw === null) return initialValue
    try {
      return validate(JSON.parse(raw))
    } catch {
      // Older preferences were stored as plain strings rather than JSON.
      return validate(raw)
    }
  }

  function get(): T {
    return decode(getSnapshot())
  }

  function set(value: T | ((previous: T) => T)) {
    const next = typeof value === 'function'
      ? (value as (previous: T) => T)(get())
      : value
    const raw = JSON.stringify(next)
    try {
      window.localStorage.setItem(key, raw)
      memoryFallback = undefined
    } catch {
      // Keep the checklist usable if browser storage is unavailable.
      memoryFallback = raw
    }
    listeners.forEach((listener) => listener())
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) {
        memoryFallback = undefined
        listener()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  }

  return { get, set, decode, subscribe, getSnapshot, getServerSnapshot: () => null }
}
