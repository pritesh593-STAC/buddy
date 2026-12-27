'use client'

import { Check, ChevronDown } from 'lucide-react'
import type { Module, Topic } from '@/lib/curriculum'
import ProgressBar from '@/components/ProgressBar'
import TopicItem from '@/components/TopicItem'

interface ModuleSectionProps {
  chapter: Module
  index: number
  completed: Set<string>
  topics: Topic[]
  open: boolean
  onToggle: () => void
  onToggleTopic: (id: string) => void
}

export default function ModuleSection({
  chapter, index, completed, topics, open, onToggle, onToggleTopic,
}: ModuleSectionProps) {
  const done = chapter.topics.filter((topic) => completed.has(topic.id)).length
  const total = chapter.topics.length
  const percentage = total ? Math.round(done / total * 100) : 0
  const isComplete = total > 0 && done === total

  return (
    <section className="chapter" data-open={open} data-complete={isComplete}>
      <h3>
        <button
          id={`heading-${chapter.id}`}
          className="chapter-heading"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`panel-${chapter.id}`}
        >
          <span className="chapter-number" aria-hidden="true">
            {isComplete ? <Check size={16} /> : String(index + 1).padStart(2, '0')}
          </span>
          <span className="chapter-info">
            <span className="chapter-title">{chapter.title}</span>
            <span className="chapter-description">
              {total} topics
              <span className="meta-dot">·</span>
              <span className={done > 0 ? 'chapter-status' : ''}>
                {isComplete ? 'Completed' : done > 0 ? 'In progress' : 'Not started'}
              </span>
            </span>
          </span>
          <span className="chapter-progress">
            <span className="chapter-count">{done}<span> / {total}</span></span>
            <ProgressBar value={percentage} label={`${chapter.title} progress`} />
          </span>
          <ChevronDown size={16} className="chapter-chevron" aria-hidden="true" />
        </button>
      </h3>
      <div
        id={`panel-${chapter.id}`}
        className="chapter-panel"
        aria-labelledby={`heading-${chapter.id}`}
        inert={!open}
        aria-hidden={!open}
      >
        <div className="chapter-panel-inner">
          <div className="topic-list">
            {topics.map((topic) => (
              <TopicItem
                key={topic.id}
                id={topic.id}
                title={topic.title}
                checked={completed.has(topic.id)}
                onToggle={onToggleTopic}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
