'use client'

import { useEffect } from 'react'
import { useLocalStore } from '@/hooks/useLocalStore'
import { resetTimetableForToday, saveTimetable, timetableStore } from '@/lib/timetable'

export function useTimetable() {
  const [sessions] = useLocalStore(timetableStore)

  useEffect(() => {
    let midnightTimer: ReturnType<typeof setTimeout>
    function refreshDay() {
      resetTimetableForToday()
      clearTimeout(midnightTimer)
      const now = new Date()
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      midnightTimer = setTimeout(refreshDay, midnight.getTime() - now.getTime() + 100)
    }
    refreshDay()
    window.addEventListener('focus', refreshDay)
    document.addEventListener('visibilitychange', refreshDay)
    return () => {
      clearTimeout(midnightTimer)
      window.removeEventListener('focus', refreshDay)
      document.removeEventListener('visibilitychange', refreshDay)
    }
  }, [])

  return [sessions, saveTimetable] as const
}
