import { createPreference } from '../app/actions';

export const PreferenceForm = () => {
  return (
    <form
      action={createPreference}
      className="card"
      style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
    >
      <h2 style={{ margin: 0 }}>Delivery Preferences</h2>
      <p className="status">
        Configure how curated digests should be delivered. Supports Telegram chat IDs and email
        addresses.
      </p>
      <label>
        Name
        <input name="name" placeholder="Daily executive brief" required />
      </label>
      <label>
        Delivery channel
        <select name="type" defaultValue="EMAIL" required>
          <option value="EMAIL">Email</option>
          <option value="TELEGRAM">Telegram</option>
        </select>
      </label>
      <label>
        Destination
        <input name="target" placeholder="team@example.com or Telegram chat ID" required />
      </label>
      <label>
        Cron schedule
        <input name="scheduleCron" placeholder="0 8 * * *" required />
      </label>
      <label>
        Timezone (IANA)
        <input name="timezone" placeholder="UTC" defaultValue="UTC" required />
      </label>
      <button className="primary" type="submit">
        Save preference
      </button>
    </form>
  );
};
