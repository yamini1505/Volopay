# SmartFollow

SmartFollow is a production-oriented customer relationship management platform for small businesses and agencies. It supports direct web management and real record operations through a separate MCP server connected to Claude.

## Architecture

```mermaid
flowchart LR
  U[Claude user] --> C[Claude MCP connector]
  C -->|Streamable HTTP| M[SmartFollow MCP server]
  M -->|REST| B[Express backend]
  W[React web application] -->|REST / Axios| B
  B -->|Mongoose| D[(MongoDB Atlas)]
```

SmartFollow contains no AI model or AI API integration. Claude performs natural-language reasoning and calls MCP tools; the MCP server only forwards validated tool requests to the Express API.

## Features

- Customer CRUD, search, status filtering, sorting, and pagination-ready API
- Dashboard statistics calculated from MongoDB
- Today, overdue, upcoming, and converted follow-up views
- Responsive white SaaS interface
- MCP tools for adding, listing, getting, updating, deleting, and scheduling customers
- UTC-aware follow-up date handling
- Request validation, rate limiting, CORS configuration, and health endpoints

## Folder structure

```text
SmartFollow/
├── frontend/       React + Vite CRM interface
├── backend/        Express REST API and Mongoose models
├── mcp-server/     Official MCP SDK Streamable HTTP server
├── .gitignore
└── README.md
```

## Local setup

### 1. MongoDB

Create a MongoDB Atlas cluster or use a local MongoDB instance. Add a database user and obtain a connection string.

### 2. Backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run dev
```

Set `MONGO_URI` and `FRONTEND_URL=http://localhost:5173` in `backend/.env`.

### 3. Frontend

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

### 4. MCP server

```powershell
cd mcp-server
Copy-Item .env.example .env
npm install
npm run dev
```

Set `BACKEND_URL=http://localhost:5000`. The MCP endpoint is `http://localhost:3001/mcp`.

## MCP tools

| Tool | Description |
|---|---|
| `add_customer` | Add a customer |
| `list_customers` | Search/filter customers |
| `get_customer` | Retrieve a customer by ObjectId |
| `update_customer` | Update supplied customer fields |
| `delete_customer` | Permanently delete a customer |
| `get_dashboard_stats` | Return live dashboard statistics |
| `schedule_follow_up` | Set a follow-up date and optional notes |

Deleting a customer is marked destructive. Claude should confirm user intent before invoking it.

## Connect to Claude

1. Deploy the MCP server publicly.
2. Open Claude's connector/settings UI.
3. Add a custom remote MCP connector using the public Streamable HTTP endpoint, for example `https://smartfollow-mcp.onrender.com/mcp`.
4. Approve the connector.
5. Ask Claude: "Add a new customer named Rahul Kumar..."
6. Claude discovers `add_customer`, calls it, and receives the real MongoDB record.

No Anthropic API key or AI key belongs in this repository or server.

## REST API

Base URL: `/api/customers`

- `POST /` - create a customer
- `GET /` - list/search/filter customers
- `GET /stats` - dashboard statistics
- `GET /follow-ups` - today, overdue, upcoming, converted lists
- `GET /:id` - retrieve
- `PUT /:id` - update
- `DELETE /:id` - delete

Health endpoints:

- Backend: `GET /health`
- MCP: `GET /health`

## Deployment

### One-service public deployment

The repository includes `render.yaml` for a combined Render web service. This deployment serves:

- `/` - React dashboard
- `/api/customers*` - REST API
- `/mcp` - Streamable HTTP MCP endpoint
- `/health` - health check

In the Render dashboard:

1. Create a new Blueprint from this GitHub repository.
2. Set `MONGODB_URI` to the MongoDB Atlas connection string.
3. Set `FRONTEND_URL` to the final Render public URL.
4. Set `NODE_ENV=production`.
5. Deploy and verify `/health`, `/mcp`, and `/api/customers/stats`.

`render.yaml` uses `npm run build --prefix frontend` and starts `node backend/server.js`.

### MongoDB Atlas

1. Create a database and database user.
2. Add the Render services' outbound IP policy or use Atlas Network Access for the deployment environment.
3. Set `MONGO_URI` in the backend service.

### Render backend

- Root directory: `backend`
- Build: `npm install`
- Start: `npm start`
- Environment: `MONGO_URI`, `FRONTEND_URL=https://<vercel-app>.vercel.app`

### Render MCP server

- Root directory: `mcp-server`
- Build: `npm install && npm run build`
- Start: `npm start`
- Environment: `BACKEND_URL=https://<render-backend>.onrender.com`
- Test: `GET /health` and MCP POST at `/mcp`

### Vercel frontend

- Root directory: `frontend`
- Framework preset: Vite
- Build: `npm run build`
- Output: `dist`
- Environment: `VITE_API_URL=https://<render-backend>.onrender.com/api`

The public URLs must be tested before reporting deployment success.

## Testing checklist

1. Add a customer in the frontend.
2. Refresh and verify the record in MongoDB.
3. Edit and verify the update in MongoDB and frontend.
4. Delete and verify the record is removed.
5. Add a customer through Claude and verify it in the frontend.
6. List customers through Claude.
7. Update a customer's interest through Claude.
8. Verify the updated value in MongoDB and frontend.
9. Verify dashboard and follow-up statistics.
10. Test MCP at `/health` and `/mcp`.

Example backend commands:

```powershell
Invoke-RestMethod -Method Post -ContentType 'application/json' -Body '{"name":"Rahul Kumar","email":"rahul@gmail.com","phone":"9876543210","company":"ABC Technologies","interest":"Website development","status":"New","notes":"Demo customer"}' -Uri 'http://localhost:5000/api/customers'
Invoke-RestMethod 'http://localhost:5000/api/customers/stats'
```

## Five-minute Volopay demo plan

1. **Introduction (45 seconds)** - Introduce yourself and professional background.
2. **Best work (30 seconds)** - Highlight a related engineering or product achievement.
3. **Why SmartFollow wins (60 seconds)** - Explain customer tracking pain, target users, and why a structured CRM plus MCP is more useful than conversation alone.
4. **Live demo (120 seconds)** - Connect Claude, request a customer, show the MCP tool call, open SmartFollow, locate the customer, edit it, and show the updated frontend/backend result.
5. **Business model (45 seconds)** - Discuss hosting costs, subscription tiers, first 100 customers, and a conservative 1-year/3-year growth plan.
