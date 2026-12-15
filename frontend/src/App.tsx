import { useEffect, useState } from 'react'
import { CATEGORIES, type Category } from './types/work'
import { useAuth } from './hooks/useAuth'
import { useWorks } from './hooks/useWorks'
import { useTheme } from './hooks/useTheme'
import { getAnalytics, trackVisit } from './api/client'
import { getVisitorId, shouldTrack } from './lib/visitor'
import TabsBar from './components/TabsBar'
import WorkGrid from './components/WorkGrid'
import UploadZone from './components/UploadZone'
import LoginForm from './components/LoginForm'
import ServicesEditor from './components/ServicesEditor'
import ThemeToggle from './components/ThemeToggle'
import Button from './ui/Button'
import Icon from './ui/Icon'
import LandingPage from './components/LandingPage'
import { useServices } from './hooks/useServices'

export default function App() {
  const [category, setCategory] = useState<Category>('banner')
  const { isAuthed, checking, login, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const [showLogin, setShowLogin] = useState(false)
  const [showServices, setShowServices] = useState(false)
  const { works, loading, error, add, remove, move, update, updateViews } = useWorks()
  const { services, loaded: servicesLoaded, save: saveService } = useServices()
  const [totalVisits, setTotalVisits] = useState<number | null>(null)

  useEffect(() => {
    if (checking) return
    if (shouldTrack(isAuthed)) {
      trackVisit(getVisitorId()).catch(() => {})
    }
  }, [checking, isAuthed])

  useEffect(() => {
    if (!isAuthed) return
    getAnalytics()
      .then((s) => setTotalVisits(s.total_visits))
      .catch(() => {})
  }, [isAuthed])

  const filtered = works.filter((w) => w.category === category)
  const counts = CATEGORIES.reduce<Record<Category, number>>(
    (acc, c) => {
      acc[c.key] = works.filter((w) => w.category === c.key).length
      return acc
    },
    { banner: 0, video: 0, bot: 0 },
  )

  if (checking) {
    return (
      <main className="landing-shell landing-auth-check">
        <p role="status">Загрузка…</p>
      </main>
    )
  }

  if (!isAuthed) {
    return (
      <>
        <LandingPage
          works={works}
          loading={loading}
          error={error}
          category={category}
          services={services}
          onCategoryChange={setCategory}
          counts={counts}
          onViewsUpdate={updateViews}
          onAdminLogin={() => setShowLogin(true)}
        />
        {showLogin && (
          <LoginForm
            onClose={() => setShowLogin(false)}
            onLogin={async (p) => {
              await login(p)
              setShowLogin(false)
            }}
          />
        )}
      </>
    )
  }

  return (
    <div className="app">
      <header className="header">
        <h1 className="logo">Портфолио</h1>
        <div className="header-actions">
          {isAuthed && totalVisits !== null && (
            <span className="visit-counter" title="Уникальные посетители">
              <Icon name="eye" />
              {totalVisits}
            </span>
          )}
          {isAuthed && (
            <Button variant="ghost" onClick={() => setShowServices(true)}>
              Услуги на главной
            </Button>
          )}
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
        onViewsUpdate={updateViews}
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

      {isAuthed && showServices && (
        <ServicesEditor
          services={services}
          works={works}
          loaded={servicesLoaded}
          onSave={saveService}
          onClose={() => setShowServices(false)}
        />
      )}
    </div>
  )
}
