export type ServiceCategory = 'banner' | 'video' | 'bot'

/** Mirrors GET/PUT /api/services field for field, snake_case like the works API. */
export interface ServiceCard {
  category: ServiceCategory
  title: string
  text: string
  price: string
  link_text: string
  image_path: string | null
  updated_at: string
}
