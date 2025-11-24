import { createSource } from '../app/actions';

export const SourceForm = () => {
  return (
    <form action={createSource} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2 style={{ margin: 0 }}>Add Data Source</h2>
      <p className="status">
        Target RSS feeds, blogs, or community threads — the system will prioritise emerging AI, CS, and
        UX developments.
      </p>
      <label>
        Source name
        <input name="name" placeholder="Example: MIT Technology Review — AI" required />
      </label>
      <label>
        URL
        <input name="url" type="url" placeholder="https://example.com/feed" required />
      </label>
      <label>
        Tags (comma separated)
        <input name="tags" placeholder="ai, research, robotics" />
      </label>
      <label>
        Description
        <textarea name="description" placeholder="Short description of the feed purpose" />
      </label>
      <button className="primary" type="submit">
        Save source
      </button>
    </form>
  );
};
