# Incident Management Platform

A full-stack incident management dashboard for reporting, prioritizing, tracking, and monitoring incidents. The application is intended as a shared development or demonstration workspace for small teams and is not a secure production incident system.

## Project Overview

The Incident Management Platform provides a central interface for:

- recording incidents;
- viewing and filtering the incident list;
- changing status and priority;
- reviewing incident-specific activity; and
- observing updates across open browser sessions.

React provides the dashboard interface, Express exposes a REST API, MongoDB stores incidents through Mongoose, and Socket.IO distributes create and update events to connected clients. There is no authentication or authorization layer in the current implementation.

## Features

### Implemented

- **Create incidents** with a title, description, reporter name, and priority.
- **View incidents** in a dashboard loaded from MongoDB.
- **Update incident status** between `open`, `in_progress`, and `resolved`.
- **Update incident priority** between `low`, `medium`, `high`, and `critical`.
- **Filter incidents by status** with all, open, in-progress, and resolved options.
- **Filter incidents by priority** with all, low, medium, high, and critical options.
- **Search incidents** by title or description using client-side matching.
- **Dashboard statistics** for total, open, in-progress, and resolved incidents.
- **Incident activity history** for creation and status or priority changes.
- **Global recent activity feed** combining activity entries from all loaded incidents.
- **Real-time updates** through `incident:created` and `incident:updated` Socket.IO events.
- **Connection status indicator** for connected and disconnected states.
- **Automatic synchronization after reconnection**, which refetches incidents and merges the latest records into React state.
- **MongoDB persistence** through Mongoose.
- **Input validation and API error handling** for missing fields, invalid values, invalid IDs, Mongoose validation errors, duplicates, and unknown routes.
- **Responsive layout** with desktop, tablet, and mobile CSS rules.

### Planned

The following features are not implemented in this repository:

- authentication and role-based access control;
- incident assignment and ownership;
- comments or discussion threads;
- notifications and automated escalation;
- pagination or server-side search;
- automated unit, integration, and end-to-end tests;
- audit logging beyond embedded incident activity;
- deployment automation and production infrastructure.

## Technology Stack

### Frontend

| Technology | Purpose |
| --- | --- |
| React 19 | Component-based dashboard UI |
| Vite 8 | Development server and production build |
| React DOM 19 | React rendering |
| Socket.IO Client 4 | Real-time browser connection |
| Lucide React | Icon component library |
| ESLint | JavaScript and React linting |

### Backend

| Technology | Purpose |
| --- | --- |
| Node.js | JavaScript runtime |
| Express 5 | REST API and middleware |
| Mongoose 9 | MongoDB schemas, validation, and persistence |
| Socket.IO 4 | Real-time server events |
| CORS | Cross-origin HTTP configuration |
| Helmet | Security-related response headers |
| dotenv | Environment variable loading |
| Nodemon | Backend development auto-restart |

### Database

MongoDB is accessed through Mongoose. A local MongoDB instance or MongoDB Atlas connection is supported through `MONGODB_URI`.

### Real-Time Communication

Socket.IO 4 is attached to the same HTTP server as Express. Browser clients receive create and update events without polling.

### Development Tools

- pnpm lockfiles are present in both applications.
- npm `package-lock.json` files are also present.
- Vite provides the frontend development and build commands.
- Nodemon provides backend development auto-restart.

## Application Architecture

```mermaid
flowchart LR
    Dashboard[React Dashboard]
    API[Express REST API]
    DB[(MongoDB)]
    Socket[Socket.IO Server]
    Controllers[Express Controllers]
    Clients[Connected React Clients]

    Dashboard -->|HTTP REST requests| API
    API -->|Mongoose operations| DB
    Dashboard <-->|WebSocket and fallback transports| Socket
    Controllers -->|incident:created / incident:updated| Socket
    Socket -->|Real-time events| Clients
```

The React application first loads incidents with `GET /api/incidents`. Creating or updating an incident uses the REST API, and Express validates and persists the change in MongoDB before emitting a Socket.IO event. All connected clients receive the event and merge the returned incident into local React state. The Socket.IO connection also refetches incidents after a reconnect so state is synchronized with MongoDB.

## Project Structure

```text
incident-management-platform/
├── .gitignore
├── todo.md
├── client/
│   ├── .env
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── pnpm-lock.yaml
│   ├── vite.config.js
│   ├── eslint.config.js
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       ├── socket.js
│       ├── api/
│       │   └── incidents.js
│       ├── assets/
│       │   ├── hero.png
│       │   ├── react.svg
│       │   └── vite.svg
│       ├── components/
│       │   ├── dashboard/
│       │   │   └── StatCard.jsx
│       │   ├── incidents/
│       │   │   ├── ActivityFeed.jsx
│       │   │   ├── FilterBar.jsx
│       │   │   ├── IncidentCard.jsx
│       │   │   ├── IncidentForm.jsx
│       │   │   ├── PriorityBadge.jsx
│       │   │   └── StatusBadge.jsx
│       │   └── layout/
│       │       └── Header.jsx
│       └── hooks/
└── server/
    ├── .env
    ├── .env.example
    ├── package.json
    ├── package-lock.json
    ├── pnpm-lock.yaml
    └── src/
        ├── server.js
        ├── config/
        │   └── db.js
        ├── controllers/
        │   └── incidentController.js
        ├── models/
        │   └── Incident.js
        └── routes/
            └── incidentRoutes.js
```

Key responsibilities:

- `client/src/App.jsx` owns dashboard state, API loading, filtering, statistics, and Socket.IO listeners.
- `client/src/api/incidents.js` contains the browser REST API helper functions.
- `client/src/socket.js` creates the shared, manually controlled Socket.IO client.
- `server/src/server.js` initializes Express, Socket.IO, middleware, routes, and server startup.
- `server/src/config/db.js` validates and establishes the MongoDB connection.
- `server/src/controllers/incidentController.js` implements request validation and incident CRUD operations.
- `server/src/models/Incident.js` defines the Mongoose schema and embedded activity entries.
- `server/src/routes/incidentRoutes.js` maps incident endpoints to controller functions.

## Installation and Setup

### Prerequisites

- Node.js and npm or pnpm
- MongoDB running locally, or a MongoDB Atlas connection string
- Git

The repository contains both npm and pnpm lockfiles. The commands below use pnpm consistently. npm equivalents can be used with `npm install`, `npm run dev`, and `npm start`.

### 1. Obtain the project

```bash
git clone <repository-url>
cd incident-management-platform
```

If you already downloaded the project, open its root directory and continue.

### 2. Install backend dependencies

```bash
cd server
pnpm install
```

### 3. Install frontend dependencies

```bash
cd ../client
pnpm install
```

### 4. Configure environment variables

Create `server/.env` and `client/.env` using the examples below. The `.env` files are ignored by Git.

#### Backend: `server/.env`

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/incident_management
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas, use a placeholder-style Atlas URI:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/incident_management?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

Do not commit real usernames or passwords.

#### Frontend: `client/.env`

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Restart Vite after changing `VITE_*` variables.

### 5. Start MongoDB

For a local MongoDB installation, start the MongoDB service and confirm that the database can accept connections. The application does not create or seed a database; Mongoose creates the incident collection when data is first saved.

For MongoDB Atlas, permit the application's network location in Atlas network access settings and place the Atlas connection string in `MONGODB_URI`.

### 6. Start the backend

```bash
cd server
pnpm run dev
```

The server starts only after MongoDB connects successfully. It listens on `PORT` or port `5000` by default.

For a process without Nodemon:

```bash
pnpm start
```

### 7. Start the frontend

In a separate terminal:

```bash
cd client
pnpm run dev
```

Open the Vite URL, normally `http://localhost:5173`.

## Environment Variables

### Backend

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `MONGODB_URI` | Yes | None | MongoDB connection string used by Mongoose |
| `PORT` | No | `5000` | HTTP and Socket.IO listening port |
| `CLIENT_URL` | No | `http://localhost:5173` | Allowed Socket.IO browser origin |

`server/.env.example` also lists `MONGODB_USERNAME` and `MONGODB_PASSWORD`, but the current source does not read or require those variables. `MONGODB_URI` is the only database environment variable used by the implementation.

### Frontend

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `VITE_API_URL` | Yes for API calls | None | Express API base URL, normally `http://localhost:5000/api` |
| `VITE_SOCKET_URL` | Yes for real-time updates | None | Socket.IO server URL, normally `http://localhost:5000` |

There is no checked-in `client/.env.example`; the `.env` block above is the verified configuration shape.

## API Documentation

Base URL: `http://localhost:5000/api`

Success responses use `success: true`. The centralized error middleware returns `success: false` and a human-readable `message`.

### Health check

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check whether the HTTP API is responding |

**Response `200`**

```json
{
  "success": true,
  "message": "API is healthy."
}
```

```bash
curl http://localhost:5000/api/health
```

### Get all incidents

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/incidents` | Return incidents sorted by descending `updatedAt` |

Optional exact-match query parameters:

- `status=open`, `status=in_progress`, or `status=resolved`
- `priority=low`, `priority=medium`, `priority=high`, or `priority=critical`

**Response `200`**

```json
{
  "success": true,
  "count": 1,
  "data": []
}
```

```bash
curl "http://localhost:5000/api/incidents"
curl "http://localhost:5000/api/incidents?status=open&priority=high"
```

Invalid filter values return `400` with a message such as `Invalid incident status filter.` or `Invalid incident priority filter.`

### Get one incident

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/incidents/:id` | Return one incident by MongoDB ObjectId |

```bash
curl http://localhost:5000/api/incidents/<incident-id>
```

**Response `200`**

```json
{
  "success": true,
  "data": {}
}
```

Common errors:

- `400 Invalid incident ID.`
- `404 Incident not found.`

### Create an incident

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/incidents` | Validate and persist a new incident |

**Required body fields**

| Field | Type | Rules |
| --- | --- | --- |
| `title` | String | 3–100 characters |
| `description` | String | 1–2,000 characters |
| `reportedBy` | String | 2–100 characters |
| `priority` | String, optional | `low`, `medium`, `high`, or `critical`; defaults to `medium` |

Unexpected fields are rejected.

```bash
curl -X POST http://localhost:5000/api/incidents \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Database connection failure",
    "description": "The primary application database is unreachable.",
    "reportedBy": "Example Operator",
    "priority": "critical"
  }'
```

**Response `201`**

```json
{
  "success": true,
  "message": "Incident created successfully.",
  "data": {}
}
```

Common errors include `400` validation responses and Mongoose `400 Validation failed.` responses. After a successful save, the server emits `incident:created`.

### Update an incident

| Method | Route | Description |
| --- | --- | --- |
| `PATCH` | `/api/incidents/:id` | Update allowed incident fields and append activity |

Allowed body fields:

| Field | Type | Rules |
| --- | --- | --- |
| `title` | String | 3–100 characters |
| `description` | String | 1–2,000 characters |
| `priority` | String | `low`, `medium`, `high`, or `critical` |
| `status` | String | `open`, `in_progress`, or `resolved` |
| `actor` | String | 2–100 characters; activity metadata, not an Incident document field |

At least one incident field must be supplied. `reportedBy` cannot be changed through this route in the current implementation.

```bash
curl -X PATCH http://localhost:5000/api/incidents/<incident-id> \
  -H "Content-Type: application/json" \
  -d '{
    "status": "in_progress",
    "priority": "high",
    "actor": "Example Operator"
  }'
```

**Response `200`**

```json
{
  "success": true,
  "message": "Incident updated successfully.",
  "data": {}
}
```

Common errors:

- `400 Invalid incident ID.`
- `400 No incident fields provided to update.`
- `400` for invalid title, description, priority, status, or actor values
- `404 Incident not found.`
- `409` for duplicate database values
- `500 Internal server error.`
- `404 Route not found.` for unmatched routes

## Database Model

The Mongoose model is exported as `Incident` and stored in the `incidents` collection by Mongoose naming conventions.

| Field | Type | Validation and behavior |
| --- | --- | --- |
| `title` | String | Required, trimmed, minimum 3 characters, maximum 100 characters |
| `description` | String | Required, trimmed, maximum 2,000 characters |
| `priority` | String | Enum: `low`, `medium`, `high`, `critical`; default `medium` |
| `status` | String | Enum: `open`, `in_progress`, `resolved`; default `open` |
| `reportedBy` | String | Required, trimmed |
| `activity` | Array of subdocuments | Initial and subsequent incident activity entries |
| `activity.action` | String | Required and trimmed |
| `activity.message` | String | Required and trimmed |
| `activity.actor` | String | Required and trimmed |
| `activity.createdAt` | Date | Defaults to `Date.now` |
| `createdAt` | Date | Added automatically by Mongoose timestamps |
| `updatedAt` | Date | Added automatically by Mongoose timestamps |

Creation appends an activity entry with action `created`, message `Incident created.`, and the reporter name as actor. Status or priority changes append activity entries only when the value actually changes.

## Real-Time Communication

### Connection lifecycle

`client/src/socket.js` creates one Socket.IO client with `autoConnect: false`. `App.jsx` registers connection and incident listeners, calls `socket.connect()`, and removes all listeners and disconnects in the component cleanup function.

```jsx
socket.on("connect", onConnect);
socket.on("disconnect", onDisconnect);
socket.on("incident:created", onIncidentCreated);
socket.on("incident:updated", onIncidentUpdated);

socket.connect();
```

The header indicator is set to connected on `connect` and disconnected on `disconnect`.

### Event payloads

Both server events wrap a complete saved incident document:

```json
{
  "incident": {}
}
```

- `incident:created` is emitted after a successful `POST /api/incidents` save.
- `incident:updated` is emitted after a successful `PATCH /api/incidents/:id` save.

### React listeners

The React listeners call `upsertIncident`, which replaces an incident already in state or prepends a newly created incident:

```jsx
function onIncidentCreated(data) {
  upsertIncident(data.incident);
}

function onIncidentUpdated(data) {
  upsertIncident(data.incident);
}
```

### Synchronization and reconnection

Socket.IO events provide immediate state updates. On every successful connection or reconnection, the client fetches all incidents again and merges them with existing state by `_id`, then sorts by descending `updatedAt`. This helps restore state after a disconnected period.

### Connection cleanup

When `App` unmounts, the application removes the four registered listeners and calls `socket.disconnect()`. The shared client is also manually controlled rather than connecting when imported.

## Testing

No automated test suite or test script is currently present. The following manual verification is recommended:

### Backend startup

1. Configure `server/.env`.
2. Start MongoDB.
3. Run `pnpm run dev`.
4. Confirm MongoDB and server startup messages.
5. Open `http://localhost:5000/api/health`.

The backend package provides `pnpm run check`, which passed for the current JavaScript entry points in a syntax validation run.

### API functionality

1. Use `GET /api/incidents` and confirm `success: true`.
2. Create an incident with `POST /api/incidents`.
3. Fetch it with `GET /api/incidents/:id`.
4. Update its status and priority with `PATCH /api/incidents/:id`.
5. Verify invalid IDs and invalid enum values return appropriate `400` responses.

### Incident creation

1. Start both applications.
2. Submit valid values through **Report an Incident**.
3. Confirm the incident appears in the incident list, statistics, and MongoDB.
4. Confirm the form clears after success.

### Incident updates

1. Select an incident status.
2. Confirm the card, dashboard counts, status badge, and activity history change.
3. Select a priority and verify the same synchronization behavior.

### Real-time synchronization

1. Open the dashboard in two browser windows.
2. Create or update an incident in one window.
3. Confirm the other window updates without a refresh.
4. Verify both windows receive the matching incident payload.

### Disconnection and reconnection

1. Stop the backend or disconnect network access.
2. Confirm the header changes to `Disconnected`.
3. Restart the backend or restore network access.
4. Confirm the header changes to `Connected`.
5. Confirm the dashboard refetches and reconciles incidents.

## Screenshots

### Main dashboard

<!-- Add a screenshot of the main dashboard here. -->

### Incident creation form

<!-- Add a screenshot of the Report an Incident form here. -->

### Incident cards

<!-- Add screenshots of open, in-progress, and resolved incident cards here. -->

### Activity feed

<!-- Add a screenshot of incident and global activity entries here. -->

### Real-time synchronization

<!-- Add side-by-side screenshots of two browser windows updating through Socket.IO here. -->

## Future Improvements

The following are planned enhancements rather than completed functionality:

- Add authentication and role-based access control.
- Add incident assignment to individuals or teams.
- Add incident comments and discussion history.
- Add email, SMS, or push notifications.
- Add pagination and server-side filtering for larger datasets.
- Add automated API, component, and end-to-end tests.
- Add deployment configuration and CI/CD.
- Add durable audit logs and audit-log search.
- Add private evidence or file attachment support.
- Add data export and operational analytics.

## Author

**[Your Name]**

- LinkedIn: [Add your LinkedIn profile]
- GitHub: [Add your GitHub profile]
- Portfolio: [Add your portfolio URL]
# incident-management-platform
