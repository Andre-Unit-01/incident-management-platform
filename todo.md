# Real-Time Incident Management Platform — Build Checklist

**Stack:** React, Node.js, Express, Socket.IO, MongoDB, Mongoose  
**Target:** A complete, portfolio-ready MVP that can be built in one focused day (approximately 7–8 hours).

Build one shared incident dashboard. A user must be able to create an incident, see all incidents, change an
incident's status and priority, and see changes appear in other open browser sessions without refreshing the page.

> **Important limitation:** This first version is a shared demo workspace, not a secure production incident system.
> There is no authentication, so anyone who can reach the app can view and modify its incidents. Do not put private or sensitive incident data into it. Add authentication and authorization before using it with real users.

## 2. Decide how the application works

### Main user flow

1. A user opens the dashboard.
2. React requests the current incidents from the Express REST API.
3. The API reads the incidents from MongoDB and returns them.
4. React displays the incident list, summary counts, and activity feed.
5. A user submits the new-incident form.
6. Express validates the input and saves the incident in MongoDB.
7. After the save succeeds, the server emits `incident:created` through Socket.IO.
8. Every connected browser receives the event and updates its dashboard.
9. A user changes an incident's status or priority.
10. Express updates MongoDB, records an activity entry, and emits `incident:updated`.
11. Every connected browser updates the affected incident and its dashboard counts.

### Data model

Create one `Incident` Mongoose model with these fields:

| Field         | Type                  | Rules                                                           |
| ------------- | --------------------- | --------------------------------------------------------------- |
| `title`       | String                | Required; trim whitespace; 5–120 characters                     |
| `description` | String                | Required; trim whitespace; 10–2,000 characters                  |
| `priority`    | String                | `low`, `medium`, `high`, or `critical`; default `medium`        |
| `status`      | String                | `open`, `in_progress`, or `resolved`; default `open`            |
| `reportedBy`  | String                | Required; trim whitespace; 2–60 characters                      |
| `activity`    | Array of subdocuments | Each entry stores `action`, `message`, `actor`, and `createdAt` |
| `createdAt`   | Date                  | Managed by Mongoose timestamps                                  |
| `updatedAt`   | Date                  | Managed by Mongoose timestamps                                  |

Enable Mongoose timestamps so `createdAt` and `updatedAt` are maintained automatically. Add an initial activity entry when an incident is created. When status or priority changes, append a short activity message such as `Status changed from Open to In Progress`.

For this MVP, the activity feed is derived from the embedded activity entries on the incidents returned by the API. This avoids building a separate activity service or collection.

### REST API contract

Use the same response shape throughout the API:

- Success: `{ success: true, data: ... }`
- Failure: `{ success: false, message: "Human-readable error message" }`

| Method  | Endpoint             | Purpose                                 | Expected status        |
| ------- | -------------------- | --------------------------------------- | ---------------------- |
| `GET`   | `/api/health`        | Confirm that the server is running      | `200`                  |
| `GET`   | `/api/incidents`     | Return incidents, newest activity first | `200`                  |
| `GET`   | `/api/incidents/:id` | Return one incident                     | `200` or `404`         |
| `POST`  | `/api/incidents`     | Validate and create an incident         | `201` or `400`         |
| `PATCH` | `/api/incidents/:id` | Update allowed incident fields          | `200`, `400`, or `404` |

Only allow `title`, `description`, `priority`, `status`, and `reportedBy` to be changed through the update route. Reject invalid status and priority values. Do not create a delete route for the day-one MVP; resolving an incident is enough for the core workflow.

### Socket.IO event contract

| Direction        | Event              | Payload        | When it is sent                                |
| ---------------- | ------------------ | -------------- | ---------------------------------------------- |
| Server → clients | `incident:created` | `{ incident }` | After a new incident is successfully saved     |
| Server → clients | `incident:updated` | `{ incident }` | After an incident update is successfully saved |

Use these exact event names on both the server and client. Persist the change in MongoDB **before** emitting the event. REST is the source of truth; Socket.IO informs connected clients that the saved data changed.

## 3. Build schedule

| Step | Work                                              |     Time target |
| ---- | ------------------------------------------------- | --------------: |
| 1    | Create the project and install dependencies       |          35 min |
| 2    | Configure Express and MongoDB                     |          50 min |
| 3    | Build and verify the REST API                     |          60 min |
| 4    | Add Socket.IO to the server                       |          40 min |
| 5    | Build the React dashboard structure and layout    |          75 min |
| 6    | Implement incident creation, filters, and updates |          65 min |
| 7    | Connect real-time events to React                 |          45 min |
| 8    | Test, fix, and polish the application             |          50 min |
| 9    | Write the README and verify the finished project  |          20 min |
|      | **Planned build time**                            | **7 hr 20 min** |

Keep roughly 40 minutes as a buffer. Do not spend the day tuning colors, adding animations, or building features outside the agreed scope.

---

# Implementation checklist

## Step 1 — Create the project and install dependencies

**Goal:** Have a working React client and Node/Express server in separate folders.

- [x] Create a root folder named `incident-management-platform`.
- [x] Inside it, create a `server` folder.
- [x] Create the React app inside a `client` folder using Vite:

  ```bash
  npm create vite@latest client -- --template react
  ```

- [x] Enter the `client` folder and install the frontend dependencies:

  ```bash
  cd client
  npm install
  npm install socket.io-client lucide-react
  ```

- [x] Return to the root folder, enter `server`, and initialize Node:

  ```bash
  cd ../server
  npm init -y
  ```

- [x] Install backend dependencies:

  ```bash
  npm install express mongoose socket.io cors dotenv helmet
  npm install -D nodemon
  ```

- [x] Configure the server package to use ES modules by adding `"type": "module"` to `server/package.json`.
- [x] Add a development script such as `"dev": "nodemon src/server.js"` to `server/package.json`.
- [x] Add a start script such as `"start": "node src/server.js"`.
- [x] Create a root `.gitignore` that ignores `node_modules`, `.env`, `dist`, and log files.
- [x] Initialize Git in the root folder if this is a new repository.

### Target folder structure

Create this structure as you work. You do not need to create every file at the beginning.

```text
incident-management-platform/
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   └── incidents.js
│   │   ├── components/
│   │   │   ├── ActivityFeed.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── IncidentCard.jsx
│   │   │   ├── IncidentForm.jsx
│   │   │   ├── PriorityBadge.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── hooks/
│   │   │   └── useIncidents.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   └── incidentController.js
│   │   ├── models/
│   │   │   └── Incident.js
│   │   ├── routes/
│   │   │   └── incidentRoutes.js
│   │   └── server.js
│   ├── .env
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

**Checkpoint:** `client` can start with `npm run dev`, and the server dependencies are installed. Do not move on until both project folders are set up.

## Step 2 — Configure Express and MongoDB

**Goal:** Start the API server and establish a MongoDB connection.

### Environment variables

- [x] Create `server/.env`:

  ```env
  PORT=5000
  MONGODB_URI=mongodb://127.0.0.1:27017/incident_management
  CLIENT_URL=http://localhost:5173
  ```

- [x] If using MongoDB Atlas instead of a local MongoDB server, put the Atlas connection string in `MONGODB_URI`.
- [x] Create `server/.env.example` with the variable names and safe example values, but never put real credentials in it.
- [x] Create `client/.env`:

  ```env
  VITE_API_URL=http://localhost:5000/api
  VITE_SOCKET_URL=http://localhost:5000
  ```

- [x] Keep `.env` files out of Git. Restart Vite after changing a client environment variable.

### Database connection

- [x] Create `server/src/config/db.js`.
- [x] Import Mongoose.
- [x] Write an asynchronous function that connects using `process.env.MONGODB_URI`.
- [x] Log a clear success message when MongoDB connects.
- [x] Log the connection error and stop startup if the database cannot connect.

### Express server

- [x] Create `server/src/server.js`.
- [x] Load environment variables with `dotenv` before reading `process.env`.
- [x] Create the Express app.
- [x] Add `helmet()` for basic HTTP security headers.
- [x] Configure `cors()` to allow the origin in `CLIENT_URL`.
- [x] Add `express.json()` to parse JSON request bodies.
- [x] Add `GET /api/health` returning a small JSON success response.
- [x] Create an HTTP server from the Express app. Socket.IO will attach to this HTTP server in Step 4.
- [x] Connect to MongoDB before calling `listen()`.
- [x] Start the server on `process.env.PORT`.

**Checkpoint:** Start the server and request `http://localhost:5000/api/health`. Confirm that the health endpoint responds and the MongoDB connection succeeds.

## Step 3 — Create the Incident model and REST API

**Goal:** Create, read, and update incidents through Express, with MongoDB persistence.

### Mongoose model

- [x] Create `server/src/models/Incident.js`.
- [x] Define the `title` field as required and trimmed, with a minimum and maximum length.
- [x] Define the `description` field as required and trimmed, with a reasonable maximum length.
- [x] Define `priority` with the allowed values `low`, `medium`, `high`, and `critical`; default it to `medium`.
- [x] Define `status` with the allowed values `open`, `in_progress`, and `resolved`; default it to `open`.
- [x] Define `reportedBy` as a required, trimmed string.
- [x] Define the embedded `activity` array. Each activity item should include an action, message, actor, and creation date.
- [x] Enable `{ timestamps: true }` in the schema.

### Routes and controller

- [x] Create `server/src/routes/incidentRoutes.js`.
- [x] Create `server/src/controllers/incidentController.js`.
- [x] Keep route definitions in the routes file and database/business logic in the controller.
- [x] Mount the router in `server.js` at `/api/incidents`.
- [x] Implement `GET /api/incidents` to return incidents sorted by `updatedAt` descending.
- [x] Implement optional exact-match status and priority filters using query parameters.
- [x] Implement `GET /api/incidents/:id` to return one incident or a `404` response.
- [x] Implement `POST /api/incidents`.
  - [x] Check required fields.
  - [x] Validate title, description, and reporter-name lengths.
  - [x] Validate the priority against the allowed values.
  - [x] Set the initial status to `open` unless a default is supplied by the schema.
  - [x] Add an initial activity entry such as `Incident created`.
  - [x] Save the incident to MongoDB.
  - [x] Return the created incident with HTTP `201`.
- [x] Implement `PATCH /api/incidents/:id`.
- [x] Find the incident or return `404`.
- [x] Only accept the fields allowed by the API contract.
- [x] Validate status and priority before saving.
- [x] Compare the previous and new values.
- [x] Append an activity entry when status or priority changes.
- [x] Save the updated incident and return it.
- [x] Use consistent JSON success and error response shapes.
- [x] Handle invalid MongoDB IDs without returning an unhandled server error.
- [x] Add a final error-handling middleware for unexpected errors.

### Verify the API before building the UI

Use Postman, Insomnia, Thunder Client, or `curl`.

- [x] `GET /api/health` returns `200`.
- [x] `GET /api/incidents` returns an empty array when there are no records.
- [x] `POST /api/incidents` creates a valid incident and returns `201`.
- [x] A request missing a required field returns `400` with a useful message.
- [x] An invalid priority or status is rejected.
- [x] `GET /api/incidents` returns the incident that was just created.
- [x] `GET /api/incidents/:id` returns the correct incident.
- [x] `PATCH /api/incidents/:id` changes its status or priority.
- [x] The update adds an activity entry.
- [x] Restarting the server does not remove the saved incident.

**Checkpoint:** The backend must work using an API client before you connect
React. This isolates backend bugs from frontend bugs.

## Step 4 — Add Socket.IO to the server

**Goal:** Broadcast database changes to every connected browser.

- [x] In `server/src/server.js`, import `Server` from `socket.io`.
- [x] Attach a Socket.IO server to the HTTP server created in Step 2.
- [x] Configure Socket.IO CORS to allow the client URL.
- [x] Add a connection handler that logs when a client connects and disconnects.
- [x] Make the Socket.IO server available to controllers, for example by storing it on the Express app with `app.set("io", io)`.
- [x] In the create controller, emit `incident:created` only after MongoDB successfully saves the new incident.
- [x] In the update controller, emit `incident:updated` only after MongoDB successfully saves the updated incident.
- [x] Send the saved incident in the event payload using the agreed shape: `{ incident }`.
- [x] Do not emit an event when validation or database saving fails.

**Checkpoint:** Connect a temporary Socket.IO client or use the React client later to confirm that
creating an incident produces `incident:created` and updating one produces `incident:updated`.

## Step 5 — Build the React dashboard structure

**Goal:** Build the page layout and reusable components before adding live behavior.

### API helper

- [x] Create `client/src/api/incidents.js`.
- [x] Read the API base URL from `import.meta.env.VITE_API_URL`.
- [x] Add functions for fetching incidents, fetching one incident, creating an incident, and updating an incident.
- [x] Use `fetch` or Axios consistently. For the one-day build, the browser's built-in `fetch` is sufficient.
- [x] Check `response.ok` and turn API error messages into usable JavaScript errors.
- [x] Keep HTTP request logic out of the visual components.

### Build the page components

- [x] Replace the starter Vite screen with the incident dashboard in `App.jsx`.
- [x] Build a header containing the application name and a connection-status indicator.
- [x] Build `StatCard.jsx` for the incident summary counts.
- [x] Build `IncidentForm.jsx` with title, description, reporter, and priority inputs.
- [x] Build `FilterBar.jsx` with status filters, priority filter, and a search input.
- [x] Build `IncidentCard.jsx` to display the incident title, description, priority, status, reporter, and last-updated time.
- [x] Build `PriorityBadge.jsx` for priority styling.
- [x] Build `StatusBadge.jsx` for status styling.
- [x] Build `ActivityFeed.jsx` for recent activity entries.
- [x] Use semantic HTML: buttons for actions, labels for inputs, and headings in a logical order.
- [x] Add a loading state while the first API request is running.
- [x] Add an empty state when there are no incidents.
- [x] Add a visible error message when the API request fails.

### Layout and visual hierarchy

- [x] Use a clear dashboard layout: header, summary cards, incident controls, incident list, and activity feed.
- [x] Make `Critical` and `High` priority visually distinguishable from lower priorities.
- [x] Keep status labels readable and consistent.
- [x] Make the create-incident form easy to find without dominating the dashboard.
- [x] Use a responsive layout: two columns on wider screens and one column on smaller screens.
- [x] Add visible focus styles so the app can be used with a keyboard.
- [x] Avoid spending time on elaborate animations or custom charting.

**Checkpoint:** The dashboard renders with sample local state, and the layout works at desktop and mobile widths. It is acceptable for the data to be temporary at this stage.

## Step 6 — Implement incident creation, filtering, and updates

**Goal:** Make the dashboard functional through the REST API.

### Initial data loading

- [x] Fetch incidents when the dashboard first mounts.
- [x] Store incidents in React state, preferably inside `useIncidents.js` or a clearly organized section of `App.jsx`.
- [x] Show loading while the request is in progress.
- [x] resolved Show an error state if the request fails.
- [x] Remove sample/mock records once API data is connected.

### Create incident

- [x] Control the form fields with React state.
- [x] Validate required inputs in the browser for quick feedback.
- [x] Submit the form to `POST /api/incidents`.
- [x] Disable the submit button while the request is processing.
- [x] Show an error message if the API rejects the request.
- [x] Clear the form after successful creation.
- [x] Add the returned incident to the UI. Socket.IO will also deliver this update in Step 7, so use an upsert helper to avoid duplicate cards.

### Update status and priority

- [x] Add a status selector to each incident card.
- [x] Add a priority selector to each incident card.
- [x] Send changes to `PATCH /api/incidents/:id`.
- [x] Update the UI using the incident returned by the API.
- [x] Prevent duplicate or overlapping requests while an update is saving.
- [x] Show a useful error if the update fails; do not pretend that an unsaved change succeeded.

### Filters, search, and dashboard counts

- [x] Add a status filter for all, open, in progress, and resolved incidents.
- [x] Add a priority filter for all, low, medium, high, and critical incidents.
- [x] Search the incidents already loaded in React by title and description using case-insensitive string matching.
- [x] Combine the selected filters rather than allowing one filter to override another.
- [x] Calculate summary counts from the current incident state instead of storing duplicate count state.
- [x] Derive the activity feed by flattening incident activity arrays and sorting entries by creation time, newest first.
- [x] Make sure a status or priority update changes the summary counts immediately after the API response is applied.

**Checkpoint:** You can create an incident, reload the page and still see it, filter/search incidents, and update status and priority through the UI.

## Step 7 — Connect Socket.IO to React

**Goal:** Keep multiple open dashboards synchronized without refreshing.

- [x] Create the Socket.IO client connection using `import.meta.env.VITE_SOCKET_URL`.
- [x] Establish one shared connection for the dashboard, not a new connection every time an incident card renders.
- [x] Track connection state and display `Connected` or `Disconnected` in the header.
- [x] Listen for `incident:created`.
- [x] Listen for `incident:updated`.
- [x] When either event arrives, update the incident state by its `_id`.
- [x] Write an `upsertIncident` helper that adds a new incident or replaces the matching incident without creating duplicates.
- [x] Ensure the dashboard counts, active filters, and activity feed are derived from the updated incident state.
- [x] Remove event listeners and disconnect the socket when the owning component unmounts.
- [x] Handle reconnection: after a reconnect, either refetch the incident list or verify that the Socket.IO reconnection is sufficient for your demo. Refetching is the safer simple option.
- [x] Do not use socket events as a replacement for the initial REST fetch.

### Real-time acceptance test

- [x] Open the app in two separate browser windows.
- [x]fix Create an incident in Window A.
- [x] Confirm it appears in Window B without refreshing.
- [x] Change the incident's priority in Window B.
- [x] Confirm the new priority and dashboard counts appear in Window A without refreshing.
- [x] Change its status and confirm the activity feed also updates in both windows.
- [x] Disconnect or stop the server and confirm the UI shows a disconnected state rather than claiming it is live.

**Checkpoint:** Two browser sessions stay synchronized through Socket.IO.
