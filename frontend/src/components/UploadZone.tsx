import { useRef, useState } from 'react'
import type { Category } from '../types/work'

interface Props {
  category: Category
  onAdded: (form: FormData) => Promise<void>
}

export default function UploadZone({ category, onAdded }: Props) {
  const [open, setOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [botLink, setBotLink] = useState('')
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
      form.append('title', title.trim() || file.name)
      if (description.trim()) form.append('description', description.trim())
      if (price.trim()) form.append('price', price.trim())
      if (botLink.trim()) form.append('bot_link', botLink.trim())
      form.append('file', file)
      if (thumbnail) form.append('thumbnail', thumbnail)
      await onAdded(form)
      setOpen(false)
      setFile(null)
      setThumbnail(null)
      setTitle('')
      setDescription('')
      setPrice('')
      setBotLink('')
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
        {file ? (
          <span className="dropzone-file">{file.name}</span>
        ) : (
          <span>Перетащи файл сюда или нажми, чтобы выбрать</span>
        )}
      </div>

      <div className="upload-fields">
        <input placeholder="Название" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input placeholder="Цена (например: от 300 ₽)" value={price} onChange={(e) => setPrice(e.target.value)} />
        <textarea
          placeholder="Описание"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
        />
        {category === 'bot' && (
          <input
            placeholder="Ссылка на бота (https://…)"
            value={botLink}
            onChange={(e) => setBotLink(e.target.value)}
          />
        )}
        {category === 'video' && (
          <label className="thumb-picker">
            Превью (постер):
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setThumbnail(e.target.files?.[0] ?? null)}
            />
          </label>
        )}
      </div>

      {error && <div className="upload-error">{error}</div>}

      <div className="upload-actions">
        <button className="btn" onClick={() => setOpen(false)} disabled={busy}>
          Отмена
        </button>
        <button className="btn btn-primary" onClick={submit} disabled={busy}>
          {busy ? 'Загружаю…' : 'Добавить'}
        </button>
      </div>
    </div>
  )
}
