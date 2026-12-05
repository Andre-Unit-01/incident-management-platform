function FilterBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
}) {
  return (
    <section className="filter-bar" aria-label="Incident filters">
      {/* Search incidents by title or description */}
      <div className="filter-group">
        <label htmlFor="incident-search">Search incidents</label>

        <input
          id="incident-search"
          type="search"
          placeholder="Search incidents..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      {/* Filter incidents by their current status. */}
      <div className="filter-group">
        <label htmlFor="status-filter">Status</label>

        <select
          id="status-filter"
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {/* Filter incidents by priority. */}
      <div className="filter-group">
        <label htmlFor="priority-filter">Priority</label>

        <select
          id="priority-filter"
          value={priority}
          onChange={(event) => onPriorityChange(event.target.value)}
        >
          <option value="all">All priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>
    </section>
  );
}

export default FilterBar;
