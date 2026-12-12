import { useRef, useState } from 'react'
import type { Category } from '../types/work'
import WorkFormFields, { EMPTY_FIELDS, type WorkFields } from './WorkFormFields'
import Button from '../ui/Button'
import FormError from '../ui/FormError'

interface Props {
  category: Category
  onAdded: (form: FormData) => Promise<void>
}

export default function UploadZone({ category, onAdded }: Props) {
  const [open, setOpen] = useState(false)
  const [fields, setFields] = useState<WorkFields>({ ...EMPTY_FIELDS })
  const [file, setFile] = useState<File | null>(null)
  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const submit = async () => {
    if (!file) {
      setError('Сначала выбери файл')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const form = new FormData()
      form.append('category', category)
      form.append('title', fields.title.trim() || file.name)
      if (fields.description.trim()) form.append('description', fields.description.trim())
      if (fields.price.trim()) form.append('price', fields.price.trim())
      if (fields.bot_link.trim()) form.append('bot_link', fields.bot_link.trim())
      form.append('file', file)
      if (thumbnail) form.append('thumbnail', thumbnail)
      await onAdded(form)
      setOpen(false)
      setFields({ ...EMPTY_FIELDS })
      setFile(null)
      setThumbnail(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка загрузки')
    } finally {
      setBusy(false)
    }
  }

  if (!open) {
    return (
      <button className="add-btn" onClick={() => setOpen(true)}>
        + Добавить
      </button>
    )
  }

  return (
    <div className="upload">
      <div
        className={`dropzone ${dragOver ? 'drag-over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          const f = e.dataTransfer.files?.[0]
          if (f) setFile(f)
        }}
      >
        <input
          ref={inputRef}
          type="file"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) setFile(f)
          }}
        />
        {file ? <span className="dropzone-file">{file.name}</span> : <span>Перетащи файл сюда или нажми, чтобы выбрать</span>}
      </div>

      <WorkFormFields category={category} value={fields} onChange={setFields} />

      {category === 'video' && (
        <label className="thumb-picker">
          Превью (постер):
          <input type="file" accept="image/*" onChange={(e) => setThumbnail(e.target.files?.[0] ?? null)} />
        </label>
      )}

      <FormError error={error} />

      <div className="form-actions">
        <Button type="button" onClick={() => setOpen(false)} disabled={busy}>
          Отмена
        </Button>
        <Button type="button" variant="primary" onClick={submit} disabled={busy}>
          {busy ? 'Загружаю…' : 'Добавить'}
        </Button>
      </div>
    </div>
  )
}
