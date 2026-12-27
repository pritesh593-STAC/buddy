'use client'

import CircleCheckbox from '@/components/CircleCheckbox'

interface TopicItemProps {
  id: string
  title: string
  checked: boolean
  onToggle: (id: string) => void
}

export default function TopicItem({ id, title, checked, onToggle }: TopicItemProps) {
  return (
    <label htmlFor={`topic-${id}`} className="topic-row" data-completed={checked}>
      <CircleCheckbox
        id={`topic-${id}`}
        checked={checked}
        onChange={() => onToggle(id)}
        label={title}
      />
      <span className="topic-title">{title}</span>
    </label>
  )
}
