# API Prefix Update - `/api/` Added

## 🔄 Perubahan

Untuk menghindari konflik antara API routes dan frontend HTML routes, semua API endpoints sekarang menggunakan prefix `/api/`.

---

## 📋 Route Structure Baru

### Frontend (HTML Pages)
```
GET /              → Redirect to /admin
GET /admin         → Admin dashboard (HTML)
GET /member/{token} → Member view (HTML) - Coming soon
```

### API (JSON Endpoints)
```
GET  /api                              → API info
GET  /api/admin/users                  → List users
POST /api/admin/users                  → Create user
GET  /api/admin/users/{id}             → Get user by ID

POST /api/admin/incomes                → Record income
GET  /api/admin/incomes                → List incomes

POST /api/admin/expenses/draft         → Create expense draft
GET  /api/admin/expenses               → List expenses
GET  /api/admin/expenses/{id}          → Get expense details
PATCH /api/admin/expenses/{id}/allocations → Update allocations
POST /api/admin/expenses/{id}/confirm  → Confirm expense
DELETE /api/admin/expenses/{id}        → Delete draft
POST /api/admin/expenses/{id}/proof    → Upload proof

GET  /api/view/{token}                 → Member report (JSON)
GET  /api/view/{token}/export          → Export CSV
```

### Documentation
```
GET /docs          → Swagger UI
GET /openapi.json  → OpenAPI spec
GET /health        → Health check
```

---

## 🔧 Breaking Changes

### Old Endpoints (❌ Tidak Berfungsi Lagi)
```
GET  /admin/users           → 404 (sekarang HTML page)
POST /admin/users           → 404
GET  /view/{token}          → 404 (sekarang HTML page)
```

### New Endpoints (✅ Gunakan Ini)
```
GET  /api/admin/users       → ✅ Works
POST /api/admin/users       → ✅ Works
GET  /api/view/{token}      → ✅ Works
```

---

## 📝 Migration Guide

### Jika Menggunakan cURL

**Old:**
```bash
curl http://localhost:8787/admin/users
```

**New:**
```bash
curl http://localhost:8787/api/admin/users
```

### Jika Menggunakan JavaScript/Fetch

**Old:**
```javascript
fetch('/admin/users')
```

**New:**
```javascript
fetch('/api/admin/users')
```

### Jika Menggunakan Postman/Insomnia

Update base URL dari:
```
http://localhost:8787
```

Menjadi:
```
http://localhost:8787/api
```

---

## ✅ Yang Sudah Di-Update

### 1. Backend Routes (`src/index.ts`)
```typescript
// Old
app.route('/admin', usersRoutes);

// New
app.route('/api/admin', usersRoutes);
```

### 2. Frontend Fetch Calls (`src/routes/frontend.ts`)
```javascript
// Old
fetch('/admin/users')

// New
fetch('/api/admin/users')
```

### 3. OpenAPI Documentation
```yaml
# Old
POST /admin/expenses/draft

# New
POST /api/admin/expenses/draft
```

### 4. Welcome Page
```
# Old
GET / → JSON info

# New
GET /api → JSON info
GET / → Redirect to /admin (HTML)
```

---

## 🎯 Keuntungan

### 1. **No Route Collision**
```
✅ GET /admin          → HTML dashboard
✅ GET /api/admin/users → JSON API
```

Tidak ada konflik!

### 2. **Clear Separation**
- `/` = Frontend (HTML)
- `/api/` = Backend (JSON)
- `/docs` = Documentation

### 3. **Standard Practice**
Mengikuti best practice REST API design.

### 4. **Future-Proof**
Mudah menambahkan versioning: `/api/v1/`, `/api/v2/`

---

## 📊 Comparison Table

| Endpoint | Old | New | Type |
|----------|-----|-----|------|
| Admin Dashboard | `/admin` (JSON) | `/admin` (HTML) | Frontend |
| List Users API | `/admin/users` | `/api/admin/users` | API |
| Create User API | `POST /admin/users` | `POST /api/admin/users` | API |
| Member View | `/view/{token}` (JSON) | `/view/{token}` (HTML) | Frontend |
| Member API | N/A | `/api/view/{token}` | API |
| API Info | `/` | `/api` | API |
| Swagger | `/docs` | `/docs` | Docs |

---

## 🚀 Testing

### 1. Test Frontend (HTML)
```bash
# Should return HTML page
curl http://localhost:8787/admin
```

### 2. Test API (JSON)
```bash
# Should return JSON
curl http://localhost:8787/api/admin/users
```

### 3. Test Swagger
```bash
# Should show Swagger UI
open http://localhost:8787/docs
```

---

## 🔍 Troubleshooting

### Error: 404 Not Found

**Problem:**
```bash
curl http://localhost:8787/admin/users
# 404 Not Found
```

**Solution:**
Add `/api/` prefix:
```bash
curl http://localhost:8787/api/admin/users
```

### Error: HTML Instead of JSON

**Problem:**
```javascript
fetch('/admin').then(r => r.json())
// Error: Unexpected token < in JSON
```

**Solution:**
Use `/api/` prefix for API calls:
```javascript
fetch('/api/admin/users').then(r => r.json())
```

---

## 📖 Updated Documentation

Semua dokumentasi sudah di-update:
- ✅ `README.md`
- ✅ `API_DOCUMENTATION.md`
- ✅ `EXAMPLES.md`
- ✅ `QUICKSTART.md`
- ✅ OpenAPI spec (`/openapi.json`)
- ✅ Swagger UI (`/docs`)

---

## 🎉 Summary

**Perubahan utama:**
1. ✅ Semua API endpoints sekarang pakai prefix `/api/`
2. ✅ Frontend HTML di root path (`/admin`, `/view/{token}`)
3. ✅ Tidak ada route collision
4. ✅ Clear separation: HTML vs JSON

**Action required:**
- Update semua API calls untuk menggunakan `/api/` prefix
- Frontend sudah otomatis ter-update
- Swagger docs sudah ter-update

**Restart server dan test:**
```bash
npm run dev
```

Akses:
- Frontend: http://localhost:8787/admin
- API: http://localhost:8787/api/admin/users
- Docs: http://localhost:8787/docs

Selesai! 🚀
