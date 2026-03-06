# Scalability & Architecture Notes

## Current Architecture

This project is built with scalability in mind from day one — clean separation of concerns, versioned APIs, connection pooling, and containerized deployment.

---

## Horizontal Scaling

### Stateless Backend
The API is fully **stateless** — all authentication state lives in JWT tokens, not server memory. This means multiple backend instances can run behind a load balancer with no session stickiness required.

```
                    ┌──────────────────────┐
Client ──────────►  │   Load Balancer       │
                    │ (nginx / AWS ALB)     │
                    └──────┬───────┬────────┘
                           │       │
                    ┌──────▼─┐  ┌──▼─────┐
                    │ API #1 │  │ API #2 │
                    └──────┬─┘  └──┬─────┘
                           └───┬───┘
                           ┌───▼────────────┐
                           │   PostgreSQL    │
                           │ (Primary + RO   │
                           │  Replicas)      │
                           └────────────────┘
```

---

## Database Scaling

### Connection Pooling
The app uses `pg.Pool` with max 20 connections per process. For higher load, a dedicated connection pooler like **PgBouncer** can sit between the API and Postgres, supporting thousands of concurrent connections.

### Read Replicas
Read-heavy operations (GET /tasks, GET /admin/stats) can be routed to **read replicas**, while writes (POST, PUT, DELETE) go to the primary.

### Indexing
Key indexes already in place:
- `idx_tasks_user_id` — fast task lookups by user
- `idx_tasks_status` — fast filtered queries
- `idx_users_email` — fast login lookups

---

## Caching (Redis)

For high-traffic scenarios, Redis can cache:
- Admin stats (recomputed every 30s instead of per-request)
- User profiles (cache on login, invalidate on update)
- Task list responses (per-user, invalidated on mutation)

```js
// Example: Cache admin stats
const cached = await redis.get('admin:stats');
if (cached) return res.json(JSON.parse(cached));
const stats = await computeStats();
await redis.setex('admin:stats', 30, JSON.stringify(stats));
```

---

## Microservices Path

When the app grows, natural service boundaries are:

| Service | Responsibility |
|---|---|
| **Auth Service** | Registration, login, token management |
| **Task Service** | Task CRUD, assignments, due dates |
| **Notification Service** | Email/push for due tasks (async via queue) |
| **Admin Service** | User management, analytics |

Services communicate via **REST** (sync) or **message queues** (async — RabbitMQ / Kafka for notifications, audit logs).

---

## API Versioning

All routes are prefixed `/api/v1/`. When breaking changes are needed, a `/api/v2/` namespace is added without disrupting existing clients. Old versions can be deprecated gradually.

---

## Deployment Readiness

- ✅ **Dockerized** — backend + frontend + DB in `docker-compose.yml`
- ✅ **Environment variables** — no hardcoded secrets
- ✅ **Health check** endpoint at `GET /health`
- ✅ **Rate limiting** — prevents abuse at the API layer
- ✅ **Structured logging** via morgan (swap to Winston + log aggregator in prod)
- ✅ **Graceful error handling** — global error middleware, no stack traces in production

### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Use a strong random `JWT_SECRET` (32+ chars)
- [ ] Set `ALLOW_ADMIN_REGISTER=false`
- [ ] Enable HTTPS (TLS termination at load balancer)
- [ ] Configure proper `FRONTEND_URL` for CORS
- [ ] Set up log aggregation (CloudWatch, Datadog, etc.)
- [ ] Add DB backups and point-in-time recovery
