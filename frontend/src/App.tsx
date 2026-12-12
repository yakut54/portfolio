import { useState } from 'react'
import { CATEGORIES, type Category } from './types/work'
import { useAuth } from './hooks/useAuth'
import { useWorks } from './hooks/useWorks'
import { useTheme } from './hooks/useTheme'
import TabsBar from './components/TabsBar'
import WorkGrid from './components/WorkGrid'
import UploadZone from './components/UploadZone'
import LoginForm from './components/LoginForm'
import ThemeToggle from './components/ThemeToggle'
import Button from './ui/Button'

export default function App() {
  const [category, setCategory] = useState<Category>('banner')
  const { isAuthed, login, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const [showLogin, setShowLogin] = useState(false)
  const { works, loading, error, add, remove, move, update } = useWorks()

  const filtered = works.filter((w) => w.category === category)
  const counts = CATEGORIES.reduce<Record<Category, number>>(
    (acc, c) => {
      acc[c.key] = works.filter((w) => w.category === c.key).length
      return acc
    },
    { banner: 0, video: 0, bot: 0 },
  )

  return (
    <div className="app">
      <header className="header">
        <h1 className="logo">Портфолио</h1>
        <div className="header-actions">
          <ThemeToggle theme={theme} onToggle={toggle} />
          {isAuthed ? (
            <Button variant="ghost" onClick={logout}>
              Выйти
            </Button>
          ) : (
            <Button variant="ghost" onClick={() => setShowLogin(true)}>
              Войти
            </Button>
          )}
        </div>
      </header>

      <TabsBar active={category} counts={counts} onChange={setCategory} />

      {isAuthed && <UploadZone category={category} onAdded={add} />}

      <WorkGrid
        works={filtered}
        loading={loading}
        error={error}
        isAdmin={isAuthed}
        onRemove={remove}
        onMove={move}
        onUpdate={update}
      />

      {showLogin && !isAuthed && (
        <LoginForm
          onClose={() => setShowLogin(false)}
          onLogin={async (p) => {
            await login(p)
            setShowLogin(false)
          }}
        />
      )}
    </div>
  )
}
