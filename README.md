# 💹 FinTrack AI — Smart Finance Tracker

> A **production-grade**, full-stack AI-powered personal finance tracker. Track income and expenses, set budgets, visualise trends with beautiful charts, and get intelligent spending insights powered by OpenAI (or built-in heuristics).

![Tech Stack](https://img.shields.io/badge/Stack-React%20%7C%20Node.js%20%7C%20MongoDB-blueviolet)
![License](https://img.shields.io/badge/License-MIT-green)
![Status](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 **Authentication** | JWT-based signup/login with bcrypt password hashing |
| 💸 **Transactions** | Full CRUD — add, edit, delete, search, filter & paginate |
| 🎯 **Budget Planner** | Set monthly & per-category budgets with live progress bars |
| 📊 **Dashboard** | Income/expense stats, trend charts (area + pie), recent transactions |
| 🤖 **AI Insights** | OpenAI GPT-4o-mini insights (falls back to smart heuristics offline) |
| 🔮 **Spending Prediction** | Predicts next month's spend with confidence score |
| 📄 **PDF Reports** | Monthly financial reports downloadable as PDF |
| 🌙 **Dark UI** | Premium dark glassmorphism design with micro-animations |
| 📱 **Responsive** | Mobile-first layout with collapsible sidebar |
| 🛡️ **Security** | Helmet, CORS, rate limiting, input validation |

---

## 🗂️ Project Structure

```
AI Finance Tracker/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/             # Axios instance & service calls
│   │   ├── components/
│   │   │   ├── auth/        # PrivateRoute guard
│   │   │   ├── layout/      # AppLayout, Sidebar, Topbar
│   │   │   └── ui/          # Modal, Loaders, ToastContext
│   │   ├── hooks/           # useToast
│   │   ├── pages/
│   │   │   ├── auth/        # LoginPage, SignupPage, ProfilePage
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── TransactionsPage.jsx
│   │   │   ├── BudgetPage.jsx
│   │   │   ├── InsightsPage.jsx
│   │   │   └── ReportsPage.jsx
│   │   ├── store/
│   │   │   ├── slices/      # authSlice, transactionSlice, dashboardSlice, budgetSlice
│   │   │   └── store.js
│   │   ├── utils/           # helpers (currency, dates, constants)
│   │   ├── App.jsx          # Router + Provider setup
│   │   ├── main.jsx         # React entry point
│   │   └── index.css        # Full design system
│   ├── .env                 # VITE_API_URL
│   ├── index.html
│   └── vite.config.js
│
└── server/                  # Express + MongoDB backend
    ├── controllers/         # Auth, Transaction, Budget, Dashboard, AI, Report
    ├── middleware/          # authMiddleware (JWT protect)
    ├── models/              # User, Transaction, Budget (Mongoose schemas)
    ├── routes/              # authRoutes, transactionRoutes, budgetRoutes, ...
    ├── services/            # aiService (OpenAI), financeAnalyzer (heuristics)
    ├── server.js            # Express app entry point
    ├── .env                 # Secrets (never commit)
    └── .env.example         # Safe template
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **MongoDB** (local or Atlas)
- **OpenAI API key** *(optional — heuristic fallback works without it)*

---

### 1️⃣ Clone & Install

```bash
git clone https://github.com/yourname/ai-finance-tracker.git
cd "AI Finance Tracker"

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

---

### 2️⃣ Configure Environment

**Server** — copy and fill in your values:

```bash
cp server/.env.example server/.env
```

```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/ai-finance-tracker
JWT_SECRET=your_long_random_secret
JWT_EXPIRE=7d
OPENAI_API_KEY=sk-proj-...        # optional
OPENAI_MODEL=gpt-4o-mini
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

**Client** — already configured with defaults:

```env
# client/.env
VITE_API_URL=http://localhost:5000/api
```

---

### 3️⃣ Run in Development

Open two terminals:

```bash
# Terminal 1 — Backend
cd server
npm run dev        # nodemon server.js → http://localhost:5000

# Terminal 2 — Frontend
cd client
npm run dev        # Vite → http://localhost:5173
```

Visit **http://localhost:5173** and create your account. 🎉

---

## 📡 API Reference

All routes are prefixed `/api`.

### Auth — `/api/auth`

| Method | Endpoint         | Auth | Description |
|--------|------------------|------|-------------|
| POST   | `/signup`        | ❌   | Register new user |
| POST   | `/login`         | ❌   | Login & receive JWT |
| GET    | `/me`            | ✅   | Get current user |
| PUT    | `/profile`       | ✅   | Update name/email |
| PUT    | `/password`      | ✅   | Change password |
| GET    | `/stats`         | ✅   | Account statistics |

### Transactions — `/api/transactions`

| Method | Endpoint   | Auth | Description |
|--------|------------|------|-------------|
| GET    | `/`        | ✅   | List (paginated, filterable) |
| POST   | `/`        | ✅   | Create transaction |
| PUT    | `/:id`     | ✅   | Update transaction |
| DELETE | `/:id`     | ✅   | Delete transaction |

**Query params for GET:** `page`, `limit`, `type`, `category`, `search`, `sort`

### Budget — `/api/budget`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET    | `/`      | ✅   | Fetch current budget |
| POST   | `/`      | ✅   | Create/upsert budget |
| PUT    | `/`      | ✅   | Update budget |

### Dashboard — `/api/dashboard`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET    | `/`      | ✅   | Summary + monthly trend + category breakdown |

### AI — `/api/ai`

| Method | Endpoint      | Auth | Description |
|--------|---------------|------|-------------|
| GET    | `/insights`   | ✅   | AI-generated financial insights |
| GET    | `/predict`    | ✅   | Next-month spending prediction |

### Reports — `/api/reports`

| Method | Endpoint   | Auth | Description |
|--------|------------|------|-------------|
| GET    | `/monthly` | ✅   | Monthly report (JSON or `?format=pdf`) |

**Params:** `year`, `month`, `format=pdf`

---

## 🔐 Security

- **Helmet** — sets secure HTTP headers
- **CORS** — restricted to `FRONTEND_URL`
- **Rate Limiting** — 200 req/15 min globally; 20 req/15 min on auth routes
- **JWT** — signed with `JWT_SECRET`, validated on every protected route
- **bcrypt** — passwords hashed with salt rounds = 10
- **Input validation** — all controllers validate required fields
- **Error messages** — production mode returns generic messages

---

## 🏗️ Tech Stack

### Frontend
| Library | Version | Purpose |
|---|---|---|
| React | 19 | UI library |
| React Router DOM | 7 | Client-side routing |
| Redux Toolkit | 2 | Global state management |
| Recharts | 3 | Charts (area, bar, pie) |
| Axios | 1 | HTTP client |
| Vite | 8 | Build tool |

### Backend
| Library | Version | Purpose |
|---|---|---|
| Express | 5 | Web framework |
| Mongoose | 9 | MongoDB ODM |
| jsonwebtoken | 9 | JWT auth |
| bcrypt | 6 | Password hashing |
| Helmet | 8 | HTTP security headers |
| express-rate-limit | 8 | Rate limiting |
| OpenAI SDK | 6 | AI insights |
| PDFKit | 0.18 | PDF report generation |
| dotenv | 17 | Environment variables |

---

## 🚢 Production Deployment

```bash
# Build the frontend
cd client && npm run build

# Serve built files via Express (add static middleware) or deploy to Vercel/Netlify

# Start production server
cd server && NODE_ENV=production npm start
```

> **Important before going live:**
> - Rotate all secrets in `.env` (JWT_SECRET, OpenAI key, MongoDB password)
> - Set `NODE_ENV=production`
> - Set `FRONTEND_URL` to your production domain
> - Enable HTTPS

---

## 📝 License

MIT © 2026 — Free to use and modify for personal and commercial projects.
