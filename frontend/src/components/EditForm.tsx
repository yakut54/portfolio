import { useState } from 'react'
import type { Work, WorkUpdate } from '../types/work'
import Modal from './Modal'
import WorkFormFields, { type WorkFields } from './WorkFormFields'
import Button from '../ui/Button'
import FormError from '../ui/FormError'

interface Props {
  work: Work
  onClose: () => void
  onSave: (id: number, patch: WorkUpdate) => Promise<void>
}

export default function EditForm({ work, onClose, onSave }: Props) {
  const [fields, setFields] = useState<WorkFields>({
    title: work.title,
    price: work.price ?? '',
    description: work.description ?? '',
    bot_link: work.bot_link ?? '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    if (!fields.title.trim()) {
      setError('Название не может быть пустым')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await onSave(work.id, {
        title: fields.title.trim(),
        description: fields.description.trim() || null,
        price: fields.price.trim() || null,
        bot_link: fields.bot_link.trim() || null,
      })
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка')
      setBusy(false)
    }
  }

  return (
    <Modal onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <h2>Изменить</h2>
        <WorkFormFields category={work.category} value={fields} onChange={setFields} />
        <FormError error={error} />
        <div className="form-actions">
          <Button type="button" onClick={onClose} disabled={busy}>
            Отмена
          </Button>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? 'Сохраняю…' : 'Сохранить'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
