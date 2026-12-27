'use client'

import { useState } from 'react'
import { ArrowUpRight, Check, Search, X } from 'lucide-react'
import { CURRICULUM } from '@/lib/curriculum'
import Modal from '@/components/Modal'

interface SearchDialogProps {
  completed: Set<string>
  onSelect: (chapterId: string, topicId: string) => void
  onClose: () => void
}

const allTopics = CURRICULUM.flatMap((chapter) =>
  chapter.topics.map((topic) => ({ ...topic, chapterId: chapter.id, chapterTitle: chapter.title })),
)

export default function SearchDialog({ completed, onSelect, onClose }: SearchDialogProps) {
  const [query, setQuery] = useState('')
  const search = query.trim().toLowerCase()
  const results = search ? allTopics.filter((topic) =>
    `${topic.title} ${topic.chapterTitle}`.toLowerCase().includes(search),
  ) : []

  return (
    <Modal labelId="search-title" onClose={onClose} className="search-modal">
      <h2 id="search-title" className="sr-only">Search the curriculum</h2>
      <div className="search-input-row">
        <Search size={18} aria-hidden="true" />
        <input
          autoFocus
          aria-label="Search learning topics"
          placeholder="Search the curriculum…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button className="icon-button" onClick={onClose} aria-label="Close search">
          <X size={17} />
        </button>
      </div>
      <div className="search-results">
        {!search ? (
          <div className="search-empty">
            <Search size={22} aria-hidden="true" />
            <p>What do you want to learn?</p>
            <span>Search across all {allTopics.length} topics in your roadmap.</span>
          </div>
        ) : results.length === 0 ? (
          <div className="search-empty">
            <p>No topics found</p>
            <span>Try a different topic or chapter name.</span>
          </div>
        ) : (
          results.map((topic) => (
            <button
              key={topic.id}
              className="search-result"
              onClick={() => onSelect(topic.chapterId, topic.id)}
            >
              <span className="search-result-state" data-completed={completed.has(topic.id)}>
                {completed.has(topic.id) ? <Check size={12} /> : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block">{topic.title}</span>
                <span className="search-result-chapter">{topic.chapterTitle}</span>
              </span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          ))
        )}
      </div>
      <div className="search-footer">
        <span aria-live="polite">{search ? `${results.length} matching topics` : 'Your next topic is a search away.'}</span>
        <span><kbd>esc</kbd> to close</span>
      </div>
    </Modal>
  )
}
