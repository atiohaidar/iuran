# Quick Start Guide

Panduan cepat untuk menjalankan Iuran Management API.

## 1. Install Dependencies

```bash
npm install
```

## 2. Setup Cloudflare

### Login ke Cloudflare
```bash
npx wrangler login
```

### Buat D1 Database
```bash
npx wrangler d1 create iuran-db
```

**Output:**
```
✅ Successfully created DB 'iuran-db'!

[[d1_databases]]
binding = "DB"
database_name = "iuran-db"
database_id = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
```

**Copy `database_id` ke `wrangler.toml`** (ganti `your-database-id-here`)

### Buat R2 Bucket
```bash
npx wrangler r2 bucket create iuran-proofs
```

## 3. Setup Database

### Jalankan Migration (Local)
```bash
npm run db:migrate
```

### Isi Data Awal (Optional)
```bash
npm run db:seed
```

Data seed akan membuat:
- 1 admin user
- 4 member users (Andi, Budi, Citra, Dewi)
- Sample incomes

## 4. Jalankan Development Server

```bash
npm run dev
```

Server akan berjalan di: **http://localhost:8787**

## 5. Test API

### Buka Swagger UI
```
http://localhost:8787/docs
```

### Test dengan cURL

#### Create Member
```bash
curl -X POST http://localhost:8787/admin/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Andi", "role": "member"}'
```

**Response:**
```json
{
  "id": 2,
  "name": "Andi",
  "role": "member",
  "unique_token": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "balance": 0,
  "created_at": "2024-01-15T10:30:00.000Z"
}
```

**Simpan `unique_token` untuk akses member view!**

#### Add Income
```bash
curl -X POST http://localhost:8787/admin/incomes \
  -H "Content-Type: application/json" \
  -d '{"user_id": 2, "amount": 100000, "description": "Iuran Januari"}'
```

#### Create Expense (Auto Mode)
```bash
curl -X POST http://localhost:8787/admin/expenses/draft \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 50000,
    "description": "Beli snack rapat",
    "allocation_mode": "auto"
  }'
```

**Response:**
```json
{
  "expense_id": 1,
  "status": "draft",
  "allocations": [
    {
      "user_id": 2,
      "user_name": "Andi",
      "allocated": 50000,
      "balance_after": 50000
    }
  ],
  "warnings": []
}
```

#### Confirm Expense
```bash
curl -X POST http://localhost:8787/admin/expenses/1/confirm
```

#### View Member Report
```bash
curl http://localhost:8787/view/a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d
```

## 6. Deploy ke Production

### Update wrangler.toml
Pastikan `database_id` sudah benar.

### Run Migration di Production
```bash
npm run db:migrate:remote
```

### Deploy
```bash
npm run deploy
```

**Output:**
```
✨ Success! Uploaded to Cloudflare Workers
🌍 https://iuran-api.YOUR_SUBDOMAIN.workers.dev
```

## 7. Test Production

Ganti `localhost:8787` dengan URL production Anda:

```bash
curl https://iuran-api.YOUR_SUBDOMAIN.workers.dev/health
```

## Troubleshooting

### Error: Database not found
```bash
# Check database exists
npx wrangler d1 list

# Re-run migration
npm run db:migrate
```

### Error: R2 bucket not found
```bash
# Check bucket exists
npx wrangler r2 bucket list

# Create if missing
npx wrangler r2 bucket create iuran-proofs
```

### TypeScript errors saat development
```bash
# Install dependencies lagi
npm install

# Clear cache
rm -rf node_modules .wrangler
npm install
```

## Next Steps

1. **Baca API Documentation**: `API_DOCUMENTATION.md`
2. **Explore Swagger UI**: http://localhost:8787/docs
3. **Customize**: Edit routes di `src/routes/`
4. **Add Authentication**: Implement JWT/API keys jika diperlukan

## Useful Commands

```bash
# Development
npm run dev              # Start dev server

# Database
npm run db:migrate       # Run migration (local)
npm run db:migrate:remote # Run migration (production)
npm run db:seed          # Seed data (local)

# Deployment
npm run deploy           # Deploy to Cloudflare

# Monitoring
npx wrangler tail        # View logs (production)
```

## Resources

- **Cloudflare Workers Docs**: https://developers.cloudflare.com/workers/
- **Hono.js Docs**: https://hono.dev/
- **D1 Database Docs**: https://developers.cloudflare.com/d1/
- **R2 Storage Docs**: https://developers.cloudflare.com/r2/

## Support

Jika ada masalah:
1. Check `DEPLOYMENT.md` untuk troubleshooting
2. Check `API_DOCUMENTATION.md` untuk API reference
3. Lihat logs dengan `npx wrangler tail`
