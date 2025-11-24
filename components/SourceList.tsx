import type { Source } from '@prisma/client';
import { toggleSource, triggerScrape } from '../app/actions';

type Props = {
  sources: Source[];
};

export const SourceList = ({ sources }: Props) => {
  if (sources.length === 0) {
    return (
      <div className="card">
        <h2>No sources configured</h2>
        <p className="status">Add a website or application feed to begin ingesting intelligence.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-2">
      {sources.map((source) => {
        const toggle = toggleSource.bind(null, source.id);
        const scrape = triggerScrape.bind(null, source.id);
        return (
          <div key={source.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <div>
                <h3 style={{ margin: 0 }}>{source.name}</h3>
                <a href={source.url} target="_blank" rel="noreferrer">
                  {source.url}
                </a>
              </div>
              <span className="pill">{source.enabled ? 'Live' : 'Paused'}</span>
            </div>
            {source.description ? <p className="status">{source.description}</p> : null}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {source.tags.map((tag) => (
                <span key={tag} className="badge">
                  {tag}
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <form action={scrape}>
                <button className="primary" type="submit">
                  Fetch now
                </button>
              </form>
              <form action={toggle}>
                <button type="submit" className="primary" style={{ background: 'rgba(248, 113, 113, 0.4)' }}>
                  {source.enabled ? 'Disable' : 'Enable'}
                </button>
              </form>
            </div>
          </div>
        );
      })}
    </div>
  );
};
