export type Category = 'banner' | 'video' | 'bot'

export interface Work {
  id: number
  category: Category
  title: string
  description: string | null
  price: string | null
  file_path: string
  thumbnail_path: string | null
  preview_path: string | null
  width: number | null
  height: number | null
  bot_link: string | null
  sort_order: number
  views: number
  created_at: string
}

export interface WorkUpdate {
  title?: string
  description?: string | null
  price?: string | null
  bot_link?: string | null
}

export const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'banner', label: 'Баннеры' },
  { key: 'video', label: 'Видео' },
  { key: 'bot', label: 'Боты' },
]
