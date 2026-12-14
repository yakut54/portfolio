import { useState } from 'react'
import type { Work } from '../types/work'
import LinkButton from '../ui/LinkButton'

interface Props {
  work: Work
  transitionDirection: 'previous' | 'next' | null
}

export default function WorkView({ work, transitionDirection }: Props) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  const transitionClass = transitionDirection ? `work-view-enter-${transitionDirection}` : ''

  return (
    <div className={`work-view ${transitionClass}`}>
      <div className="work-media">
        {work.category === 'banner' && (
          <div className="work-image-stage">
            {!imageLoaded && work.preview_path && <img className="work-image-preview" src={work.preview_path} alt="" />}
            {!imageLoaded && !imageFailed && <div className="work-image-loading">Загрузка изображения…</div>}
            {!imageFailed && (
              <img
                className={`work-image${imageLoaded ? ' is-loaded' : ' is-loading'}`}
                src={work.file_path}
                alt={work.title}
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageFailed(true)}
              />
            )}
            {imageFailed && <div className="work-image-error">Не удалось загрузить изображение</div>}
          </div>
        )}
        {work.category === 'video' && (
          <video
            className="work-video"
            src={work.file_path}
            poster={work.thumbnail_path ?? undefined}
            controls
          />
        )}
        {work.category === 'bot' && (
          <div className="work-bot">
            {work.file_path && (
              <div className="work-bot-image-stage">
                {!imageLoaded && work.preview_path && <img className="work-bot-preview" src={work.preview_path} alt="" />}
                {!imageLoaded && !imageFailed && <span className="work-bot-loading" aria-label="Загрузка изображения" />}
                {!imageFailed && (
                  <img
                    className={`work-bot-avatar${imageLoaded ? ' is-loaded' : ' is-loading'}`}
                    src={work.file_path}
                    alt={work.title}
                    onLoad={() => setImageLoaded(true)}
                    onError={() => setImageFailed(true)}
                  />
                )}
                {imageFailed && <div className="work-image-error">Не удалось загрузить изображение</div>}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="work-meta">
        <div className="work-title-row">
          <h2 className="work-title">{work.title}</h2>
          {work.price && <span className="work-price">{work.price}</span>}
        </div>
        {work.description && <p className="work-desc">{work.description}</p>}
        {work.category === 'bot' && work.bot_link && (
          <LinkButton variant="primary" href={work.bot_link} target="_blank" rel="noopener noreferrer">
            Открыть бота в MAX
          </LinkButton>
        )}
      </div>
    </div>
  )
}
