import { createLocalStore } from '@/lib/local-store'

const DATE_KEY = 'agentpath-timetable-date'

export type TimetableSession = {
  id: string
  name: string
  completed: boolean
}

export const timetableStore = createLocalStore<TimetableSession[]>(
  'agentpath-timetable-sessions',
  [],
  (value) => Array.isArray(value)
    ? value.filter((session): session is TimetableSession =>
      session !== null && typeof session === 'object' &&
      typeof session.id === 'string' &&
      typeof session.name === 'string' &&
      typeof session.completed === 'boolean',
    )
    : [],
)

let inMemoryDate: string | undefined

export function resetTimetableForToday() {
  const today = new Date().toDateString()
  let storedDate = inMemoryDate
  try {
    storedDate = localStorage.getItem(DATE_KEY) ?? storedDate
    localStorage.setItem(DATE_KEY, today)
  } catch {
    // Still support daily resets when storage is unavailable.
  }
  inMemoryDate = today
  if (storedDate !== today) {
    timetableStore.set((sessions) =>
      sessions.map((session) => ({ ...session, completed: false })),
    )
  }
}

export function saveTimetable(
  update: TimetableSession[] | ((previous: TimetableSession[]) => TimetableSession[]),
) {
  resetTimetableForToday()
  timetableStore.set(update)
}
