import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import Button from './Button'

interface Props {
  label: string
  file: File | null
  onSelect: (file: File | null) => void
  accept?: string
  variant?: 'dropzone' | 'button'
  disabled?: boolean
}

export default function FileInput({ label, file, onSelect, accept, variant = 'button', disabled = false }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  const open = () => {
    if (!disabled) inputRef.current?.click()
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => onSelect(e.target.files?.[0] ?? null)

  if (variant === 'dropzone') {
    return (
      <div
        className={`dropzone ${dragOver ? 'drag-over' : ''} ${disabled ? 'is-disabled' : ''}`}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        onClick={open}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            open()
          }
        }}
        onDragOver={(e: DragEvent) => {
          e.preventDefault()
          if (!disabled) setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e: DragEvent) => {
          e.preventDefault()
          setDragOver(false)
          if (disabled) return
          const f = e.dataTransfer.files?.[0]
          if (f) onSelect(f)
        }}
      >
        <input ref={inputRef} type="file" accept={accept} hidden onChange={handleChange} />
        {file ? <span className="dropzone-file">{file.name}</span> : <span>{label}</span>}
      </div>
    )
  }

  return (
    <div className="file-input">
      <input ref={inputRef} type="file" accept={accept} hidden onChange={handleChange} />
      <Button type="button" disabled={disabled} onClick={open}>
        {file ? file.name : label}
      </Button>
    </div>
  )
}
