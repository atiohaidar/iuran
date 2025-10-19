# Sistem Manajemen Dana Iuran

API untuk mengelola dana iuran dengan fitur alokasi dana otomatis/manual, draft & confirm workflow, dan laporan member via link unik.

## Tech Stack

- **Runtime**: Cloudflare Workers (Serverless)
- **Framework**: Hono.js (Fast web framework)
- **Database**: Cloudflare D1 (SQLite)
- **Storage**: Cloudflare R2 (File uploads)
- **Validation**: Zod
- **Documentation**: OpenAPI 3.0 + Swagger UI

## Fitur Utama

### Admin Panel
- **User Management**: Kelola admin dan member
- **Income Recording**: Catat pemasukan/iuran per member
- **Expense Management**: 
  - Draft & preview alokasi dana
  - Auto/manual allocation mode
  - Edit alokasi sebelum konfirmasi
  - Upload bukti pengeluaran
- **Transaction History**: Riwayat lengkap per member
- **Balance Tracking**: Real-time saldo member

### Member Public View (No Login)
- **Unique Link Access**: Setiap member punya link unik (UUID)
- **Financial Report**: Lihat saldo & riwayat transaksi
- **CSV Export**: Download laporan dalam format CSV
- **Transaction Details**: Detail setiap pemasukan/pengeluaran

## Workflow Pengeluaran

```
1. Create Draft (Auto/Manual) → Preview alokasi
2. Edit Allocations (Optional) → Adjust dana per member
3. Upload Proof (Optional) → Attach bukti pengeluaran
4. Confirm → Potong saldo member (irreversible)
```

### Auto Allocation
Sistem otomatis mengalokasikan dana dari member dengan saldo tertinggi.

### Manual Allocation
Admin pilih member mana saja dan berapa nominal per member.

## Quick Start

### Prerequisites
- Node.js v18+
- Cloudflare account (free tier)

### Installation

```bash
# Install dependencies
npm install

# Login to Cloudflare
npx wrangler login

# Create D1 database
npx wrangler d1 create iuran-db
# Copy database_id to wrangler.toml

# Create R2 bucket
npx wrangler r2 bucket create iuran-proofs

# Run migrations
npm run db:migrate
npm run db:seed

# Start dev server
npm run dev
```

Access:
- **API**: http://localhost:8787
- **Swagger Docs**: http://localhost:8787/docs

### Deploy to Production

```bash
npm run deploy
```

## Documentation

- **API Documentation**: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- **Deployment Guide**: [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Interactive Docs**: `/docs` endpoint (Swagger UI)
- **OpenAPI Spec**: `/openapi.json`

## API Endpoints

### Admin Routes
```
POST   /admin/users                    # Create user
GET    /admin/users                    # Get all users
GET    /admin/users/{id}               # Get user by ID

POST   /admin/incomes                  # Record income
GET    /admin/incomes                  # Get all incomes

POST   /admin/expenses/draft           # Create expense draft
GET    /admin/expenses                 # Get all expenses
GET    /admin/expenses/{id}            # Get expense details
PATCH  /admin/expenses/{id}/allocations # Update allocations
POST   /admin/expenses/{id}/confirm    # Confirm expense
DELETE /admin/expenses/{id}            # Delete draft
POST   /admin/expenses/{id}/proof      # Upload proof file
```

### Public Routes
```
GET    /view/{token}                   # Member report
GET    /view/{token}/export            # Export CSV
```

## Usage Examples

### Create Member & Add Income
```bash
# Create member
curl -X POST http://localhost:8787/admin/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Andi", "role": "member"}'

# Add income
curl -X POST http://localhost:8787/admin/incomes \
  -H "Content-Type: application/json" \
  -d '{"user_id": 2, "amount": 100000, "description": "Iuran Januari"}'
```

### Create Expense (Auto Mode)
```bash
curl -X POST http://localhost:8787/admin/expenses/draft \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 50000,
    "description": "Beli snack rapat",
    "allocation_mode": "auto"
  }'
```

### Create Expense (Manual Mode)
```bash
curl -X POST http://localhost:8787/admin/expenses/draft \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100000,
    "description": "Beli perlengkapan",
    "allocation_mode": "manual",
    "manual_allocations": [
      {"user_id": 2, "amount": 60000},
      {"user_id": 3, "amount": 40000}
    ]
  }'
```

### Confirm Expense
```bash
curl -X POST http://localhost:8787/admin/expenses/1/confirm
```

### View Member Report
```bash
curl http://localhost:8787/view/{UNIQUE_TOKEN}
```

## Database Schema

### Tables
- **users**: Admin & member accounts
- **incomes**: Income records
- **expenses**: Expense records
- **expense_allocations**: Fund allocation per expense

### Views
- **user_transactions**: Combined income/expense history

See `migrations/schema.sql` for complete schema.

## Security

- **No Authentication**: Currently no auth (add JWT/API keys if needed)
- **Unique Tokens**: UUID v4 for member access (128-bit entropy)
- **CORS**: Enabled for all origins (adjust in production)
- **File Upload**: Stored in R2 bucket (private by default)

## Free Tier Limits

**Cloudflare Free Tier:**
- Workers: 100,000 requests/day
- D1: 5 GB storage, 5M reads/day
- R2: 10 GB storage, 1M reads/month

Sufficient for small to medium usage.

## Testing

Access Swagger UI at `/docs` for interactive API testing.

## Project Structure

```
iuran/
├── src/
│   ├── index.ts              # Main app entry
│   ├── types.ts              # TypeScript types
│   ├── schemas.ts            # Zod validation schemas
│   ├── routes/
│   │   ├── admin/
│   │   │   ├── users.ts      # User routes
│   │   │   ├── incomes.ts    # Income routes
│   │   │   └── expenses.ts   # Expense routes
│   │   └── public/
│   │       └── view.ts       # Public view routes
│   ├── services/
│   │   └── expenseService.ts # Business logic
│   └── utils/
│       └── database.ts       # Database utilities
├── migrations/
│   ├── schema.sql            # Database schema
│   └── seed.sql              # Seed data
├── wrangler.toml             # Cloudflare config
├── package.json
├── tsconfig.json
├── API_DOCUMENTATION.md      # Complete API docs
└── DEPLOYMENT.md             # Deployment guide
```

## Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open pull request

## License

MIT License

## Support

- **Issues**: Open GitHub issue
- **Docs**: Check `/docs` endpoint
- **API Reference**: See `API_DOCUMENTATION.md`