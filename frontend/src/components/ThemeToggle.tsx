interface Props {
  theme: 'light' | 'dark'
  onToggle: () => void
}

export default function ThemeToggle({ theme, onToggle }: Props) {
  return (
    <button className="btn btn-ghost" onClick={onToggle} aria-label="Переключить тему">
      {theme === 'light' ? '🌙' : '☀️'}
    </button>
  )
}
