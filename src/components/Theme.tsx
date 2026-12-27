'use client'

import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { createLocalStore } from '@/lib/local-store'
import { useLocalStore } from '@/hooks/useLocalStore'

type Theme = 'light' | 'dark'

const themeStore = createLocalStore<Theme>(
  'agentpath-theme',
  'dark',
  (value) => value === 'light' ? 'light' : 'dark',
)

const ThemeContext = createContext({
  theme: 'dark' as Theme,
  toggleTheme: () => {},
})

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useLocalStore(themeStore)

  useEffect(() => {
    // Read the stored value, rather than overwriting the pre-paint theme
    // with the server snapshot during hydration.
    document.documentElement.dataset.theme = themeStore.get()
  }, [theme])

  function toggleTheme() {
    setTheme((previous) => previous === 'dark' ? 'light' : 'dark')
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
