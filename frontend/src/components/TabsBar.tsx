import { CATEGORIES, type Category } from '../types/work'

interface Props {
  active: Category
  counts: Record<Category, number>
  onChange: (c: Category) => void
}

export default function TabsBar({ active, counts, onChange }: Props) {
  return (
    <nav className="tabs">
      {CATEGORIES.map((c) => (
        <button
          key={c.key}
          className={`tab ${active === c.key ? 'active' : ''}`}
          onClick={() => onChange(c.key)}
        >
          {c.label}
          <span className="tab-count">{counts[c.key]}</span>
        </button>
      ))}
    </nav>
  )
}
