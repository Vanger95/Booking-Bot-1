# BooklyAI

AI-powered appointment booking software for UK small businesses. Business owners sign up, create their profile, add services and availability, then share a booking link. Customers book without creating an account.

## Features

- Public booking page with 3-step flow (service → date/time → details)
- AI booking assistant (OpenAI) — answers customer questions on your booking page
- Stripe deposit payments — reduce no-shows by collecting a deposit at booking time
- Dashboard with live stats, revenue tracking, and appointment management
- Email notifications via Resend
- Clerk authentication for business owners

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, Wouter, Clerk |
| API | Express 5, Node.js 24, TypeScript 5 |
| Database | PostgreSQL 16, Drizzle ORM |
| Auth | Clerk |
| Payments | Stripe Checkout |
| AI | OpenAI GPT-4o-mini |
| Email | Resend |
| Package manager | pnpm workspaces |

---

## Local development

### Prerequisites

- Node.js 24+
- pnpm 10+
- PostgreSQL 16 (or use the Docker Compose setup below)

### Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Copy environment variables
cp .env.example .env
# Edit .env with your values (DATABASE_URL and Clerk keys are required)

# 3. Push the database schema
pnpm --filter @workspace/db run push

# 4. Start the API server (port 8080, proxied at /api)
pnpm --filter @workspace/api-server run dev

# 5. Start the frontend (port auto-assigned, proxied at /)
pnpm --filter @workspace/bookly-ai run dev
```

The frontend is available at `http://localhost:<PORT>`.

### Useful commands

```bash
# Run full typecheck
pnpm run typecheck

# Regenerate API client and Zod schemas from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen

# Build everything
pnpm run build
```

---

## Environment variables

See `.env.example` for a full list with descriptions.

**Required:**
- `DATABASE_URL` — PostgreSQL connection string
- `CLERK_PUBLISHABLE_KEY` + `CLERK_SECRET_KEY` — from [dashboard.clerk.com](https://dashboard.clerk.com)
- `VITE_CLERK_PUBLISHABLE_KEY` — same publishable key, passed to Vite

**Optional (features degrade gracefully without them):**
- `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` — Stripe deposit payments
- `OPENAI_API_KEY` — AI booking assistant
- `RESEND_API_KEY` — email notifications

---

## Database migrations

This project uses **Drizzle ORM** with a push-based workflow in development and explicit migrations in production.

### Development

```bash
# Push schema changes directly to the database (dev only)
pnpm --filter @workspace/db run push
```

### Production

Generate and apply SQL migrations:

```bash
# Generate migration files from schema changes
pnpm --filter @workspace/db run generate

# Apply pending migrations
pnpm --filter @workspace/db run migrate
```

Migration files are written to `lib/db/drizzle/`. Commit them to version control.

The schema is defined in `lib/db/src/schema/`.

---

## Deployment

### Docker / docker-compose (recommended for VPS)

The fastest way to self-host BooklyAI with a bundled PostgreSQL instance.

```bash
# 1. Copy and configure environment
cp .env.example .env
# Edit .env — at minimum set POSTGRES_PASSWORD, CLERK_PUBLISHABLE_KEY, CLERK_SECRET_KEY

# 2. Build and start all services
docker compose up --build -d

# 3. Run database migrations
docker compose exec api node -e "
  import('@workspace/db').then(({ db }) => {
    console.log('Run migrations manually or use drizzle-kit migrate');
  });
"
# Or connect to the database directly:
docker compose exec postgres psql -U booklyai booklyai
```

Services:
- Frontend: `http://localhost:80`
- API: `http://localhost:8080`
- PostgreSQL: `localhost:5432`

**Build the images separately:**

```bash
# API only
docker build -f Dockerfile.api -t booklyai-api .

# Frontend only
docker build -f Dockerfile.web \
  --build-arg VITE_CLERK_PUBLISHABLE_KEY=pk_live_... \
  -t booklyai-web .
```

---

### VPS (Ubuntu/Debian)

**1. Install prerequisites**

```bash
# Node.js 24
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs

# pnpm
npm install -g pnpm@10

# PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Nginx
sudo apt install -y nginx
```

**2. Create the database**

```bash
sudo -u postgres psql
CREATE DATABASE booklyai;
CREATE USER booklyai WITH PASSWORD 'yourpassword';
GRANT ALL PRIVILEGES ON DATABASE booklyai TO booklyai;
\q
```

**3. Clone and configure**

```bash
git clone https://github.com/yourorg/booklyai.git /var/www/booklyai
cd /var/www/booklyai
cp .env.example .env
# Edit .env

pnpm install --frozen-lockfile
pnpm --filter @workspace/db run migrate
```

**4. Build the API**

```bash
pnpm --filter @workspace/api-server run build
```

**5. Build the frontend**

```bash
BASE_PATH=/ PORT=3000 pnpm --filter @workspace/bookly-ai run build
# Static files land in artifacts/bookly-ai/dist/public/
```

**6. Run the API with PM2**

```bash
npm install -g pm2
pm2 start artifacts/api-server/dist/index.mjs \
  --name booklyai-api \
  --env production \
  -- --env-file /var/www/booklyai/.env
pm2 save
pm2 startup
```

**7. Configure Nginx**

```nginx
# /etc/nginx/sites-available/booklyai
server {
    listen 80;
    server_name yourdomain.com;

    # Serve frontend static files
    root /var/www/booklyai/artifacts/bookly-ai/dist/public;
    index index.html;

    # Proxy API requests
    location /api {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/booklyai /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Add HTTPS with Let's Encrypt
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

---

### Railway

Railway auto-detects the pnpm workspace and can deploy both services.

1. Create a new Railway project and connect your GitHub repository.
2. Add a **PostgreSQL** service from the Railway template.
3. Add two new services — one for the API, one for the frontend.

**API service settings:**
- Root directory: `artifacts/api-server`
- Build command: `cd ../.. && pnpm install --frozen-lockfile && pnpm --filter @workspace/api-server run build`
- Start command: `node --enable-source-maps dist/index.mjs`
- Add environment variables from `.env.example`

**Frontend service settings:**
- Root directory: `artifacts/bookly-ai`
- Build command: `cd ../.. && pnpm install && BASE_PATH=/ PORT=$PORT pnpm --filter @workspace/bookly-ai run build`
- Serve from: `dist/public` (use Railway's static file serving or nginx)
- Add `VITE_CLERK_PUBLISHABLE_KEY` environment variable

---

### Render

**API (Web Service):**
- Environment: Node
- Build command: `pnpm install --frozen-lockfile && pnpm --filter @workspace/api-server run build`
- Start command: `node --enable-source-maps artifacts/api-server/dist/index.mjs`
- Add environment variables from `.env.example`
- Add a **PostgreSQL** database from the Render dashboard and set `DATABASE_URL`

**Frontend (Static Site):**
- Build command: `pnpm install --frozen-lockfile && BASE_PATH=/ PORT=80 pnpm --filter @workspace/bookly-ai run build`
- Publish directory: `artifacts/bookly-ai/dist/public`
- Add `VITE_CLERK_PUBLISHABLE_KEY` environment variable
- Add a rewrite rule: `/* → /index.html` (status 200) for SPA routing

---

### Vercel (frontend only)

Vercel serves the frontend as a static site. The API must be hosted elsewhere (Railway, Render, or a VPS).

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy from the project root
cd artifacts/bookly-ai
vercel --prod
```

`vercel.json` (place in `artifacts/bookly-ai/`):
```json
{
  "buildCommand": "cd ../.. && pnpm install && BASE_PATH=/ PORT=3000 pnpm --filter @workspace/bookly-ai run build",
  "outputDirectory": "dist/public",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
  "env": {
    "VITE_CLERK_PUBLISHABLE_KEY": "@clerk_publishable_key"
  }
}
```

---

### AWS

**Option A — Elastic Beanstalk (API) + S3/CloudFront (Frontend)**

1. Build the API:
   ```bash
   pnpm --filter @workspace/api-server run build
   ```

2. Create a `Procfile` in `artifacts/api-server/`:
   ```
   web: node --enable-source-maps dist/index.mjs
   ```

3. Zip and deploy to Elastic Beanstalk:
   ```bash
   cd artifacts/api-server
   zip -r deploy.zip dist/ Procfile
   eb init && eb deploy
   ```

4. Build the frontend and upload to S3:
   ```bash
   BASE_PATH=/ PORT=80 pnpm --filter @workspace/bookly-ai run build
   aws s3 sync artifacts/bookly-ai/dist/public s3://your-bucket --delete
   ```

5. Configure CloudFront with a custom error page: `403 → /index.html` (200) for SPA routing.

**Option B — ECS with Docker**

Use the provided `Dockerfile.api` and `Dockerfile.web` with ECR and ECS Fargate. Push images to ECR, define a task definition with both containers, and create a service with an Application Load Balancer.

---

## Production checklist

- [ ] All required environment variables set (`DATABASE_URL`, `CLERK_*`)
- [ ] `NODE_ENV=production` in API environment
- [ ] Database migrations applied (`pnpm --filter @workspace/db run migrate`)
- [ ] HTTPS configured (TLS certificate)
- [ ] Stripe webhook endpoint registered: `https://yourdomain.com/api/stripe/webhook`
  - Events: `checkout.session.completed`, `checkout.session.expired`
- [ ] `STRIPE_WEBHOOK_SECRET` set to the webhook signing secret
- [ ] Clerk production instance configured (not development keys)
- [ ] CORS origins reviewed (restrict from `origin: true` to explicit domain in production)
- [ ] Rate limits tuned for expected traffic
- [ ] Database backups configured
- [ ] Health check endpoint verified: `GET /api/healthz`

---

## Project structure

```
booklyai/
├── artifacts/
│   ├── api-server/          # Express 5 API
│   │   └── src/
│   │       ├── routes/      # Route handlers
│   │       ├── middlewares/ # Auth, rate limiting
│   │       └── lib/         # Stripe, OpenAI, email
│   └── bookly-ai/           # React + Vite frontend
│       └── src/
│           ├── pages/       # Route pages
│           └── components/  # Shared UI
├── lib/
│   ├── db/                  # Drizzle schema + migrations
│   ├── api-spec/            # OpenAPI 3.1 spec (source of truth)
│   ├── api-client-react/    # Generated React Query hooks
│   └── api-zod/             # Generated Zod schemas
├── Dockerfile.api
├── Dockerfile.web
├── docker-compose.yml
└── .env.example
```

---

## Licence

MIT — see `LICENSE`.
