// Main application entry point
import { OpenAPIHono } from '@hono/zod-openapi';
import { swaggerUI } from '@hono/swagger-ui';
import { cors } from 'hono/cors';
import type { Env } from './types';

// Import routes
import usersRoutes from './routes/admin/users';
import incomesRoutes from './routes/admin/incomes';
import expensesRoutes from './routes/admin/expenses';
import viewRoutes from './routes/public/view';
import frontendRoutes from './routes/frontend';

// Create main app
const app = new OpenAPIHono<{ Bindings: Env }>();

// Middleware
app.use('/*', cors());

// Health check
app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount frontend routes (HTML pages)
app.route('/', frontendRoutes);

// Mount API routes with /api prefix
app.route('/api/admin', usersRoutes);
app.route('/api/admin', incomesRoutes);
app.route('/api/admin', expensesRoutes);
app.route('/api', viewRoutes);

// OpenAPI documentation
app.doc('/openapi.json', {
  openapi: '3.0.0',
  info: {
    version: '1.0.0',
    title: 'Iuran Management API',
    description: `
# Sistem Manajemen Dana Iuran

API untuk mengelola dana iuran dengan fitur:
- **Admin Panel**: Kelola user, pemasukan, dan pengeluaran
- **Auto/Manual Allocation**: Sistem otomatis atau manual untuk alokasi dana
- **Draft & Confirm**: Preview alokasi sebelum konfirmasi
- **Public View**: Link unik untuk member melihat laporan mereka
- **Export CSV**: Download riwayat transaksi

## Authentication
Saat ini tidak ada autentikasi. Admin routes dapat diakses langsung.
Member menggunakan unique token (UUID) untuk akses laporan mereka.

## Workflow Pengeluaran
1. **Create Draft**: POST /api/admin/expenses/draft (pilih auto/manual)
2. **Preview**: Response menampilkan alokasi dana per user
3. **Edit (Optional)**: PATCH /api/admin/expenses/{id}/allocations
4. **Confirm**: POST /api/admin/expenses/{id}/confirm (potong saldo)

## API Prefix
Semua API endpoints menggunakan prefix /api/ untuk menghindari konflik dengan frontend HTML routes.

## Database
Menggunakan Cloudflare D1 (SQLite) dengan tabel:
- users (admin & member)
- incomes (pemasukan)
- expenses (pengeluaran)
- expense_allocations (alokasi dana)
    `,
  },
  servers: [
    {
      url: 'http://localhost:8787',
      description: 'Local development',
    },
    {
      url: 'https://iuran-api.your-subdomain.workers.dev',
      description: 'Production',
    },
  ],
  tags: [
    { name: 'Admin - Users', description: 'User management (admin & members)' },
    { name: 'Admin - Incomes', description: 'Income/iuran recording' },
    { name: 'Admin - Expenses', description: 'Expense management with allocation' },
    { name: 'Public - Member View', description: 'Public access for members via unique token' },
  ],
});

// Swagger UI
app.get('/docs', swaggerUI({ url: '/openapi.json' }));

// API info endpoint
app.get('/api', (c) => {
  return c.json({
    message: 'Iuran Management API',
    version: '1.0.0',
    documentation: '/docs',
    openapi: '/openapi.json',
    endpoints: {
      admin: {
        users: '/api/admin/users',
        incomes: '/api/admin/incomes',
        expenses: '/api/admin/expenses',
      },
      public: {
        view: '/api/view/{token}',
        export: '/api/view/{token}/export',
      },
    },
  });
});

export default app;
