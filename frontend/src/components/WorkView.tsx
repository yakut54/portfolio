import { useState } from 'react'
import type { Work } from '../types/work'
import LinkButton from '../ui/LinkButton'

function isImageLoaded(src: string): boolean {
  const image = new Image()
  image.src = src
  return image.complete && image.naturalWidth > 0
}

interface Props {
  work: Work
  isActive?: boolean
}

export default function WorkView({ work, isActive = true }: Props) {
  const [imageLoaded, setImageLoaded] = useState(() => work.category !== 'video' && isImageLoaded(work.file_path))
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <div className="work-view">
      <div
        className="work-media"
        style={work.width && work.height ? { aspectRatio: `${work.width} / ${work.height}` } : undefined}
      >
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
        {work.category === 'video' && (isActive ? (
          <video
            className="work-video"
            src={work.file_path}
            poster={work.thumbnail_path ?? undefined}
            controls
          />
        ) : (
          <div className="work-video-poster-frame">
            {work.thumbnail_path ? (
              <img className="work-video-poster" src={work.thumbnail_path} alt="" />
            ) : (
              <div className="work-video-poster-placeholder" aria-hidden="true" />
            )}
          </div>
        ))}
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
        {work.category === 'bot' && work.bot_link && isActive && (
          <LinkButton variant="primary" href={work.bot_link} target="_blank" rel="noopener noreferrer">
            Открыть бота в MAX
          </LinkButton>
        )}
        {work.category === 'bot' && work.bot_link && !isActive && (
          <span className="btn btn-primary work-cta-placeholder" aria-hidden="true">
            Открыть бота в MAX
          </span>
        )}
      </div>
    </div>
  )
}
