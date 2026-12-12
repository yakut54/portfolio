import type { Work } from '../types/work'

export default function WorkView({ work }: { work: Work }) {
  return (
    <div className="work-view">
      <div className="work-media">
        {work.category === 'banner' && (
          <img className="work-image" src={work.file_path} alt={work.title} />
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
            {work.file_path && <img className="work-bot-avatar" src={work.file_path} alt={work.title} />}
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
          <a className="btn btn-primary" href={work.bot_link} target="_blank" rel="noreferrer">
            Открыть бота в MAX
          </a>
        )}
      </div>
    </div>
  )
}
