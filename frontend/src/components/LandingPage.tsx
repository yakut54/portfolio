import type { Category, Work, WorkUpdate } from '../types/work'
import LinkButton from '../ui/LinkButton'
import TabsBar from './TabsBar'
import WorkGrid from './WorkGrid'

const CONTACT_URL = 'https://max.ru/u/f9LHodD0cOI4w4YAUkqB98iFMtFOpdtXKKBGYR50CdUr_omYikBpldSzl1w'

interface Props {
  works: Work[]
  loading: boolean
  error: string | null
  category: Category
  onCategoryChange: (category: Category) => void
  counts: Record<Category, number>
  onViewsUpdate: (id: number, views: number) => void
  onAdminLogin: () => void
}

export default function LandingPage({
  works,
  loading,
  error,
  category,
  onCategoryChange,
  counts,
  onViewsUpdate,
  onAdminLogin,
}: Props) {
  const featuredBanner = works.find((work) => work.category === 'banner')

  return (
    <main className="landing-shell">
      <header className="landing-header">
        <a className="landing-brand" href="#top" aria-label="На главную">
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
        <LinkButton className="landing-header-cta" href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
          Обсудить задачу <span aria-hidden="true">↗</span>
        </LinkButton>
        <button className="landing-login" type="button" onClick={onAdminLogin} aria-label="Вход для владельца">
          Вход
        </button>
      </header>

      <div className="landing-content" id="top">
        <section className="landing-hero" aria-labelledby="hero-title">
          <div className="landing-hero-copy">
            <p className="landing-kicker"><span /> Для специалистов и малого бизнеса</p>
            <h1 id="hero-title">Из объявления — в <em>понятный баннер.</em></h1>
            <p className="landing-hero-lead">
              Оформлю объявление об услуге, перевозках, вакансии или бизнесе в понятный баннер.
              Также делаю рекламные видео и ботов.
            </p>
            <div className="landing-hero-actions">
              <LinkButton className="landing-button landing-button-primary" href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
                Обсудить свою задачу <span aria-hidden="true">↗</span>
              </LinkButton>
              <a className="landing-text-link" href="#works">Смотреть работы <span aria-hidden="true">↓</span></a>
            </div>
            <p className="landing-hero-note">Расскажите, чем занимаетесь — подберём подходящий формат.</p>
          </div>

          <div className="landing-hero-art" aria-label="Что важно показать в объявлении">
            {featuredBanner?.file_path ? (
              <div className="landing-featured-work">
                <div className="landing-art-label"><span className="landing-art-dot" /> Пример работы</div>
                <img src={featuredBanner.preview_path ?? featuredBanner.file_path} alt={featuredBanner.title} />
                <p>{featuredBanner.title}</p>
              </div>
            ) : (
              <div className="landing-message-card">
                <div className="landing-art-label"><span className="landing-art-dot" /> Хорошее объявление отвечает на три вопроса</div>
                <div className="landing-message-row"><span>01</span><strong>Что вы предлагаете?</strong><b aria-hidden="true">↗</b></div>
                <div className="landing-message-row"><span>02</span><strong>Для кого и где?</strong><b aria-hidden="true">↗</b></div>
                <div className="landing-message-row"><span>03</span><strong>Как с вами связаться?</strong><b aria-hidden="true">↗</b></div>
                <div className="landing-art-foot">Суть · условия · контакт</div>
              </div>
            )}
            <span className="landing-art-sticker" aria-hidden="true">Ясно<br />по делу</span>
          </div>
        </section>

        <div className="landing-points" aria-label="Преимущества оформления">
          <div><span>01</span><strong>Суть — на виду</strong></div>
          <div><span>02</span><strong>Контакты — под рукой</strong></div>
          <div><span>03</span><strong>Макет готов к публикации</strong></div>
        </div>

        <section className="landing-section landing-problem" aria-labelledby="problem-title">
          <div className="landing-section-heading">
            <p className="landing-eyebrow">Знакомая ситуация?</p>
            <h2 id="problem-title">Хорошую услугу легко пролистать, если в объявлении трудно разобраться.</h2>
          </div>
          <div className="landing-problem-copy">
            <p>Соберу важное в ясную подачу: чем вы занимаетесь, где работаете, какие условия и куда обратиться.</p>
            <p className="landing-muted">Аккуратный макет, в котором ключевая информация собрана и легко читается.</p>
          </div>
        </section>

        <section className="landing-section" id="services" aria-labelledby="services-title">
          <div className="landing-section-heading landing-section-heading-row">
            <div>
              <p className="landing-eyebrow">Чем могу помочь</p>
              <h2 id="services-title">Формат под вашу задачу</h2>
            </div>
            <p>Начнём с того, что нужно вашему делу сейчас.</p>
          </div>
          <div className="landing-services">
            <article className="landing-service landing-service-main">
              <div className="landing-service-top"><span>01 / Основное</span><span aria-hidden="true">↗</span></div>
              <h3>Баннеры для объявлений</h3>
              <p>Превращу текст в понятный макет: услуга, важные условия и контакты — без визуального шума.</p>
              <span className="landing-service-price">от 500 ₽</span>
              <a href="#works" onClick={() => onCategoryChange('banner')}>Посмотреть баннеры <span aria-hidden="true">→</span></a>
            </article>
            <article className="landing-service">
              <div className="landing-service-top"><span>02 / Видео</span><span aria-hidden="true">↗</span></div>
              <h3>Рекламные видео</h3>
              <p>Покажу предложение в движении — для короткого ролика или более подробной презентации.</p>
              <span className="landing-service-price">от 2 000 ₽</span>
              <a href="#works" onClick={() => onCategoryChange('video')}>Посмотреть видео <span aria-hidden="true">→</span></a>
            </article>
            <article className="landing-service">
              <div className="landing-service-top"><span>03 / Автоматизация</span><span aria-hidden="true">↗</span></div>
              <h3>Боты для бизнеса</h3>
              <p>Помогу автоматизировать типовые ответы и приём обращений, чтобы клиенту было проще сделать следующий шаг.</p>
              <span className="landing-service-price">от 5 000 ₽</span>
              <a href="#works" onClick={() => onCategoryChange('bot')}>Посмотреть ботов <span aria-hidden="true">→</span></a>
            </article>
          </div>
        </section>

        <section className="landing-section landing-works" id="works" aria-labelledby="works-title">
          <div className="landing-section-heading landing-section-heading-row">
            <div>
              <p className="landing-eyebrow">Примеры</p>
              <h2 id="works-title">Работы</h2>
            </div>
            <p>Выберите формат и посмотрите, как он выглядит.</p>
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

        <section className="landing-section landing-process" id="process" aria-labelledby="process-title">
          <div className="landing-section-heading">
            <p className="landing-eyebrow">Просто начать</p>
            <h2 id="process-title">От вашей идеи до готового макета</h2>
          </div>
          <div className="landing-process-steps">
            <article><span>01</span><h3>Расскажите о задаче</h3><p>Пришлите текст объявления, чем занимаетесь и какие детали важно показать.</p></article>
            <article><span>02</span><h3>Согласуем решение</h3><p>Определим формат, содержание и стоимость до начала работы.</p></article>
            <article><span>03</span><h3>Получите готовый материал</h3><p>Подготовлю файл, который можно использовать в ваших публикациях.</p></article>
          </div>
        </section>

        <section className="landing-contact" aria-labelledby="contact-title">
          <div>
            <p className="landing-eyebrow">Есть задача?</p>
            <h2 id="contact-title">Обсудим, как лучше показать ваше дело.</h2>
            <p>Напишите, чем занимаетесь и что хотите оформить. Я предложу подходящий формат и назову стоимость до начала работы.</p>
          </div>
          <LinkButton className="landing-button landing-button-light" href={CONTACT_URL} target="_blank" rel="noopener noreferrer">
            Написать по задаче <span aria-hidden="true">↗</span>
          </LinkButton>
        </section>

        <footer className="landing-footer">
          <span>Дизайн для дела · Баннеры · Видео · Боты</span>
          <a href="#top">Наверх ↑</a>
          <button type="button" onClick={onAdminLogin}>Вход для владельца</button>
        </footer>
      </div>
    </main>
  )
}
