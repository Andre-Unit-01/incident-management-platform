import PriorityBadge from "./PriorityBadge.jsx";
import StatusBadge from "./StatusBadge.jsx";
import ActivityFeed from "./ActivityFeed.jsx";

function IncidentCard({
  incident,
  onUpdateIncident,
  isUpdating = false,
  updatesLocked = false,
}) {
  // Convert the updatedAt date into a readable format.
  const updatedAt = new Date(incident.updatedAt).toLocaleString();

  return (
    <article className="incident-card">
      {/* Display the incident title. */}
      <h3>{incident.title}</h3>

      {/* Display the incident description. */}
      <p>{incident.description}</p>

      {/* Display priority and status using reusable badges. */}
      <div className="incident-badges">
        <PriorityBadge priority={incident.priority} />
        <StatusBadge status={incident.status} />
      </div>

      {/* Display who reported the incident. */}
      <p>
        <strong>Reported by:</strong> {incident.reportedBy}
      </p>

      {/* Display when the incident was last updated. */}
      <p>
        <strong>Last updated:</strong>{" "}
        <time dateTime={incident.updatedAt}>{updatedAt}</time>
      </p>

      {/* Controls for updating the incident. */}
      <div className="incident-controls">
        <label htmlFor={`status-${incident._id}`}>Status</label>

        <select
          id={`status-${incident._id}`}
          value={incident.status}
          disabled={updatesLocked}
          onChange={(event) =>
            onUpdateIncident(incident._id, {
              status: event.target.value,
            })
          }
        >
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>

        <label htmlFor={`priority-${incident._id}`}>Priority</label>

        <select
          id={`priority-${incident._id}`}
          value={incident.priority}
          disabled={updatesLocked}
          onChange={(event) =>
            onUpdateIncident(incident._id, {
              priority: event.target.value,
            })
          }
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      {/* Tell the user when this incident is being updated. */}
      {isUpdating && <p role="status">Saving changes...</p>}

      {/* Display this incident's activity history. */}
      <ActivityFeed activity={incident.activity} />
    </article>
  );
}

export default IncidentCard;
