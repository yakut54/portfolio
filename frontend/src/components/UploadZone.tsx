import { useState } from 'react'
import type { Category } from '../types/work'
import WorkFormFields, { EMPTY_FIELDS, type WorkFields } from './WorkFormFields'
import Button from '../ui/Button'
import FormError from '../ui/FormError'
import FileInput from '../ui/FileInput'
import Icon from '../ui/Icon'

interface Props {
  category: Category
  onAdded: (form: FormData) => Promise<void>
}

export default function UploadZone({ category, onAdded }: Props) {
  const [open, setOpen] = useState(false)
  const [fields, setFields] = useState<WorkFields>({ ...EMPTY_FIELDS })
  const [file, setFile] = useState<File | null>(null)
  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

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
      <Button type="button" variant="bare" className="add-btn" onClick={() => setOpen(true)}>
        <Icon name="plus" />
        Добавить
      </Button>
    )
  }

  return (
    <div className="upload">
      <FileInput
        variant="dropzone"
        label="Перетащи файл сюда или нажми, чтобы выбрать"
        file={file}
        onSelect={setFile}
        disabled={busy}
      />

      <WorkFormFields category={category} value={fields} onChange={setFields} />

      {category === 'video' && (
        <div className="thumb-picker">
          <span>Превью (постер):</span>
          <FileInput variant="button" label="Выбрать" accept="image/*" file={thumbnail} onSelect={setThumbnail} disabled={busy} />
        </div>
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
