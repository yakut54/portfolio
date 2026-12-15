import { useEffect, useState } from 'react'
import Modal from './Modal'
import Button from '../ui/Button'
import FileInput from '../ui/FileInput'
import FormError from '../ui/FormError'
import Input from '../ui/Input'
import Textarea from '../ui/Textarea'
import type { ServiceCard, ServiceCategory } from '../types/service'

const LABELS: Record<ServiceCategory, string> = {
  banner: 'Баннер',
  video: 'Видео',
  bot: 'Бот',
}

interface FormProps {
  card: ServiceCard
  onSave: (category: string, data: FormData) => Promise<void>
}

function ServiceForm({ card, onSave }: FormProps) {
  const [title, setTitle] = useState(card.title)
  const [text, setText] = useState(card.text)
  const [price, setPrice] = useState(card.price)
  const [linkText, setLinkText] = useState(card.linkText)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // The parent reloads services after a save — resync the fields and drop the staged file.
  useEffect(() => {
    setTitle(card.title)
    setText(card.text)
    setPrice(card.price)
    setLinkText(card.linkText)
    setFile(null)
  }, [card])

  const version = card.updatedAt ? `?v=${Date.parse(card.updatedAt)}` : ''
  const previewSrc = card.imagePath ? `${card.imagePath}${version}` : null

  const submit = async () => {
    setBusy(true)
    setError(null)
    setSaved(false)
    try {
      const data = new FormData()
      data.set('title', title)
      data.set('text', text)
      data.set('price', price)
      data.set('link_text', linkText)
      if (file) data.set('file', file)
      await onSave(card.category, data)
      setSaved(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка сохранения')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="service-edit">
      <h3>{LABELS[card.category]} — карточка услуги</h3>
      {previewSrc ? (
        <img className="service-edit-preview" src={previewSrc} alt="" />
      ) : (
        <span className="service-edit-preview service-edit-preview-empty" aria-hidden="true">
          Картинка не задана — показывается пример из галереи
        </span>
      )}
      <div className="service-edit-file">
        <FileInput
          variant="button"
          label="Заменить картинку"
          accept="image/*"
          file={file}
          onSelect={setFile}
          disabled={busy}
        />
        <span className="service-edit-current">
          {file ? 'новая картинка появится после сохранения' : previewSrc ? 'показана текущая картинка' : 'выберите файл'}
        </span>
      </div>
      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Заголовок" maxLength={200} />
      <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Описание" rows={3} maxLength={400} />
      <div className="service-edit-row">
        <Input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Цена, например: от 500 ₽" maxLength={120} />
        <Input value={linkText} onChange={(e) => setLinkText(e.target.value)} placeholder="Подпись ссылки" maxLength={100} />
      </div>
      <FormError error={error} />
      <div className="service-edit-actions">
        <Button type="button" variant="primary" disabled={busy} onClick={submit}>
          {busy ? 'Сохраняю…' : 'Сохранить'}
        </Button>
        {saved && !busy && !error && <span className="service-edit-saved">Сохранено</span>}
      </div>
    </section>
  )
}

interface Props {
  services: ServiceCard[] | null
  loaded: boolean
  onSave: (category: string, data: FormData) => Promise<void>
  onClose: () => void
}

export default function ServicesEditor({ services, loaded, onSave, onClose }: Props) {
  return (
    <Modal onClose={onClose}>
      <div className="services-editor">
        <h2>Услуги на главной странице</h2>
        <p className="services-editor-note">
          Три карточки в разделе «Услуги»: заголовок, описание, цена, подпись ссылки и картинка.
          Картинка обрезается под рамку 16:10. Изменения появляются на сайте сразу после сохранения.
        </p>
        {!loaded ? (
          <p className="services-editor-note">Загрузка…</p>
        ) : !services ? (
          <p className="services-editor-note">
            Не удалось загрузить данные. Проверьте, что бэкенд обновлён (эндпоинт /api/services), и откройте редактор снова.
          </p>
        ) : (
          <div className="services-editor-list">
            {(Object.keys(LABELS) as ServiceCategory[]).map((key) => {
              const card = services.find((s) => s.category === key)
              return card ? (
                <ServiceForm key={key} card={card} onSave={onSave} />
              ) : (
                <section className="service-edit" key={key}>
                  <h3>{LABELS[key]}</h3>
                  <p className="services-editor-note">
                    Данные не найдены — выполните миграцию таблицы site_services (SQL из отчёта).
                  </p>
                </section>
              )
            })}
          </div>
        )}
      </div>
    </Modal>
  )
}
