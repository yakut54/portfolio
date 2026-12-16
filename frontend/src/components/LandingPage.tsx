import { useEffect, useRef, useState, type AnchorHTMLAttributes, type CSSProperties, type RefObject } from 'react'
import type { Category, Work, WorkUpdate } from '../types/work'
import type { ServiceCard, ServiceCategory } from '../types/service'
import { attachSmoothAnchors } from '../lib/smoothScroll'
import { galleryPreview } from '../lib/workPreview'
import LinkButton from '../ui/LinkButton'
import TabsBar from './TabsBar'
import WorkGrid from './WorkGrid'

const CONTACT_URL = 'https://max.ru/u/f9LHodD0cOI4w4YAUkqB98iFMtFOpdtXKKBGYR50CdUr_omYikBpldSzl1w'

// The strip shows every banner, capped so a huge portfolio keeps the DOM light.
const SHOWCASE_LIMIT = 12
// Two or three cards on a loop read as a glitch rather than a strip.
const SHOWCASE_LOOP_MIN = 4
// Four copies of the sequence: the -50% keyframe shift equals exactly two cycles,
// and the doubled track keeps the strip covering wide viewports at every moment.
const SHOWCASE_COPIES = 4

// Built-in fallback for the service cards; the editable versions live in the
// site_services table (admin: «Услуги на главной»).
const DEFAULT_SERVICES: {
  category: ServiceCategory
  index: string
  title: string
  text: string
  price: string
  link: string
  imagePath: string | null
  imageVersion: string
}[] = [
  {
    category: 'banner',
    index: '01',
    title: 'Баннер для объявления',
    text: 'Ваш текст — в одну картинку: что предлагаете, на каких условиях, как связаться. Всё на одном экране телефона.',
    price: 'от 250 ₽',
    link: 'Посмотреть баннеры',
    imagePath: null,
    imageVersion: '',
  },
  {
    category: 'video',
    index: '02',
    title: 'Рекламное видео',
    text: 'Показывает предложение в движении — для группы, канала или рекламы. Вертикальное и горизонтальное.',
    price: 'от 2 000 ₽',
    link: 'Посмотреть видео',
    imagePath: null,
    imageVersion: '',
  },
  {
    category: 'bot',
    index: '03',
    title: 'Бот для MAX',
    text: 'Отвечает на частые вопросы и принимает заявки, пока вы работаете. Круглосуточно, без установки.',
    price: 'от 5 000 ₽',
    link: 'Посмотреть ботов',
    imagePath: null,
    imageVersion: '',
  },
]

const STEPS = [
  {
    title: 'Напишите в MAX',
    text: 'Расскажите, чем занимаетесь и что нужно оформить. Хватит пары предложений.',
  },
  {
    title: 'Согласуем цену и срок',
    text: 'Обсудим формат и содержание. Стоимость назову до начала работы.',
  },
  {
    title: 'Забирайте готовое',
    text: 'Пришлю файл, готовый к публикации: баннер — за день, видео — от двух, бот — от четырёх.',
  },
]

interface Props {
  works: Work[]
  loading: boolean
  error: string | null
  category: Category
  services: ServiceCard[] | null
  onCategoryChange: (category: Category) => void
  counts: Record<Category, number>
  onViewsUpdate: (id: number, views: number) => void
  onAdminLogin: () => void
}

function cssVar(name: string, value: string): CSSProperties {
  return { [name]: value } as CSSProperties
}

function ContactButton({ className = '', ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <LinkButton
      variant="bare"
      className={`landing-button landing-button-amber ${className}`.trim()}
      href={CONTACT_URL}
      target="_blank"
      rel="noopener noreferrer"
      {...rest}
    >
      Написать в MAX
    </LinkButton>
  )
}

// A block below the fold is hidden only once the observer has seen it off-screen,
// so content stays visible when the observer is missing or motion is reduced.
function useReveal(root: RefObject<HTMLElement>) {
  useEffect(() => {
    const node = root.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('is-pending', !entry.isIntersecting)
          if (entry.isIntersecting) observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    node.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [root])
}

// Navigation anchors scroll with an eased animation; see lib/smoothScroll.ts.
function useSmoothAnchors(root: RefObject<HTMLElement>) {
  useEffect(() => {
    const node = root.current
    if (!node) return
    return attachSmoothAnchors(node)
  }, [root])
}

// The mobile button waits until the hero, which has a button of its own, is out of the way.
function usePastHero(hero: RefObject<HTMLElement>) {
  const [past, setPast] = useState(false)

  useEffect(() => {
    const node = hero.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      setPast(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => setPast(!entry.isIntersecting))
    observer.observe(node)
    return () => observer.disconnect()
  }, [hero])

  return past
}

// The strip auto-scrolls and can be grabbed: with the mouse or a finger it
// follows the pointer, and on release it resumes on its own (TZ §5.1).
// Auto-scroll rests while grabbed and for users who disable motion.
function useMarqueeDrag(
  wrapRef: RefObject<HTMLElement>,
  trackRef: RefObject<HTMLDivElement>,
  itemCount: number,
  enabled: boolean,
) {
  useEffect(() => {
    const wrap = wrapRef.current
    const track = trackRef.current
    if (!enabled || !wrap || !track || itemCount === 0) return

    const perCopy = itemCount / SHOWCASE_COPIES
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let cycle = 0
    const measure = () => {
      const children = track.children
      if (children.length < 2) return
      const first = children[0] as HTMLElement
      const nextCopy = children[Math.min(perCopy, children.length - 1)] as HTMLElement
      cycle = nextCopy.offsetLeft - first.offsetLeft
    }
    measure()

    let offset = 0
    let dragging = false
    let startX = 0
    let startOffset = 0
    let velocity = 0
    let gliding = false
    const samples: { x: number; t: number }[] = []
    let raf = 0
    let last = performance.now()

    const apply = () => {
      track.style.transform = `translate3d(${offset}px, 0, 0)`
    }
    const wrapOffset = () => {
      if (cycle <= 0) return
      while (offset <= -cycle) offset += cycle
      while (offset > 0) offset -= cycle
    }
    const frame = (now: number) => {
      const dt = Math.min(64, now - last) / 1000
      last = now
      if (dragging) {
        // held by the pointer: the strip only follows, nothing moves on its own
      } else if (gliding) {
        // released with a flick: keep gliding and decay to a stop
        offset += velocity * dt
        velocity *= Math.exp(-3.2 * dt)
        if (Math.abs(velocity) < 40) gliding = false
        wrapOffset()
        apply()
      } else if (!reduced && cycle > 0) {
        offset -= (cycle / (perCopy * 4.5)) * dt
        wrapOffset()
        apply()
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    const onDown = (e: PointerEvent) => {
      dragging = true
      gliding = false
      velocity = 0
      samples.length = 0
      startX = e.clientX
      startOffset = offset
      // Capture can throw if the pointer has gone inactive (e.g. a race with pointerup).
      try {
        wrap.setPointerCapture(e.pointerId)
      } catch {
        /* without capture the strip still drags while the pointer stays inside */
      }
      e.preventDefault()
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      offset = startOffset + (e.clientX - startX)
      wrapOffset()
      apply()
      samples.push({ x: e.clientX, t: e.timeStamp })
      if (samples.length > 6) samples.shift()
    }
    const onUp = () => {
      if (!dragging) return
      dragging = false
      // Momentum from the recent pointer samples: a flick keeps the strip gliding.
      if (samples.length >= 2) {
        const first = samples[0]
        const lastSample = samples[samples.length - 1]
        const span = lastSample.t - first.t
        if (span >= 20) {
          velocity = Math.max(-2600, Math.min(2600, ((lastSample.x - first.x) * 1000) / span))
        }
      }
      gliding = Math.abs(velocity) > 60
    }
    const onResize = () => {
      measure()
      wrapOffset()
      apply()
    }

    wrap.addEventListener('pointerdown', onDown)
    wrap.addEventListener('pointermove', onMove)
    wrap.addEventListener('pointerup', onUp)
    wrap.addEventListener('pointercancel', onUp)
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      wrap.removeEventListener('pointerdown', onDown)
      wrap.removeEventListener('pointermove', onMove)
      wrap.removeEventListener('pointerup', onUp)
      wrap.removeEventListener('pointercancel', onUp)
      window.removeEventListener('resize', onResize)
    }
  }, [wrapRef, trackRef, itemCount, enabled])
}

function Showcase({ works, loading }: { works: Work[]; loading: boolean }) {
  const items = works
    .filter((work) => work.category === 'banner' && Boolean(work.preview_path ?? work.file_path))
    .slice(0, SHOWCASE_LIMIT)
  const marqueeOn = items.length >= SHOWCASE_LOOP_MIN
  const wrapRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  useMarqueeDrag(wrapRef, trackRef, items.length * SHOWCASE_COPIES, marqueeOn)

  if (items.length === 0) {
    return (
      <div className="landing-showcase" aria-hidden="true">
        {loading ? (
          <div className="landing-skeleton">
            {['1', '0.75', '0.56', '1', '0.75'].map((ratio) => (
              <span key={ratio} style={cssVar('--lp-ratio', ratio)} />
            ))}
          </div>
        ) : (
          <div className="landing-showcase-empty">Работы скоро появятся</div>
        )}
      </div>
    )
  }

  const renderItems = (copy: string) =>
    items.map((work, index) => (
      <img
        key={`${copy}-${work.id}`}
        className="landing-showcase-item"
        src={work.preview_path ?? work.file_path}
        alt=""
        loading={index < 2 ? 'eager' : 'lazy'}
        decoding="async"
        style={cssVar('--lp-ratio', work.width && work.height ? `${work.width} / ${work.height}` : '1')}
      />
    ))

  return (
    <div className="landing-showcase" aria-hidden="true">
      {marqueeOn ? (
        <div className="landing-marquee" ref={wrapRef}>
          <div className="landing-marquee-track" ref={trackRef}>
            {Array.from({ length: SHOWCASE_COPIES }, (_, copy) => renderItems(`copy-${copy}`))}
          </div>
        </div>
      ) : (
        <div className="landing-showcase-row">{renderItems('first')}</div>
      )}
    </div>
  )
}

// Hero-side preview of the top banner on wide screens; CSS hides it below 1280px.
function FeaturedWork({ works }: { works: Work[] }) {
  const work = works.find((item) => item.category === 'banner' && (item.preview_path ?? item.file_path))
  if (!work) return null
  return (
    <aside className="landing-featured" aria-hidden="true">
      <span className="landing-featured-label">Свежая работа</span>
      <img src={work.preview_path ?? work.file_path} alt="" loading="lazy" decoding="async" />
      {work.price && <span className="landing-featured-price">{work.price}</span>}
    </aside>
  )
}

export default function LandingPage({
  works,
  loading,
  error,
  category,
  services,
  onCategoryChange,
  counts,
  onViewsUpdate,
  onAdminLogin,
}: Props) {
  const rootRef = useRef<HTMLElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  useReveal(rootRef)
  useSmoothAnchors(rootRef)
  const pastHero = usePastHero(heroRef)

  // Saved cards from the admin editor override the built-in defaults field by field;
  // an empty saved field falls back to its default so the section never renders a hole.
  const serviceCards = DEFAULT_SERVICES.map((def) => {
    const saved = services?.find((s) => s.category === def.category)
    if (!saved) return def
    return {
      ...def,
      title: saved.title || def.title,
      text: saved.text || def.text,
      price: saved.price || def.price,
      link: saved.link_text || def.link,
      imagePath: saved.image_path,
      imageVersion: saved.updated_at ? `?v=${encodeURIComponent(saved.updated_at)}` : '',
    }
  })

  return (
    <main className="landing-shell" ref={rootRef}>
      <header className="landing-header">
        <div className="landing-header-inner">
          <a className="landing-brand" href="#top" aria-label="Дизайн для дела — на главную">
            <span className="landing-brand-mark" aria-hidden="true">Д</span>
            <span>
              <strong>Дизайн для дела</strong>
              <small>Баннеры · видео · боты</small>
            </span>
          </a>
          <nav className="landing-nav" aria-label="Навигация по странице">
            <a href="#services">Услуги</a>
            <a href="#works">Работы</a>
            <a href="#process">Как заказать</a>
          </nav>
          <div className="landing-header-actions">
            <ContactButton className="landing-header-cta" />
            <button className="landing-login" type="button" onClick={onAdminLogin}>
              Вход
            </button>
          </div>
        </div>
      </header>

      <div id="top">
        <section className="landing-hero" aria-labelledby="hero-title" ref={heroRef}>
          <div className="landing-hero-inner">
            <p className="landing-kicker">Для специалистов и малого бизнеса</p>
            <h1 id="hero-title">
              Баннер, который
              <br />
              <mark>
                останавливает
                <br />
                ВЗГЛЯД
              </mark>
            </h1>
            <p className="landing-hero-lead">
              В ленте на объявление есть пара секунд. <br />
              Соберу ваше предложение в картинку, которую <br />
              замечают: услуга, условия, контакт.
            </p>
            <div className="landing-hero-actions">
              <ContactButton />
              <a className="landing-text-link" href="#works">
                Смотреть работы <span aria-hidden="true">↓</span>
              </a>
            </div>
            <p className="landing-hero-note">Опишете задачу — назову цену и срок до начала работы.</p>
            <FeaturedWork works={works} />
          </div>
          <Showcase works={works} loading={loading} />
        </section>

        <section className="landing-facts" aria-label="Сроки изготовления">
          <div className="landing-facts-inner">
            <div className="landing-fact">
              <span className="landing-fact-value">1 день</span>
              <span className="landing-fact-label">баннер</span>
            </div>
            <div className="landing-fact">
              <span className="landing-fact-value">от 2 дней</span>
              <span className="landing-fact-label">
                видео <small>при готовых материалах</small>
              </span>
            </div>
            <div className="landing-fact">
              <span className="landing-fact-value">от 4 дней</span>
              <span className="landing-fact-label">бот</span>
            </div>
          </div>
        </section>

        <section className="landing-section" id="services" aria-labelledby="services-title">
          <div className="landing-section-heading landing-section-heading-row" data-reveal>
            <div>
              <p className="landing-eyebrow">Услуги</p>
              <h2 id="services-title">Три формата, чтобы вас заметили</h2>
            </div>
            <p className="landing-section-note">Не знаете, что подойдёт? Напишите — подскажу.</p>
          </div>
          <div className="landing-services">
            {serviceCards.map((service, index) => {
              const preview = service.imagePath
                ? `${service.imagePath}${service.imageVersion}`
                : galleryPreview(works, service.category)
              return (
                <div
                  className="landing-service-slot"
                  data-reveal
                  key={service.category}
                  style={cssVar('--lp-delay', `${index * 80}ms`)}
                >
                  <article
                    className={`landing-service${index === 0 ? ' landing-service-dark' : ''}`}
                    data-num={service.index}
                  >
                    <div className="landing-service-media">
                      {preview ? (
                        <img src={preview} alt="" loading="lazy" decoding="async" />
                      ) : (
                        <span className="landing-service-media-empty" aria-hidden="true" />
                      )}
                    </div>
                    <div className="landing-service-body">
                      <h3>{service.title}</h3>
                      <p className="landing-service-text">{service.text}</p>
                      <div className="landing-service-foot">
                        <span className="landing-service-price">{service.price}</span>
                        <LinkButton
                          variant="bare"
                          className="landing-service-link"
                          href="#works"
                          onClick={() => onCategoryChange(service.category)}
                        >
                          {service.link} <span aria-hidden="true">→</span>
                        </LinkButton>
                      </div>
                    </div>
                  </article>
                </div>
              )
            })}
          </div>
        </section>

        <section className="landing-section landing-works" id="works" aria-labelledby="works-title">
          <div className="landing-section-heading landing-section-heading-row" data-reveal>
            <div>
              <p className="landing-eyebrow">Работы</p>
              <h2 id="works-title">Смотрите, как это выглядит</h2>
            </div>
            <p className="landing-section-note">Выберите формат и нажмите на картинку.</p>
          </div>
          <div className="landing-work-filters">
            <TabsBar active={category} counts={counts} onChange={onCategoryChange} />
          </div>
          <WorkGrid
            works={works.filter((work) => work.category === category)}
            loading={loading}
            error={error}
            isAdmin={false}
            onRemove={() => undefined}
            onMove={() => undefined}
            onUpdate={async (_id: number, _patch: WorkUpdate) => undefined}
            onViewsUpdate={onViewsUpdate}
          />
        </section>

        <div className="landing-process-band">
          <section className="landing-section" id="process" aria-labelledby="process-title">
            <div className="landing-section-heading" data-reveal>
              <p className="landing-eyebrow">Как заказать</p>
              <h2 id="process-title">Три шага до готовой работы</h2>
            </div>
            <ol className="landing-steps" role="list">
              {STEPS.map((step, index) => (
                <li
                  className="landing-step"
                  data-reveal
                  key={step.title}
                  style={cssVar('--lp-delay', `${index * 80}ms`)}
                >
                  <span className="landing-step-num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="landing-step-body">
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <section className="landing-contact" aria-labelledby="contact-title" data-reveal>
          <p className="landing-eyebrow">Есть задача?</p>
          <h2 id="contact-title">Ваше объявление стоит того, чтобы его заметили</h2>
          <p className="landing-contact-text">Напишите, чем занимаетесь. Назову цену и срок до начала работы.</p>
          <div className="landing-contact-actions">
            <ContactButton />
          </div>
        </section>

        <footer className="landing-footer">
          <span>Дизайн для дела · Баннеры · Видео · Боты · Парсеры · Сайты · Приложения и многое другое</span>
          <a href="#top">Наверх ↑</a>
          <button type="button" onClick={onAdminLogin}>
            Вход для владельца
          </button>
        </footer>
      </div>

      <ContactButton
        className={`landing-mobile-cta${pastHero ? ' is-visible' : ''}`}
        tabIndex={pastHero ? undefined : -1}
        aria-hidden={pastHero ? undefined : true}
      />
    </main>
  )
}
