import Button from '../ui/Button'
import Icon from '../ui/Icon'

interface Props {
  theme: 'light' | 'dark'
  onToggle: () => void
}

export default function ThemeToggle({ theme, onToggle }: Props) {
  return (
    <Button variant="ghost" onClick={onToggle} aria-label="Переключить тему">
      <Icon name={theme === 'light' ? 'moon' : 'sun'} />
    </Button>
  )
}
