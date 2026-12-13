# SmartFollow

SmartFollow is a customer relationship management platform for small businesses and agencies. Its production Render service serves the React dashboard, Express REST API, and official Model Context Protocol (MCP) Streamable HTTP endpoint from one domain, backed by MongoDB Atlas.

## Architecture

```mermaid
flowchart LR
  U[Claude user] --> C[Claude remote MCP connector]
  C -->|Streamable HTTP /mcp| M[backend/mcpServer.js]
  M -->|REST| B[Express backend]
  W[React web application] -->|REST / Axios| B
  B -->|Mongoose| D[(MongoDB Atlas)]
```

SmartFollow contains no AI model or AI API integration. Claude performs natural-language reasoning and calls MCP tools; the MCP server validates requests and forwards operations to the Express API.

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
├── backend/        Express API, Mongoose models, and MCP endpoint
├── package.json    Combined production build/start scripts
├── render.yaml     Render Blueprint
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

The frontend runs at `http://localhost:5173`. Its `.env.example` points to the local backend API. The MCP endpoint is served by the backend at `http://localhost:5000/mcp`; no separate MCP process is needed for this architecture.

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

1. In Claude, open **Customize > Connectors** and choose **+ Add > Add custom connector**.
2. Enter `https://smartfollow-ucua.onrender.com/mcp` and continue.
3. Keep the detected sign-in method. The current public deployment has no authentication configured, so select **No sign-in** if Claude asks.
4. Add the connector, then enable it for a chat using **+ > Connectors**.
5. Open the connector details and confirm these tools appear: `add_customer`, `list_customers`, `get_customer`, `update_customer`, `delete_customer`, `get_dashboard_stats`, and `schedule_follow_up`.
6. Ask Claude to add a test customer, then verify the record in the SmartFollow dashboard.

Claude account access is required. The MCP endpoint is publicly reachable and currently unauthenticated; do not use real or sensitive customer data until access control is added. Claude's remote connector makes a real server connection; this setup has not been verified from a Claude account yet.

No Anthropic API key or AI key belongs in this repository or server.

Example prompts (use test data):

- `add_customer`: "Add a test customer named Rahul Sharma with email rahul.sharma.demo@example.com."
- `list_customers`: "Search SmartFollow for Rahul Sharma and list the matching customer records."
- `get_customer`: "Find Rahul Sharma, then retrieve his full record by customer ID."
- `update_customer`: "Find Rahul Sharma and update his phone number to +91-90000-00002."
- `delete_customer`: "Find my Rahul Sharma demo record. Show me the record and ask me to confirm before deleting it."
- `get_dashboard_stats`: "Get the current SmartFollow dashboard statistics."
- `schedule_follow_up`: "Find Rahul Sharma and schedule a follow-up for 2026-12-22 with the note 'Demo follow-up'."

## REST API

Base URL: `/api/customers`

- `POST /` - create a customer
- `GET /` - list/search/filter customers
- `GET /stats` - dashboard statistics
- `GET /follow-ups` - today, overdue, upcoming, converted lists
- `GET /:id` - retrieve
- `PUT /:id` - update
- `DELETE /:id` - delete

Health check: `GET https://smartfollow-ucua.onrender.com/health`. The MCP endpoint itself is `POST https://smartfollow-ucua.onrender.com/mcp` using the MCP Streamable HTTP protocol; `/health` confirms backend availability, not Claude connectivity.

## Deployment

### Current Render deployment

The repository includes `render.yaml` for one Render web service. The production URLs are:

- Website: `https://smartfollow-ucua.onrender.com/`
- API: `https://smartfollow-ucua.onrender.com/api`
- MCP: `https://smartfollow-ucua.onrender.com/mcp`
- Health: `https://smartfollow-ucua.onrender.com/health`

In the Render service dashboard, set:

- `MONGODB_URI` - MongoDB Atlas connection string (secret; set only in Render)
- `NODE_ENV=production`
- `FRONTEND_URL=https://smartfollow-ucua.onrender.com`
- `PORT` - supplied by Render

The root build command is `npm run build`; the start command is `npm start`. Render's free service may spin down while idle, causing a cold start.

### MongoDB Atlas

The deployment connects to Atlas using the backend-only `MONGODB_URI`. Never put it in `frontend/`, commit `.env` files, or expose it in browser code. Before adding real customer data, rotate any database credential that may have been shared outside Render and tighten Atlas Network Access; the current Render free-tier setup requires a broad network allowlist. The production API and MCP tools currently have no user authentication, so treat this as a demo deployment.

## Testing checklist

1. Add, view, edit, search, and delete a test customer in the frontend.
2. Refresh and confirm that the record changes persist.
3. Schedule a follow-up and verify it appears in the Follow-ups page and dashboard stats.
4. Use the MCP endpoint to initialize, discover tools, and call all seven tools with test data.
5. Connect from Claude and verify the MCP tools there; a reachable health URL alone does not verify Claude integration.

Example backend commands:

```powershell
Invoke-RestMethod -Method Post -ContentType 'application/json' -Body '{"name":"Rahul Kumar","email":"rahul@gmail.com","phone":"9876543210","company":"ABC Technologies","interest":"Website development","status":"New","notes":"Demo customer"}' -Uri 'http://localhost:5000/api/customers'
Invoke-RestMethod 'http://localhost:5000/api/customers/stats'
```

## Five-minute Volopay demo plan

1. **Introduction (45 sec):** "Hi, I'm [name]. I built SmartFollow to help small teams keep customer relationships and follow-ups from slipping through the cracks."
2. **Best technical work (30 sec):** Show the single-domain React/Vite, Express/MongoDB Atlas, and official MCP Streamable HTTP architecture. Explain that Claude uses MCP tools and SmartFollow remains the system of record.
3. **Business problem (60 sec):** Explain that leads and next actions are often spread across spreadsheets and chats. SmartFollow combines a simple customer pipeline, follow-up schedule, and live dashboard in one workflow.
4. **Live Claude demo (120 sec):** With the SmartFollow connector already enabled in Claude, type:
   - "Add a test customer named Rahul Sharma with email rahul.sharma.demo@example.com, phone +91-90000-00001, company Demo Works, and interest in website development. Use the add_customer tool."
   - "Find Rahul Sharma in SmartFollow and retrieve his full customer record using the available tools."
   - "Update Rahul Sharma's phone number to +91-90000-00002 using update_customer."
   - "Schedule a follow-up for Rahul Sharma on 2026-12-22 with the note 'Demo follow-up'."
   - "Get the current SmartFollow dashboard statistics."
   Then open the website and show the same customer, updated phone, follow-up, and matching statistics. Use test data and delete it after the demo.
5. **Business/revenue model (45 sec):** Discuss a freemium or small-team subscription, value from fewer missed follow-ups, and a measured go-to-market focused on small agencies and service businesses. Clearly label any financial projections as assumptions.
