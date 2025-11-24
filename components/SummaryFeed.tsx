import type { Summary, SummaryBatch } from '@prisma/client';

type Props = {
  summaries: Summary[];
  batches: (SummaryBatch & {
    preference: {
      name: string;
      type: string;
    };
  })[];
};

export const SummaryFeed = ({ summaries, batches }: Props) => {
  return (
    <div className="grid" style={{ marginTop: '1.5rem' }}>
      <section className="card">
        <h2 style={{ marginTop: 0 }}>Latest signals</h2>
        <p className="status">Highlights extracted from the most recent crawls.</p>
        <div className="list">
          {summaries.slice(0, 8).map((summary) => (
            <article key={summary.id} className="list-item">
              <header style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{summary.topic}</h3>
                {summary.sentiment ? <span className="pill">Sentiment: {summary.sentiment}</span> : null}
              </header>
              <p style={{ margin: '0.5rem 0', color: '#e2e8f0' }}>{summary.summaryText}</p>
              <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <a href={summary.sourceUrl} target="_blank" rel="noreferrer">
                  View source →
                </a>
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {summary.keywords.slice(0, 4).map((keyword) => (
                    <span key={keyword} className="badge">
                      {keyword}
                    </span>
                  ))}
                </div>
              </footer>
            </article>
          ))}
          {summaries.length === 0 ? (
            <div className="list-item">
              <p className="status">No material ingested yet. Trigger a fetch to populate this feed.</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Digest pipeline</h2>
        <p className="status">Monitor the status of upcoming deliveries.</p>
        <div className="list">
          {batches.slice(0, 6).map((batch) => {
            const report = batch.deliveryReport as Record<string, any> | null;
            return (
              <article key={batch.id} className="list-item">
                <header style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ margin: 0 }}>{batch.preference.name}</h3>
                    <p className="status">{batch.preference.type}</p>
                  </div>
                  <span className="pill">{batch.status}</span>
                </header>
                <p className="status">Scheduled: {new Date(batch.scheduledFor).toLocaleString()}</p>
                {batch.deliveredAt ? (
                  <p className="status">Delivered: {new Date(batch.deliveredAt).toLocaleString()}</p>
                ) : null}
                {report?.totalSummaries ? (
                  <p className="status">{report.totalSummaries} summaries bundled</p>
                ) : null}
              </article>
            );
          })}
          {batches.length === 0 ? (
            <div className="list-item">
              <p className="status">Scheduler has not produced any batches yet.</p>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
};
