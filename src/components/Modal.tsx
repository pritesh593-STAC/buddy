'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'

interface ModalProps {
  labelId: string
  onClose: () => void
  children: ReactNode
  className?: string
}

export default function Modal({ labelId, onClose, children, className = '' }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialog?.showModal()
    return () => {
      // Close before React removes the dialog so focus can return to its trigger.
      dialog?.close()
      opener?.focus({ preventScroll: true })
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      aria-labelledby={labelId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div>{children}</div>
    </dialog>
  )
}
