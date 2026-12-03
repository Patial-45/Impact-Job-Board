# Deployment and operations

Target: Vercel web; Railway/Render/Fly.io compatible Node API; managed PostgreSQL; managed Redis; Cloudflare R2. Later worker deploys as separate long-running process. CI validates install, Prisma generation, lint, typecheck, tests and build. No credential-dependent deployment workflow exists yet.

Required active environment: `DATABASE_URL`, `AUTH_SECRET` (32+ random chars), `WEB_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`, `API_PORT`, `NODE_ENV`, `TRUST_PROXY` (`true`). Optional cross-origin & cookie controls: `CORS_ORIGINS` (comma-separated additional origins), `COOKIE_DOMAIN` (set for shared subdomains like `.executivematch.com`), `COOKIE_SAME_SITE` (auto-defaults to `none` + `Secure` for split HTTPS cloud domains when `COOKIE_DOMAIN` is unset). Reserved: `REDIS_URL`, Google OAuth IDs/secrets, OpenAI/Anthropic keys, S3 endpoint/region/bucket/access/secret, `RESEND_API_KEY`, `SENTRY_DSN`, `NEXT_PUBLIC_POSTHOG_KEY`. Only `NEXT_PUBLIC_*` values may reach browser code. Use secret stores and separate environments.

Database migrations run as a controlled release step with backup and rollback plan; never run `migrate dev` in production. Redis is not in a live request path yet.

Production Probes & Observability (Verified Phase 12):
1. **Health Probes**:
   - `GET /api/v1/health/live` & `/api/v1/health/liveness`: Lightweight Kubernetes/container orchestrator liveness probe returning `{ status: 'ok', uptimeSeconds, timestamp }`.
   - `GET /api/v1/health/ready` & `/api/v1/health/readiness`: Traffic readiness check executing `SELECT 1` on PostgreSQL, measuring latency in ms, inspecting heap and RSS memory consumption (`process.memoryUsage()`), returning HTTP 200 `{ status: 'ready', database: { status: 'connected', latencyMs }, memory: { heapUsedMb, rssMb }, uptimeSeconds }` or HTTP 503 if database is unreachable.
   - `GET /api/v1/health`: Legacy health endpoint backward-compatible with external monitoring services.
2. **Structured JSON Logging & Observability**:
   - `ObservabilityService` formats all events as structured JSON logs with standardized fields (`timestamp`, `level`, `event`, `correlationId`, `metadata`, `error`).
   - Integrated Sentry error hook (`SENTRY_DSN` detection).
3. **Web Error Boundaries & Headers**:
   - Production error boundaries: `apps/web/src/app/not-found.tsx`, `error.tsx` (with digest display and retry physics), and `global-error.tsx`.
   - Next.js security headers in `next.config.ts`: HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy.

Production Blueprints & Infrastructure Specifications:
- `apps/web/vercel.json`: Monorepo Vercel Next.js build & Prisma client generation configuration.
- `railway.toml`: Multi-service deployment definition for NestJS REST API and standalone BullMQ worker on Railway with automated Nixpacks build and readiness probe.
- `render.yaml`: Infrastructure-as-code specification for Render defining Web Service, Background Worker, managed PostgreSQL 16 with pgvector, and Redis 7.
- `.env.production.example`: Full production environment specification including cryptographic keys, `CORS_ORIGINS`, `COOKIE_DOMAIN`, `TRUST_PROXY`, PostgreSQL SSL, Redis TLS, Cloudflare R2 presigned storage, and AI inference keys.
- `scripts/smoke-check.mjs` (`pnpm smoke:preflight` / `pnpm smoke:check`): Automated pre-flight env validation and live deployment verification checking `/health/live`, `/health/ready` DB latency, CORS credentials, SSE `401` auth enforcement, and frontend route availability.
- `deploy/DEPLOYMENT-GUIDE.md`: Step-by-step production rollout guide covering Vercel, Railway, Render, managed database, Cloudflare R2, BullMQ background worker, domain SSL, and health probe monitoring.

