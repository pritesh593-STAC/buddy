'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, ListChecks, Moon, Search, Sun } from 'lucide-react'
import { CURRICULUM } from '@/lib/curriculum'
import { completedStore } from '@/lib/storage'
import { useLocalStore } from '@/hooks/useLocalStore'
import { useTimetable } from '@/hooks/useTimetable'
import { useTheme } from '@/components/Theme'
import Modal from '@/components/Modal'
import ModuleSection from '@/components/ModuleSection'
import ProgressBar from '@/components/ProgressBar'
import SearchDialog from '@/components/SearchDialog'
import Timetable from '@/components/Timetable'

type Filter = 'all' | 'incomplete' | 'completed'
const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All chapters' },
  { id: 'incomplete', label: 'Incomplete' },
  { id: 'completed', label: 'Completed' },
]
const totalTopics = CURRICULUM.reduce((sum, chapter) => sum + chapter.topics.length, 0)

export default function Page() {
  const { theme, toggleTheme } = useTheme()
  const [completedIds, setCompletedIds] = useLocalStore(completedStore)
  const completed = useMemo(() => new Set(completedIds), [completedIds])
  const [sessions, setSessions] = useTimetable()
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [filter, setFilter] = useState<Filter>('all')
  const [searchOpen, setSearchOpen] = useState(false)
  const [timetableOpen, setTimetableOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [focusTopic, setFocusTopic] = useState<string | null>(null)

  const stats = CURRICULUM.map((chapter) => ({
    ...chapter,
    done: chapter.topics.filter((topic) => completed.has(topic.id)).length,
  }))
  const done = stats.reduce((sum, chapter) => sum + chapter.done, 0)
  const percent = Math.round(done / totalTopics * 1000) / 10
  const finishedChapters = stats.filter((chapter) => chapter.done === chapter.topics.length).length
  const nextChapter = CURRICULUM.find((chapter) => chapter.topics.some((topic) => !completed.has(topic.id)))
  const nextTopic = nextChapter?.topics.find((topic) => !completed.has(topic.id))
  const visibleChapters = stats.map((chapter, index) => ({
    ...chapter,
    index,
    visibleTopics: chapter.topics.filter((topic) =>
      filter === 'all' || (filter === 'completed' ? completed.has(topic.id) : !completed.has(topic.id)),
    ),
  })).filter((chapter) => chapter.visibleTopics.length > 0)

  const toggleTopic = useCallback((id: string) => {
    setCompletedIds((previous) => previous.includes(id)
      ? previous.filter((item) => item !== id)
      : [...previous, id],
    )
  }, [setCompletedIds])

  function toggleModule(id: string) {
    setExpanded((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function selectFilter(value: Filter) {
    setFilter(value)
    if (value !== 'all') setExpanded(new Set(CURRICULUM.map((chapter) => chapter.id)))
  }

  function revealTopic(chapterId: string, topicId: string) {
    setSearchOpen(false)
    setFilter('all')
    setExpanded((previous) => new Set([...previous, chapterId]))
    setFocusTopic(topicId)
  }

  useEffect(() => {
    if (!focusTopic) return
    // Wait for the short accordion transition before positioning a deep topic.
    const timer = setTimeout(() => {
      const input = document.getElementById(`topic-${focusTopic}`)
      input?.focus({ preventScroll: true })
      input?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'center',
      })
    }, 220)
    return () => clearTimeout(timer)
  }, [focusTopic, expanded])

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen((previous) => !previous)
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  return (
    <div className="site-shell">
      <a className="skip-link" href="#curriculum">Skip to curriculum</a>
      <header className="site-header">
        <div className="header-inner">
          <a href="#" className="brand" aria-label="AI Coding Journey home">
            <span className="brand-mark"><ArrowUpRight size={21} strokeWidth={2.3} /></span>
            <span>AI Coding Journey<span className="brand-period">.</span></span>
          </a>
          <span className="header-divider" aria-hidden="true">/</span>
          <span className="header-label">Learn</span>
          <div className="header-actions">
            <span className="personal-label">Your personal learning space</span>
            <button className="icon-button" aria-label="Search topics" title="Search topics (Ctrl+K)" onClick={() => setSearchOpen(true)}>
              <Search size={18} />
            </button>
            <button
              className="icon-button"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={toggleTheme}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      <main className="content-container">
        <section className="course-intro" aria-labelledby="course-title">
          <div className="eyebrow"><span className="eyebrow-line" /> THE DEVELOPER ROADMAP</div>
          <h1 id="course-title">Your next chapter.<br /><span>AI engineering.</span></h1>
          <p className="intro-description">
            From full-stack developer to building intelligent agents.{' '}<br className="desktop-break" />
            A clear path forward, one topic at a time.
          </p>
          <div className="course-meta">
            <span><BookOpen size={14} /> {CURRICULUM.length} chapters</span>
            <span className="meta-dot">·</span>
            <span>{totalTopics} topics</span>
            <span className="meta-dot">·</span>
            <span>Self-paced</span>
          </div>
        </section>

        <section className="progress-overview" aria-label="Your learning progress">
          <div className="progress-main">
            <div className="progress-percentage">
              <span className="progress-label">YOUR PROGRESS</span>
              <span className="percentage-number">{percent}<span>%</span></span>
            </div>
            <div className="progress-detail">
              <div className="progress-caption">
                <span><strong>{done}</strong> of {totalTopics} topics completed</span>
                <span className="remaining-count">{totalTopics - done} remaining</span>
              </div>
              <ProgressBar value={percent} />
              <span className="progress-subtitle">{finishedChapters} of {CURRICULUM.length} chapters complete</span>
            </div>
            <button
              className="primary-button continue-button"
              disabled={!nextTopic}
              onClick={() => {
                if (nextChapter && nextTopic) revealTopic(nextChapter.id, nextTopic.id)
              }}
            >
              {nextTopic ? 'Continue learning' : 'All topics complete'}
              {nextTopic ? <ArrowRight size={16} /> : <Check size={16} />}
            </button>
          </div>
          <div className="up-next">
            <span className="status-dot" />
            <span>{nextTopic ? 'Up next' : 'All done'}</span>
            <span className="up-next-divider">/</span>
            <span className="up-next-title">{nextTopic?.title ?? 'Every topic in your roadmap is complete.'}</span>
            {nextChapter && <span className="up-next-chapter">Chapter {String(CURRICULUM.indexOf(nextChapter) + 1).padStart(2, '0')}</span>}
          </div>
        </section>

        <section className="curriculum-section" id="curriculum" aria-labelledby="curriculum-title">
          <div className="section-heading">
            <div>
              <h2 id="curriculum-title">The curriculum</h2>
              <p>Start anywhere. Make it your own.</p>
            </div>
            <span className="chapter-total">{CURRICULUM.length} chapters</span>
          </div>
          <div className="curriculum-toolbar">
            <div className="filter-tabs" role="group" aria-label="Filter topics">
              {filters.map((item) => (
                <button
                  key={item.id}
                  className="filter-tab"
                  aria-pressed={filter === item.id}
                  onClick={() => selectFilter(item.id)}
                >
                  {item.label}
                  {item.id === 'completed' && done > 0 && <span className="filter-count">{done}</span>}
                </button>
              ))}
            </div>
            <span className="toolbar-caption">Learn. Build. Check it off.</span>
          </div>
          <div className="chapter-list">
            {visibleChapters.length ? visibleChapters.map((chapter) => (
              <ModuleSection
                key={chapter.id}
                chapter={chapter}
                index={chapter.index}
                topics={chapter.visibleTopics}
                completed={completed}
                open={expanded.has(chapter.id)}
                onToggle={() => toggleModule(chapter.id)}
                onToggleTopic={toggleTopic}
              />
            )) : (
              <div className="empty-state">
                <ListChecks size={25} aria-hidden="true" />
                <h3>{filter === 'completed' ? 'Your first checkmark starts here.' : 'All topics are complete.'}</h3>
                <p>{filter === 'completed' ? 'Completed topics will appear as you work through your roadmap.' : 'You can revisit any chapter whenever you like.'}</p>
                <button className="text-button" onClick={() => selectFilter('all')}>View all chapters <ArrowRight size={14} /></button>
              </div>
            )}
          </div>
        </section>

        <section className="timetable-section">
          <h2>
            <button className="timetable-heading" aria-expanded={timetableOpen} aria-controls="timetable-panel" onClick={() => setTimetableOpen(!timetableOpen)}>
              <ListChecks size={19} aria-hidden="true" />
              <span>Daily timetable<span className="timetable-subtitle">A simple plan for today</span></span>
              <span className="session-count">{sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}</span>
              <ChevronDown size={16} className={timetableOpen ? 'rotate-180' : ''} />
            </button>
          </h2>
          <div id="timetable-panel" hidden={!timetableOpen}>
            {timetableOpen && <Timetable sessions={sessions} onChange={setSessions} />}
          </div>
        </section>
        <footer className="page-footer">
          <span><span className="saved-dot" /> Progress saved on this device</span>
          <button className="reset-button" onClick={() => setResetOpen(true)} disabled={done === 0}>Reset progress</button>
        </footer>
      </main>

      {searchOpen && <SearchDialog completed={completed} onSelect={revealTopic} onClose={() => setSearchOpen(false)} />}
      {resetOpen && (
        <Modal labelId="reset-title" onClose={() => setResetOpen(false)} className="reset-modal">
          <div className="reset-content">
            <h2 id="reset-title">Reset your learning progress?</h2>
            <p>All completed topic checkmarks will be cleared. Your timetable will stay as it is.</p>
            <div className="dialog-actions">
              <button className="secondary-button" autoFocus onClick={() => setResetOpen(false)}>Cancel</button>
              <button className="primary-button" onClick={() => {
                setCompletedIds([])
                setResetOpen(false)
              }}>Reset progress</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
