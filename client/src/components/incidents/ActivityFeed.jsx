function ActivityFeed({ activity = [] }) {
  // Show a message when there are no activity records.
  if (activity.length === 0) {
    return (
      <section className="activity-feed">
        <h3>Activity History</h3>
        <p>No activity recorded yet.</p>
      </section>
    );
  }

  return (
    <section className="activity-feed">
      <h3>Activity History</h3>

      <ul>
        {activity.map((entry, index) => (
          <li key={entry._id || `${entry.createdAt}-${index}`}>
            <div className="activity-entry">
              <p>{entry.message}</p>

              <p>
                <strong>Action:</strong> {entry.action}
              </p>

              <p>
                <strong>Performed by:</strong> {entry.actor}
              </p>

              <time dateTime={entry.createdAt}>
                {new Date(entry.createdAt).toLocaleString()}
              </time>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ActivityFeed;
