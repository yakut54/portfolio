export type ServiceCategory = 'banner' | 'video' | 'bot'

export interface ServiceCard {
  category: ServiceCategory
  title: string
  text: string
  price: string
  linkText: string
  imagePath: string | null
  updatedAt: string
}
