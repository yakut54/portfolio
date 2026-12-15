import type { Category, Work } from '../types/work'

/** Best available preview of the first work in a category (the order set in the admin). */
export function galleryPreview(works: Work[], category: Category): string | null {
  const work = works.find((item) => item.category === category)
  return work ? work.preview_path ?? work.thumbnail_path ?? work.file_path : null
}
