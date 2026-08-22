# Salesforce CRUD Manager

A full-stack React + Node.js application that authenticates with Salesforce OAuth 2.0 and performs CRUD operations on Salesforce standard objects through the Salesforce REST API.

## Assignment coverage

- Salesforce OAuth 2.0 through an External Client App
- Account, Opportunity, Lead, Contact, and Case
- 5–6 configured business fields per object (plus Salesforce Id internally)
- Create, Read, Update, Delete
- 20 records per initial query
- Infinite scrolling using Salesforce `nextRecordsUrl`
- Custom UI; no native Salesforce UI is used for record operations
- Responsive dashboard
- Server-side Salesforce client secret and tokens

## Architecture

```text
React / Vite
    |
    | HTTPS + session cookie
    v
Node.js / Express
    |
    | OAuth 2.0 + Salesforce REST API
    v
Salesforce Developer Org
```

## Folder structure

```text
salesforce-crud-manager/
├── frontend/     # React + Vite
├── backend/      # Node.js + Express
├── README.md
└── .gitignore
```

## 1. Salesforce setup

1. Create a Salesforce Developer Org: https://developer.salesforce.com/signup
2. In Salesforce Setup, create an External Client App.
3. Enable OAuth for the app.
4. Add the callback URL:
   - Local: `http://localhost:5000/auth/callback`
   - Production: your deployed backend callback URL, e.g. `https://YOUR-BACKEND-DOMAIN/auth/callback`
5. Grant the scopes needed to call the REST API and obtain a refresh token. This project requests `api` and `refresh_token`.
6. Copy the Client ID and Client Secret.

> Salesforce UI labels can change. Use the OAuth settings shown by your current Salesforce Setup page and keep the redirect URI exactly identical to the value in your environment variables.

## 2. Run locally

### Backend

```bash
cd backend
npm install
copy .env.example .env
```

On macOS/Linux use:

```bash
cp .env.example .env
```

Edit `.env`:

```text
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
SESSION_SECRET=use-a-long-random-secret
SALESFORCE_LOGIN_URL=https://login.salesforce.com
SALESFORCE_CLIENT_ID=YOUR_CLIENT_ID
SALESFORCE_CLIENT_SECRET=YOUR_CLIENT_SECRET
SALESFORCE_REDIRECT_URI=http://localhost:5000/auth/callback
SALESFORCE_API_VERSION=v65.0
```

Start the backend:

```bash
npm run dev
```

Health check:

```text
http://localhost:5000/health
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
copy .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Set:

```text
VITE_API_URL=http://localhost:5000
```

Start:

```bash
npm run dev
```

Open the Vite URL, normally:

```text
http://localhost:5173
```

## 3. OAuth flow

```text
Browser
  -> GET /auth/login
  -> Salesforce authorization page
  -> GET /auth/callback?code=...
  -> Backend exchanges code for access/refresh token
  -> Backend stores Salesforce session server-side
  -> Redirect to React dashboard
```

The Salesforce Client Secret is never included in the frontend bundle.

## 4. API endpoints

```text
GET    /auth/login
GET    /auth/callback
GET    /auth/status
POST   /auth/logout

GET    /api/records/objects
GET    /api/records/:object
GET    /api/records/:object/:id
POST   /api/records/:object
PUT    /api/records/:object/:id
DELETE /api/records/:object/:id
```

For pagination, the frontend sends the Salesforce `nextRecordsUrl` back to the backend. The backend validates that the URL belongs to the authenticated Salesforce instance before requesting it.

## 5. Deployment

### Backend

Deploy the `backend` directory to a Node.js-compatible host.

Set these environment variables in the host:

```text
NODE_ENV=production
FRONTEND_URL=https://YOUR-FRONTEND-DOMAIN
SESSION_SECRET=LONG_RANDOM_SECRET
SALESFORCE_LOGIN_URL=https://login.salesforce.com
SALESFORCE_CLIENT_ID=...
SALESFORCE_CLIENT_SECRET=...
SALESFORCE_REDIRECT_URI=https://YOUR-BACKEND-DOMAIN/auth/callback
SALESFORCE_API_VERSION=v65.0
```

Start command:

```bash
npm start
```

### Frontend

Deploy the `frontend` directory to a Vite-compatible static host.

Set:

```text
VITE_API_URL=https://YOUR-BACKEND-DOMAIN
```

Build command:

```bash
npm run build
```

Output directory:

```text
dist
```

### Important production OAuth change

After deployment, update the Salesforce External Client App OAuth callback URL to exactly match:

```text
https://YOUR-BACKEND-DOMAIN/auth/callback
```

Also make sure the production frontend URL in the backend `FRONTEND_URL` variable exactly matches the deployed frontend origin.

## 6. GitHub

From the project root:

```bash
git init
git add .
git commit -m "Initial Salesforce CRUD Manager"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Never commit `.env` or Salesforce secrets.

## 7. Testing checklist

- [ ] Salesforce OAuth login works
- [ ] Account read/create/update/delete works
- [ ] Opportunity read/create/update/delete works
- [ ] Lead read/create/update/delete works
- [ ] Contact read/create/update/delete works
- [ ] Case read/create/update/delete works
- [ ] First request loads 20 records
- [ ] Scrolling loads the next Salesforce page
- [ ] View modal works
- [ ] Edit form works
- [ ] Delete confirmation works
- [ ] Empty state works
- [ ] API errors are shown cleanly
- [ ] Logout works
- [ ] Production callback URL works


## Live Demo

Frontend:

https://frontend-three-gules-58.vercel.app

Backend:

https://salesforce-crud-manager-z330.onrender.com

Health Check:

https://salesforce-crud-manager-z330.onrender.com/health

OAuth Login:

https://salesforce-crud-manager-z330.onrender.com/auth/login

The application is deployed using:

- Frontend: Vercel
- Backend: Render
- Salesforce: Salesforce REST API

## Notes

This repository is intentionally designed as an assignment-grade starter. For a larger production application, use a persistent session store instead of Express's in-memory session store, add stronger validation and audit logging, and use a managed secret store.

G.Naveen Kumar, Full Stack Developer, CSE Graduate