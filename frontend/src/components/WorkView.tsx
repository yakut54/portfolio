import { useState } from 'react'
import type { Work } from '../types/work'
import LinkButton from '../ui/LinkButton'

interface Props {
  work: Work
  previewOnly?: boolean
}

export default function WorkView({ work, previewOnly = false }: Props) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)
  if (previewOnly) {
    const source = work.category === 'video' ? work.thumbnail_path : work.file_path
    if (!source) return <div className="work-view work-view-preview" />
    const preview = work.preview_path ?? source
    const imageClass = work.category === 'bot' ? 'work-bot-avatar' : 'work-image'
    return (
      <div className="work-view work-view-preview">
        <div className="work-media">
          <div className={work.category === 'bot' ? 'work-bot-image-stage' : 'work-image-stage'}>
            {!imageLoaded && preview && <img className={work.category === 'bot' ? 'work-bot-preview' : 'work-image-preview'} src={preview} alt="" />}
            {!imageFailed && (
              <img
                className={`${imageClass}${imageLoaded ? ' is-loaded' : ' is-loading'}`}
                src={source}
                alt=""
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageFailed(true)}
              />
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="work-view">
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
