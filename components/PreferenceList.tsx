import type { DeliveryPreference, SummaryBatch } from '@prisma/client';
import { togglePreference } from '../app/actions';

type Props = {
  preferences: (DeliveryPreference & { summaryBatches: SummaryBatch[] })[];
};

export const PreferenceList = ({ preferences }: Props) => {
  if (preferences.length === 0) {
    return (
      <div className="card">
        <h2>No delivery schedules</h2>
        <p className="status">Create a delivery rule to receive automated digests via email or Telegram.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-2">
      {preferences.map((preference) => {
        const toggle = togglePreference.bind(null, preference.id);
        const nextBatch = preference.summaryBatches.find((batch) => batch.status === 'PENDING');
        return (
          <div key={preference.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <div>
                <h3 style={{ margin: 0 }}>{preference.name}</h3>
                <p className="status">{preference.type === 'EMAIL' ? 'Email' : 'Telegram'} · {preference.target}</p>
              </div>
              <span className="pill">{preference.enabled ? 'Active' : 'Paused'}</span>
            </div>
            <p className="status">Cron: {preference.scheduleCron}</p>
            <p className="status">Timezone: {preference.timezone}</p>
            {nextBatch ? (
              <p className="status">Next digest scheduled: {new Date(nextBatch.scheduledFor).toLocaleString()}</p>
            ) : (
              <p className="status">No pending digest — scheduler will generate one soon.</p>
            )}
            <form action={toggle}>
              <button className="primary" type="submit" style={{ background: 'rgba(248, 113, 113, 0.4)' }}>
                {preference.enabled ? 'Disable' : 'Enable'}
              </button>
            </form>
          </div>
        );
      })}
    </div>
  );
};
