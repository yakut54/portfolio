import { CATEGORIES, type Category } from '../types/work'
import Button from '../ui/Button'

interface Props {
  active: Category
  counts: Record<Category, number>
  onChange: (c: Category) => void
}

export default function TabsBar({ active, counts, onChange }: Props) {
  return (
    <nav className="tabs">
      {CATEGORIES.map((c) => (
        <Button
          key={c.key}
          type="button"
          variant="bare"
          className={`tab ${active === c.key ? 'active' : ''}`}
          onClick={() => onChange(c.key)}
        >
          {c.label}
          <span className="tab-count">{counts[c.key]}</span>
        </Button>
      ))}
    </nav>
  )
}
