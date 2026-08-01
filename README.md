# TrafficPulse — Real-Time Traffic Monitoring System

A unified dashboard that monitors three kinds of "traffic" in real time:

1. **Road traffic** — live congestion/speed data via TomTom's free API, with an automatic simulated fallback
2. **Network traffic** — real bandwidth and connection stats from the server it runs on
3. **Web traffic** — a self-hosted analytics beacon you can embed on any page

Everything runs on free tiers: Render (backend), Vercel (frontend), MongoDB Atlas (database).

## Project structure

```
trafficpulse/
  backend/     Node.js + Express + Socket.io API
  frontend/    React + Vite dashboard
```

## 1. Run it locally first

### Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env - at minimum you can leave everything blank except CORS_ORIGIN
npm run dev
```

Backend runs on http://localhost:5000. Without a `MONGODB_URI` it still works (live data streams, just no history persistence). Without a `TOMTOM_API_KEY` the road traffic module automatically uses its built-in simulator.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173 — you should see live-updating charts for all three modules within a few seconds.

## 2. Set up MongoDB Atlas (free, ~5 minutes)

1. Go to https://www.mongodb.com/cloud/atlas/register and create a free account
2. Create a free **M0** cluster (no credit card required)
3. Under **Database Access**, create a user with a password
4. Under **Network Access**, add `0.0.0.0/0` (allow access from anywhere — fine for a portfolio project)
5. Click **Connect > Drivers**, copy the connection string, and paste it into `backend/.env` as `MONGODB_URI` (replace `<username>` and `<password>`)

## 3. Get a free TomTom API key (optional but recommended)

1. Sign up at https://developer.tomtom.com (no credit card needed)
2. Create an app/API key in the dashboard
3. Free tier gives 2,500 requests/day — the backend polls every 15s, which is well within that
4. Paste the key into `backend/.env` as `TOMTOM_API_KEY`

If you skip this, the road module automatically simulates realistic rush-hour congestion patterns instead — the dashboard still works end to end.

## 4. Deploy the backend to Render (free)

1. Push this project to a GitHub repo
2. Go to https://render.com, sign in with GitHub
3. Click **New > Web Service**, select your repo
4. Set:
   - **Root directory**: `backend`
   - **Build command**: `npm install`
   - **Start command**: `npm start`
   - **Instance type**: Free
5. Add environment variables from your `backend/.env` (MONGODB_URI, TOMTOM_API_KEY, ROAD_TRAFFIC_LAT/LON/LABEL, and set `CORS_ORIGIN` to your future Vercel URL — you can update this after step 5)
6. Deploy. Note the resulting URL, e.g. `https://trafficpulse-backend.onrender.com`

Note: Render's free tier spins down after inactivity and takes ~30-50s to wake on the next request — normal for a portfolio demo, just mention it if a reviewer sees a slow first load.

## 5. Deploy the frontend to Vercel (free)

1. Go to https://vercel.com, sign in with GitHub
2. Click **New Project**, select your repo
3. Set:
   - **Root directory**: `frontend`
   - **Framework preset**: Vite
4. Add environment variable `VITE_BACKEND_URL` = your Render backend URL from step 4
5. Deploy. Vercel gives you a URL like `https://trafficpulse.vercel.app`

## 6. Connect the pieces

Go back to Render and update the backend's `CORS_ORIGIN` environment variable to your Vercel URL, then redeploy the backend so it accepts requests from your live frontend.

## 7. Try the web traffic module for real

Embed this on any page you control (even a simple GitHub Pages site) to see live visits show up on your dashboard:

```html
<script src="https://your-backend.onrender.com/beacon.js" data-backend="https://your-backend.onrender.com"></script>
```

## What to highlight in your portfolio

- Real-time architecture with Socket.io (not polling)
- Three genuinely independent data sources (external API, system-level metrics, and first-party tracking)
- Graceful degradation (API key missing → simulator; DB missing → live-only mode)
- Full free-tier, zero-cost deployment across three platforms
