'use client'

import { Check } from 'lucide-react'

interface CircleCheckboxProps {
  id: string
  checked: boolean
  onChange: () => void
  label: string
}

export default function CircleCheckbox({ id, checked, onChange, label }: CircleCheckboxProps) {
  return (
    <span className="circle-checkbox">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-label={label}
      />
      <span className="checkbox-visual" aria-hidden="true">
        <Check size={12} strokeWidth={2.5} />
      </span>
    </span>
  )
}
