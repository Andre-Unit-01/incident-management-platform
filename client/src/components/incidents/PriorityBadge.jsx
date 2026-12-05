function PriorityBadge({ priority }) {
  //Match each priority to its corresponding CSS class.
  const priorityClasses = {
    low: "priority-low",
    medium: "priority-medium",
    high: "priority-high",
    critical: "priority-critical",
  };

  //Use the matching class, or a fallback for unexpect values.
  const badgeClass = priorityClasses[priority] || "priority-unknown";

  return <span className={`priority-badge ${badgeClass}`}>{priority}</span>;
}

export default PriorityBadge;
