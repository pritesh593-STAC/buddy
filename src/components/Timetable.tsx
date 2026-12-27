'use client'

import { useState, type FormEvent } from 'react'
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import type { TimetableSession } from '@/lib/timetable'
import CircleCheckbox from '@/components/CircleCheckbox'

interface TimetableProps {
  sessions: TimetableSession[]
  onChange: (update: TimetableSession[] | ((previous: TimetableSession[]) => TimetableSession[])) => void
}

export default function Timetable({ sessions, onChange }: TimetableProps) {
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  function addSession(event: FormEvent) {
    event.preventDefault()
    const name = newName.trim()
    if (!name) return
    onChange((previous) => [...previous, { id: crypto.randomUUID(), name, completed: false }])
    setNewName('')
  }

  function saveEdit(event: FormEvent) {
    event.preventDefault()
    const name = editName.trim()
    if (!name) return
    onChange((previous) => previous.map((session) =>
      session.id === editingId ? { ...session, name } : session,
    ))
    setEditingId(null)
  }

  return (
    <div className="timetable-content">
      <p className="timetable-hint">A little structure, at your own pace. Checkmarks reset each day.</p>
      {sessions.map((session) => (
        <div className="session-row" key={session.id} data-completed={session.completed}>
          <CircleCheckbox
            id={`session-${session.id}`}
            checked={session.completed}
            label={`Complete ${session.name}`}
            onChange={() => onChange((previous) => previous.map((item) =>
              item.id === session.id ? { ...item, completed: !item.completed } : item,
            ))}
          />
          {editingId === session.id ? (
            <form className="session-edit" onSubmit={saveEdit}>
              <input
                autoFocus
                className="text-input"
                aria-label="Session name"
                value={editName}
                onChange={(event) => setEditName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setEditingId(null)
                }}
              />
              <button type="submit" className="icon-button" aria-label="Save session name" disabled={!editName.trim()}>
                <Check size={16} />
              </button>
              <button type="button" className="icon-button" aria-label="Cancel editing" onClick={() => setEditingId(null)}>
                <X size={16} />
              </button>
            </form>
          ) : (
            <>
              <label className="session-name" htmlFor={`session-${session.id}`}>{session.name}</label>
              <button
                className="icon-button"
                aria-label={`Edit ${session.name}`}
                onClick={() => {
                  setEditingId(session.id)
                  setEditName(session.name)
                }}
              >
                <Pencil size={14} />
              </button>
              <button
                className="icon-button"
                aria-label={`Delete ${session.name}`}
                onClick={() => onChange((previous) => previous.filter((item) => item.id !== session.id))}
              >
                <Trash2 size={14} />
              </button>
            </>
          )}
        </div>
      ))}
      <form className="add-session" onSubmit={addSession}>
        <input
          className="text-input"
          aria-label="New session name"
          placeholder="Add a learning session…"
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
        />
        <button className="secondary-button" type="submit" disabled={!newName.trim()}>
          <Plus size={15} aria-hidden="true" /> Add session
        </button>
      </form>
    </div>
  )
}
