# TaskManager – Scalable REST API + React Frontend

A full-stack Task Management application featuring **JWT Authentication**, **Role-Based Access Control (RBAC)**, full **CRUD operations**, **Swagger API docs**, and a clean **React frontend**.

---

## 🏗 Tech Stack

| Layer | Tech |
|---|---|
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Validation | express-validator |
| Docs | Swagger (swagger-jsdoc + swagger-ui-express) |
| Frontend | React 18, Vite, React Router v6, Axios |
| Security | Helmet, CORS, express-rate-limit |
| DevOps | Docker, Docker Compose |

---

## 📁 Project Structure

```
taskmanager/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection + migration runner
│   │   ├── controllers/     # authController, taskController, adminController
│   │   ├── middlewares/     # JWT auth, role-based authorization
│   │   ├── routes/v1/       # auth, tasks, admin routes (versioned)
│   │   ├── validators/      # express-validator schemas
│   │   ├── swagger/         # Swagger setup
│   │   ├── utils/           # Response helpers
│   │   └── app.js           # Express app
│   ├── migrations/
│   │   └── init.sql         # PostgreSQL schema
│   ├── server.js            # Entry point
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance with interceptors
│   │   ├── context/         # AuthContext (React Context)
│   │   ├── components/      # Navbar, TaskModal, Toast
│   │   └── pages/           # Login, Register, Dashboard, AdminPanel
│   ├── Dockerfile
│   └── .env.example
├── docker-compose.yml
└── SCALABILITY.md
```

---

## 🚀 Quick Start (Local)

### Prerequisites
- Node.js 18+
- PostgreSQL 14+

### 1. Clone & Setup Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DB credentials and a strong JWT_SECRET

npm install
```

### 2. Set Up Database

```bash
# Create database in PostgreSQL
psql -U postgres -c "CREATE DATABASE taskmanager;"

# Run migration
npm run migrate
```

### 3. Start Backend

```bash
npm run dev
# API running at http://localhost:5000
# Swagger docs at http://localhost:5000/api-docs
```

### 4. Setup & Start Frontend

```bash
cd ../frontend
cp .env.example .env
npm install
npm run dev
# Frontend at http://localhost:5173
```

---

## 🐳 Docker Compose (Recommended)

```bash
# From project root
docker-compose up --build
```

This starts:
- PostgreSQL on port 5432
- Backend API on port 5000
- Frontend on port 80

---

## 📡 API Endpoints

### Auth — `/api/v1/auth`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/register` | ❌ | Register new user |
| POST | `/login` | ❌ | Login + get JWT token |
| GET | `/profile` | ✅ | Get current user profile |

### Tasks — `/api/v1/tasks`
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | ✅ | List tasks (paginated, filtered) |
| GET | `/:id` | ✅ | Get single task |
| POST | `/` | ✅ | Create task |
| PUT | `/:id` | ✅ | Update task |
| DELETE | `/:id` | ✅ | Delete task |

> Admin sees **all** users' tasks. Regular users see only **their own**.

### Admin — `/api/v1/admin` (🔐 Admin only)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/stats` | System-wide stats |
| GET | `/users` | List all users |
| PATCH | `/users/:id/toggle-status` | Activate/deactivate user |

---

## 🔑 Auth Flow

1. Register or login → receive `JWT token`
2. Include token in all protected requests:
   ```
   Authorization: Bearer <your_token>
   ```
3. Token expires in 24h (configurable via `JWT_EXPIRES_IN`)

---

## 👥 Roles

| Role | Permissions |
|---|---|
| `user` | CRUD on own tasks, view own profile |
| `admin` | CRUD on ALL tasks, view all users, toggle user status, view stats |

To create an admin account, set `ALLOW_ADMIN_REGISTER=true` in `.env` and pass `"role": "admin"` in the register request. **Disable in production.**

---

## 🔒 Security Features

- Passwords hashed with **bcryptjs** (12 salt rounds)
- **JWT** with expiry and verification middleware
- **Helmet.js** sets secure HTTP headers
- **CORS** restricted to configured frontend origin
- **Rate limiting**: 100 req/15 min per IP
- Input **validation and sanitization** via express-validator
- SQL **parameterized queries** to prevent injection
- **Role-based** route authorization

---

## 📖 API Documentation

Swagger UI is available at: **http://localhost:5000/api-docs**

Use the "Authorize" button to enter your Bearer token and test all endpoints directly.

---

## 📝 Environment Variables

### Backend `.env`
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=taskmanager
DB_USER=postgres
DB_PASSWORD=yourpassword
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=24h
FRONTEND_URL=http://localhost:5173
ALLOW_ADMIN_REGISTER=false
```

### Frontend `.env`
```env
VITE_API_URL=http://localhost:5000/api/v1
```
