function StatusBadge({ status }) {
  //Match each status to its corresponding css class.
  const statusClasses = {
    open: "status-open",
    in_process: "status-in-progress",
    resolved: "status-resolved",
  };

  //Use the matching class, or a fallback for unexpected values.
  const badgeClass = statusClasses[status] || "status-unknown";

  //Covert the in_process into the readbale text "In Progress";
  const label = status.replace("_", " ");

  return <span className={`status-badge ${badgeClass}`}>{label}</span>;
}

export default StatusBadge;
