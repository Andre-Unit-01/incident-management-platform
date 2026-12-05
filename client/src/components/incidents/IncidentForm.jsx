import { useState } from "react";

function IncidentForm({ onCreateIncident, submitting }) {
  //Store the values entered into the form.
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    reportedBy: "",
    priority: "medium",
  });

  //Update the correct field when the user types of
  //select an option.
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  //Handle form submission
  async function handleSubmit(event) {
    event.preventDefault();

    //Ask the parent component to create the incident.
    const success = await onCreateIncident(formData);

    //Clear the form only  if the incident was created successfully.
    if (success) {
      setFormData({
        title: "",
        description: "",
        reportedBy: "",
        priority: "medium",
      });
    }
  }

  return (
    <section className="incident-form-section">
      <h2>Report an Incident</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Incident title</label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            minLength={3}
            maxLength={100}
            required
            placeholder="Example: Database connection failure"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            maxLength={2000}
            required
            placeholder="Describe what happened..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="reportedBy">Reported by</label>
          <input
            id="reportedBy"
            name="reportedBy"
            type="text"
            value={formData.reportedBy}
            onChange={handleChange}
            required
            placeholder="Your name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="priority">Priority</label>
          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <button type="submit" disabled={submitting}>
          {submitting ? "Creating..." : "Create Incident"}
        </button>
      </form>
    </section>
  );
}

export default IncidentForm;
