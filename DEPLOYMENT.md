# Deployment Guide - Iuran Management API

## Prerequisites

1. **Node.js** (v18 or higher)
2. **Cloudflare Account** (free tier works)
3. **Wrangler CLI** (Cloudflare Workers CLI)

## Setup Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Login to Cloudflare

```bash
npx wrangler login
```

### 3. Create D1 Database

```bash
# Create database
npx wrangler d1 create iuran-db

# Copy the database_id from output and update wrangler.toml
```

Update `wrangler.toml`:
```toml
[[d1_databases]]
binding = "DB"
database_name = "iuran-db"
database_id = "YOUR_DATABASE_ID_HERE"  # Replace this
```

### 4. Create R2 Bucket (for file uploads)

```bash
npx wrangler r2 bucket create iuran-proofs
```

### 5. Run Database Migrations

**Local (for testing):**
```bash
npm run db:migrate
npm run db:seed
```

**Production:**
```bash
npm run db:migrate:remote
```

### 6. Development Server

```bash
npm run dev
```

Access:
- API: http://localhost:8787
- Swagger Docs: http://localhost:8787/docs

### 7. Deploy to Production

```bash
npm run deploy
```

Your API will be available at:
```
https://iuran-api.YOUR_SUBDOMAIN.workers.dev
```

## Testing the API

### 1. Create Admin User
```bash
curl -X POST http://localhost:8787/admin/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Admin", "role": "admin"}'
```

### 2. Create Member
```bash
curl -X POST http://localhost:8787/admin/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Andi", "role": "member"}'
```

Response will include `unique_token` for the member.

### 3. Add Income
```bash
curl -X POST http://localhost:8787/admin/incomes \
  -H "Content-Type: application/json" \
  -d '{"user_id": 2, "amount": 100000, "description": "Iuran Januari"}'
```

### 4. Create Expense Draft (Auto Mode)
```bash
curl -X POST http://localhost:8787/admin/expenses/draft \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 50000,
    "description": "Beli snack rapat",
    "allocation_mode": "auto"
  }'
```

### 5. Confirm Expense
```bash
curl -X POST http://localhost:8787/admin/expenses/1/confirm
```

### 6. View Member Report
```bash
curl http://localhost:8787/view/{UNIQUE_TOKEN}
```

### 7. Export CSV
```bash
curl http://localhost:8787/view/{UNIQUE_TOKEN}/export -o report.csv
```

## API Documentation

Once deployed, access Swagger UI at:
- Local: http://localhost:8787/docs
- Production: https://your-worker.workers.dev/docs

## Environment Variables

Create `.dev.vars` for local development:
```
ENVIRONMENT=development
```

For production, set via Wrangler:
```bash
npx wrangler secret put ENVIRONMENT
# Enter: production
```

## Database Schema

See `migrations/schema.sql` for complete schema.

Tables:
- `users` - Admin and member accounts
- `incomes` - Income records
- `expenses` - Expense records
- `expense_allocations` - Fund allocation per expense
- `user_transactions` - View for transaction history

## Troubleshooting

### Database not found
```bash
# Re-run migrations
npm run db:migrate
```

### R2 bucket errors
```bash
# Verify bucket exists
npx wrangler r2 bucket list
```

### CORS issues
CORS is enabled for all origins. Adjust in `src/index.ts` if needed.

## Monitoring

View logs:
```bash
npx wrangler tail
```

## Cost

**Free Tier Limits:**
- Workers: 100,000 requests/day
- D1: 5 GB storage, 5M reads/day
- R2: 10 GB storage, 1M reads/month

This should be sufficient for small to medium usage.
