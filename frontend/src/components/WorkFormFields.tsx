import type { Category } from '../types/work'
import Input from '../ui/Input'
import Textarea from '../ui/Textarea'

export interface WorkFields {
  title: string
  price: string
  description: string
  bot_link: string
}

export const EMPTY_FIELDS: WorkFields = { title: '', price: '', description: '', bot_link: '' }

interface Props {
  category: Category
  value: WorkFields
  onChange: (value: WorkFields) => void
}

export default function WorkFormFields({ category, value, onChange }: Props) {
  const set = (patch: Partial<WorkFields>) => onChange({ ...value, ...patch })

  return (
    <div className="form-fields">
      <Input placeholder="Название" value={value.title} onChange={(e) => set({ title: e.target.value })} />
      <Input placeholder="Цена (например: от 300 ₽)" value={value.price} onChange={(e) => set({ price: e.target.value })} />
      <Textarea placeholder="Описание" value={value.description} onChange={(e) => set({ description: e.target.value })} rows={2} />
      {category === 'bot' && (
        <Input placeholder="Ссылка на бота (https://…)" value={value.bot_link} onChange={(e) => set({ bot_link: e.target.value })} />
      )}
    </div>
  )
}
