import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Agentic Intelligence Digest',
  description:
    'Aggregates and summarizes the latest insights on AI, computer science, UI/UX, and emerging technologies.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header style={{ marginBottom: '2.5rem' }}>
            <p className="badge">Intelligence Control Center</p>
            <h1 style={{ fontSize: '2.5rem', margin: '0.75rem 0 0.5rem' }}>
              Agentic Tech Intelligence Hub
            </h1>
            <p style={{ maxWidth: '680px', color: '#cbd5f5', fontSize: '1rem', lineHeight: 1.5 }}>
              Configure data sources, tune delivery preferences, and orchestrate scheduled briefings
              covering AI, computer science, UI/UX, and emerging technologies.
            </p>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
