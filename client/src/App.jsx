import "./App.css";

import { useEffect, useState, useRef } from "react";
import socket from "./socket.js";
import {
  getIncidents,
  createIncident,
  updateIncident,
} from "./api/incidents.js";
import Header from "./components/layout/Header.jsx";
import StatCard from "./components/dashboard/StatCard.jsx";
import IncidentCard from "./components/incidents/IncidentCard.jsx";
import FilterBar from "./components/incidents/FilterBar.jsx";
import IncidentForm from "./components/incidents/IncidentForm.jsx";
import ActivityFeed from "./components/incidents/ActivityFeed.jsx";

function App() {
  const updateLock = useRef(false);

  const [updateError, setUpdateError] = useState("");

  // Store the incidents returned by the backend.
  const [incidents, setIncidents] = useState([]);

  // Track whether the first API request is running.
  const [loading, setLoading] = useState(true);

  //Track whether a new incident is being submitted.
  const [submitting, setSubmitting] = useState(false);

  // Store an error message if the API request fails.
  const [error, setError] = useState("");

  //Track which incident is currently being update.
  const [updatingIncidentId, setUpdatingIncidentId] = useState(null);

  // Store the incident search text.
  const [search, setSearch] = useState("");

  // Store the selected status filter.
  const [status, setStatus] = useState("all");

  // Store the selected priority filter.
  const [priority, setPriority] = useState("all");

  //Track whether the dashboard is connected is connected to Socket.io
  const [isConnected, setIsConnected] = useState(false);

  //Add an incident if it is new, or replace it if it already exists.
  function upsertIncident(updatedIncident) {
    setIncidents((currentIncidents) => {
      // Check whether this incident is already in the array.
      const alreadyExists = currentIncidents.some(
        (incident) => incident._id === updatedIncident._id,
      );

      // If it exists, replace the old version.
      if (alreadyExists) {
        return currentIncidents.map((incident) =>
          incident._id === updatedIncident._id ? updatedIncident : incident,
        );
      }

      // If it is new, add it to the beginning.
      return [updatedIncident, ...currentIncidents];
    });
  }

  // Update an existing incident through the backend.
  async function handleUpdateIncident(id, updates) {
    // Check whether another incident update is already running.
    // If the lock is true, stop this function to prevent overlapping
    // requests.
    if (updateLock.current) {
      return;
    }

    // Turn on the lock immediately.
    // useRef changes immediately, unlike React state updates.
    updateLock.current = true;

    try {
      // Store the ID of the incident currently being updated.
      // React uses this to show the "Saving changes..." message.
      setUpdatingIncidentId(id);

      // Clear any error message from a previous update attempt.
      setUpdateError("");

      // Send the changes to the backend using the PATCH API request.
      // await pauses this function until the backend responds.
      const updatedIncident = await updateIncident(id, updates);

      // Update React state with the latest incident returned by the backend.
      // If the incident exists, replace it.
      // If it does not exist, add it to the beginning of the list.
      upsertIncident(updatedIncident);
    } catch (error) {
      // If the API request fails, save the error message.
      // The dashboard can display this message to the user.
      setUpdateError(error.message);
    } finally {
      // Release the lock whether the request succeeded or failed.
      // This allows another update request to run.
      updateLock.current = false;

      // Clear the updating incident ID.
      // React removes the "Saving changes..." message.
      setUpdatingIncidentId(null);
    }
  }

  // Fetch incidents when the dashboard first loads.
  useEffect(() => {
    async function fetchIncidents() {
      try {
        setLoading(true);
        setError("");

        const data = await getIncidents();

        setIncidents(data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchIncidents();
  }, []);

  useEffect(() => {
    // Handle a successful connection.
    // Handle initial connection and reconnection.
    async function onConnect() {
      setIsConnected(true);

      console.log("Socket.IO connected:", socket.id);

      try {
        console.log("Refreshing incidents after connection...");

        const latestIncidents = await getIncidents();

        setIncidents((currentIncidents) => {
          const incidentMap = new Map(
            currentIncidents.map((incident) => [incident._id, incident]),
          );

          latestIncidents.forEach((incident) => {
            incidentMap.set(incident._id, incident);
          });

          return Array.from(incidentMap.values()).sort(
            (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
          );
        });
      } catch (error) {
        console.error("Failed to refresh incidents:", error.message);
      }
    }
    // Handle a disconnected connection.
    function onDisconnect() {
      setIsConnected(false);
      console.log("Socket.IO disconnected");
    }

    // Handle a newly created incident.
    function onIncidentCreated(data) {
      console.log("New incident received:", data.incident);

      upsertIncident(data.incident);
    }

    // Handle an updated incident.
    function onIncidentUpdated(data) {
      console.log("Updated incident received:", data.incident);

      upsertIncident(data.incident);
    }

    // Register connection listeners.
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    // Register incident listeners.
    socket.on("incident:created", onIncidentCreated);
    socket.on("incident:updated", onIncidentUpdated);

    // Establish the connection.
    socket.connect();

    // Remove listeners and disconnect when App unmounts.
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("incident:created", onIncidentCreated);
      socket.off("incident:updated", onIncidentUpdated);

      socket.disconnect();
    };
  }, []);

  // Send a new incident to the backend.
  async function handleCreateIncident(newIncident) {
    try {
      setSubmitting(true);
      setError("");

      // Save the incident in MongoDB through the API.
      const createdIncident = await createIncident(newIncident);

      // Add the new incident to the beginning of the dashboard list.
      upsertIncident(createdIncident);

      return true;
    } catch (error) {
      setError(error.message);
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  const totalIncidents = incidents.length;

  const openIncidents = incidents.filter(
    (incident) => incident.status === "open",
  ).length;

  const inProgressIncidents = incidents.filter(
    (incident) => incident.status === "in_progress",
  ).length;

  const resolvedIncidents = incidents.filter(
    (incident) => incident.status === "resolved",
  ).length;

  const filteredIncidents = incidents.filter((incident) => {
    // Check whether the title or description contains the search text.
    const searchText = search.toLowerCase();

    const matchesSearch =
      incident.title.toLowerCase().includes(searchText) ||
      incident.description.toLowerCase().includes(searchText);

    // Check whether the incident matches the selected status.
    const matchesStatus = status === "all" || incident.status === status;

    // Check whether the incident matches the selected priority.
    const matchesPriority =
      priority === "all" || incident.priority === priority;

    // Keep the incident only if all three conditions match.
    return matchesSearch && matchesStatus && matchesPriority;
  });
  // Combine activity records from every incident.
  const allActivity = incidents
    .flatMap((incident) => incident.activity || [])
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <main className="dashboard">
      <Header isConnected={isConnected} />
      <section className="stat-grid">
        <StatCard
          title="Total Incidents"
          value={totalIncidents}
          description="All reported incidents"
        />
        <StatCard
          title="Open Incidents"
          value={openIncidents}
          description="Awaiting action"
        />

        <StatCard
          title="In Progress"
          value={inProgressIncidents}
          description="Currently being investigated"
        />

        <StatCard
          title="Resolved"
          value={resolvedIncidents}
          description="Successfully resolved"
        />
      </section>
      <section className="dashboard-content">
        <div className="main-content">
          {/* Search and filter incidents. */}
          <FilterBar
            search={search}
            onSearchChange={setSearch}
            status={status}
            onStatusChange={setStatus}
            priority={priority}
            onPriorityChange={setPriority}
          />
          <IncidentForm
            onCreateIncident={handleCreateIncident}
            submitting={submitting}
          />
          <h2>Incidents</h2>

          {loading && <p role="status">Loading incidents...</p>}

          {error && <p role="alert">{error}</p>}
          {updateError && <p role="alert">{updateError}</p>}

          {!loading && !error && filteredIncidents.length === 0 && (
            <p>No incidents match your search or filters.</p>
          )}

          {!loading && !error && filteredIncidents.length > 0 && (
            <div className="incident-list">
              {filteredIncidents.map((incident) => (
                <IncidentCard
                  key={incident._id}
                  incident={incident}
                  onUpdateIncident={handleUpdateIncident}
                  isUpdating={updatingIncidentId === incident._id}
                  updatesLocked={updatingIncidentId !== null}
                />
              ))}
            </div>
          )}
        </div>

        <aside className="sidebar">
          <h2>Recent Activity</h2>
          <ActivityFeed activity={allActivity} />
        </aside>
      </section>
    </main>
  );
}
// Check Code Review
export default App;
