import { createLocalStore } from '@/lib/local-store'

export const completedStore = createLocalStore<string[]>(
  'agentpath-completed',
  [],
  (value) => {
    if (!Array.isArray(value)) return []
    // Older UI versions mistakenly saved DOM IDs with a "topic-" prefix.
    // Recover those completions and retain unknown IDs for curriculum updates.
    const ids = value
      .filter((id): id is string => typeof id === 'string')
      .map((id) => id.replace(/^topic-(?=module-\d+-)/, ''))
    return [...new Set(ids)]
  },
)
