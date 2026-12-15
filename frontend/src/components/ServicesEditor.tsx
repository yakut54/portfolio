import { useState, type ChangeEvent } from 'react'
import Modal from './Modal'
import Button from '../ui/Button'
import FileInput from '../ui/FileInput'
import FormError from '../ui/FormError'
import Input from '../ui/Input'
import Textarea from '../ui/Textarea'
import type { Work } from '../types/work'
import type { ServiceCard, ServiceCategory } from '../types/service'
import { galleryPreview } from '../lib/workPreview'

const LABELS: Record<ServiceCategory, string> = {
  banner: 'Баннер',
  video: 'Видео',
  bot: 'Бот',
}

interface FormProps {
  card: ServiceCard
  /** What the site shows while this service has no image of its own. */
  fallbackImage: string | null
  onSave: (category: string, data: FormData) => Promise<ServiceCard>
}

// The image file name is fixed per service, so the URL carries the row's
// updated_at to bust the browser cache after every replacement.
const versionOf = (card: ServiceCard): string => (card.updated_at ? `?v=${encodeURIComponent(card.updated_at)}` : '')

function ServiceForm({ card, fallbackImage, onSave }: FormProps) {
  const [title, setTitle] = useState(card.title)
  const [text, setText] = useState(card.text)
  const [price, setPrice] = useState(card.price)
  const [linkText, setLinkText] = useState(card.link_text)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const ownImage = card.image_path ? `${card.image_path}${versionOf(card)}` : null
  const shownImage = ownImage ?? fallbackImage

  const applyCard = (next: ServiceCard) => {
    setTitle(next.title)
    setText(next.text)
    setPrice(next.price)
    setLinkText(next.link_text)
  }

  const edit = (set: (value: string) => void) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    set(e.target.value)
    setSaved(false)
  }

  const selectFile = (next: File | null) => {
    setFile(next)
    setSaved(false)
  }

  // The server keeps the previous value when a field arrives empty, which reads
  // as "my edit was ignored" — so an incomplete card is simply not sent.
  const incomplete = ![title, text, price, linkText].every((value) => value.trim())

  const submit = async () => {
    setBusy(true)
    setError(null)
    setSaved(false)
    try {
      const data = new FormData()
      data.set('title', title.trim())
      data.set('text', text.trim())
      data.set('price', price.trim())
      data.set('link_text', linkText.trim())
      if (file) data.set('file', file)
      // Resync from the saved row, not from the shared list: saving one card
      // must never reset unsaved text in the two others.
      applyCard(await onSave(card.category, data))
      setFile(null)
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
      {shownImage ? (
        <img
          className={`service-edit-preview${ownImage ? '' : ' service-edit-fallback'}`}
          src={shownImage}
          alt=""
        />
      ) : (
        <span className="service-edit-preview service-edit-preview-empty" aria-hidden="true">
          Нет картинки
        </span>
      )}
      <p className="service-edit-caption">
        {ownImage
          ? 'На сайте показана эта картинка.'
          : fallbackImage
            ? 'На сайте сейчас пример из галереи. Загрузите свою картинку, чтобы заменить его.'
            : 'Картинка не задана.'}
      </p>
      <div className="service-edit-file">
        <FileInput
          variant="button"
          label={ownImage ? 'Заменить картинку' : 'Загрузить картинку'}
          accept="image/*"
          file={file}
          onSelect={selectFile}
          disabled={busy}
        />
        <span className="service-edit-current">
          {file
            ? 'Новая картинка появится на сайте после сохранения.'
            : 'Картинка обрезается под рамку 16:10, как в превью выше.'}
        </span>
      </div>
      <Input value={title} onChange={edit(setTitle)} placeholder="Заголовок" maxLength={200} />
      <Textarea value={text} onChange={edit(setText)} placeholder="Описание" rows={3} maxLength={400} />
      <div className="service-edit-row">
        <Input value={price} onChange={edit(setPrice)} placeholder="Цена, например: от 500 ₽" maxLength={120} />
        <Input value={linkText} onChange={edit(setLinkText)} placeholder="Подпись ссылки" maxLength={100} />
      </div>
      <FormError error={error} />
      <div className="service-edit-actions">
        <Button type="button" variant="primary" disabled={busy || incomplete} onClick={submit}>
          {busy ? 'Сохраняю…' : 'Сохранить'}
        </Button>
        {saved && !busy && !error && <span className="service-edit-saved">Сохранено, на сайте уже обновлено</span>}
        {incomplete && !busy && <span className="service-edit-current">Заполните все четыре поля</span>}
      </div>
    </section>
  )
}

interface Props {
  services: ServiceCard[] | null
  works: Work[]
  loaded: boolean
  onSave: (category: string, data: FormData) => Promise<ServiceCard>
  onClose: () => void
}

export default function ServicesEditor({ services, works, loaded, onSave, onClose }: Props) {
  return (
    <Modal onClose={onClose}>
      <div className="services-editor">
        <h2>Услуги на главной странице</h2>
        <p className="services-editor-note">
          Три карточки в разделе «Услуги»: заголовок, описание, цена, подпись ссылки и картинка.
          У каждой карточки своя кнопка «Сохранить», изменения появляются на сайте сразу.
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
                <ServiceForm key={key} card={card} fallbackImage={galleryPreview(works, key)} onSave={onSave} />
              ) : (
                <section className="service-edit" key={key}>
                  <h3>{LABELS[key]}</h3>
                  <p className="services-editor-note">Сервер не вернул эту карточку. Обновите страницу и откройте редактор снова.</p>
                </section>
              )
            })}
          </div>
        )}
      </div>
    </Modal>
  )
}
