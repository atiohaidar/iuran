# API Documentation - Iuran Management System

## Base URL
- **Local**: `http://localhost:8787`
- **Production**: `https://iuran-api.YOUR_SUBDOMAIN.workers.dev`

## Interactive Documentation
Access Swagger UI at `/docs` endpoint for interactive API testing.

---

## Admin Endpoints

### Users Management

#### 1. Create User
**POST** `/admin/users`

Create new admin or member user.

**Request Body:**
```json
{
  "name": "Andi",
  "role": "member"  // "admin" or "member"
}
```

**Response (201):**
```json
{
  "id": 1,
  "name": "Andi",
  "role": "member",
  "unique_token": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "balance": 0,
  "created_at": "2024-01-15T10:30:00.000Z"
}
```

**Notes:**
- Members automatically get a unique UUID token
- Admins have `unique_token = null`
- Initial balance is 0

---

#### 2. Get All Users
**GET** `/admin/users`

Retrieve all users with their current balances.

**Response (200):**
```json
[
  {
    "id": 1,
    "name": "Admin User",
    "role": "admin",
    "unique_token": null,
    "balance": 0,
    "created_at": "2024-01-15T10:00:00.000Z"
  },
  {
    "id": 2,
    "name": "Andi",
    "role": "member",
    "unique_token": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
    "balance": 100000,
    "created_at": "2024-01-15T10:30:00.000Z"
  }
]
```

---

#### 3. Get User by ID
**GET** `/admin/users/{id}`

Get specific user details.

**Response (200):**
```json
{
  "id": 2,
  "name": "Andi",
  "role": "member",
  "unique_token": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "balance": 100000,
  "created_at": "2024-01-15T10:30:00.000Z"
}
```

---

### Incomes Management

#### 4. Create Income
**POST** `/admin/incomes`

Record income/iuran for a member. Automatically updates member balance.

**Request Body:**
```json
{
  "user_id": 2,
  "amount": 100000,
  "description": "Iuran bulan Januari 2024"
}
```

**Response (201):**
```json
{
  "id": 1,
  "user_id": 2,
  "amount": 100000,
  "description": "Iuran bulan Januari 2024",
  "created_at": "2024-01-15T11:00:00.000Z"
}
```

**Side Effect:**
- User balance increased by `amount`

---

#### 5. Get All Incomes
**GET** `/admin/incomes?user_id={optional}`

Retrieve all income records, optionally filtered by user.

**Query Parameters:**
- `user_id` (optional): Filter by specific user

**Response (200):**
```json
[
  {
    "id": 1,
    "user_id": 2,
    "amount": 100000,
    "description": "Iuran bulan Januari 2024",
    "created_at": "2024-01-15T11:00:00.000Z"
  }
]
```

---

### Expenses Management

#### 6. Create Expense Draft
**POST** `/admin/expenses/draft`

Create expense draft with allocation preview. Supports auto or manual allocation.

**Request Body (Auto Mode):**
```json
{
  "amount": 50000,
  "description": "Beli snack untuk rapat",
  "allocation_mode": "auto"
}
```

**Request Body (Manual Mode):**
```json
{
  "amount": 100000,
  "description": "Beli perlengkapan kantor",
  "allocation_mode": "manual",
  "manual_allocations": [
    {"user_id": 2, "amount": 60000},
    {"user_id": 3, "amount": 40000}
  ]
}
```

**Response (201):**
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

**Error Response (400) - Insufficient Balance:**
```json
{
  "error": "Total saldo member: 30000, dibutuhkan: 50000, kurang: 20000"
}
```

**Error Response (400) - Manual Validation:**
```json
{
  "error": "Saldo tidak cukup",
  "details": [
    {
      "user_id": 3,
      "name": "Budi",
      "requested": 40000,
      "available": 30000,
      "shortfall": 10000
    }
  ]
}
```

**Notes:**
- **Auto mode**: System allocates from members with highest balance first
- **Manual mode**: Admin specifies exact allocation per user
- Draft does NOT deduct balance yet
- Warnings shown if user balance becomes low (<10k)

---

#### 7. Get Expense by ID
**GET** `/admin/expenses/{id}`

Get expense details with allocations.

**Response (200):**
```json
{
  "id": 1,
  "amount": 50000,
  "description": "Beli snack untuk rapat",
  "proof_file_path": null,
  "status": "draft",
  "created_by_user_id": 1,
  "created_at": "2024-01-15T12:00:00.000Z",
  "confirmed_at": null,
  "allocations": [
    {
      "user_id": 2,
      "user_name": "Andi",
      "allocated": 50000,
      "allocation_type": "auto"
    }
  ]
}
```

---

#### 8. Get All Expenses
**GET** `/admin/expenses?status={optional}`

Retrieve all expenses, optionally filtered by status.

**Query Parameters:**
- `status` (optional): `draft` or `confirmed`

**Response (200):**
```json
[
  {
    "id": 1,
    "amount": 50000,
    "description": "Beli snack untuk rapat",
    "proof_file_path": "/proofs/1_1705320000000_receipt.jpg",
    "status": "confirmed",
    "created_by_user_id": 1,
    "created_at": "2024-01-15T12:00:00.000Z",
    "confirmed_at": "2024-01-15T12:30:00.000Z"
  }
]
```

---

#### 9. Update Allocations
**PATCH** `/admin/expenses/{id}/allocations`

Update fund allocations for a draft expense.

**Request Body:**
```json
{
  "allocations": [
    {"user_id": 2, "amount": 30000},
    {"user_id": 3, "amount": 20000}
  ]
}
```

**Response (200):**
```json
{
  "success": true,
  "allocations": [
    {
      "user_id": 2,
      "user_name": "Andi",
      "allocated": 30000,
      "balance_after": 70000
    },
    {
      "user_id": 3,
      "user_name": "Budi",
      "allocated": 20000,
      "balance_after": 80000
    }
  ]
}
```

**Error (400):**
```json
{
  "error": "Can only edit draft expenses"
}
```

**Notes:**
- Only works for `status = "draft"`
- Total allocations must equal expense amount
- Re-validates user balances

---

#### 10. Confirm Expense
**POST** `/admin/expenses/{id}/confirm`

Confirm expense and deduct member balances.

**Response (200):**
```json
{
  "success": true,
  "message": "Expense confirmed successfully"
}
```

**Error (400) - Balance Changed:**
```json
{
  "error": "Saldo tidak mencukupi saat konfirmasi",
  "details": [
    {
      "user_id": 2,
      "name": "Andi",
      "required": 50000,
      "available": 30000,
      "error": "Saldo berubah sejak draft dibuat"
    }
  ]
}
```

**Side Effects:**
- Deducts balance from allocated users
- Changes status from `draft` to `confirmed`
- Sets `confirmed_at` timestamp
- **Irreversible** - cannot edit after confirmation

---

#### 11. Delete Expense
**DELETE** `/admin/expenses/{id}`

Delete a draft expense.

**Response (200):**
```json
{
  "success": true,
  "message": "Expense deleted successfully"
}
```

**Notes:**
- Only works for draft expenses
- Deletes expense and all allocations (CASCADE)

---

#### 12. Upload Proof File
**POST** `/admin/expenses/{id}/proof`

Upload proof/receipt file for an expense.

**Request:**
- Content-Type: `multipart/form-data`
- Field name: `proof_file`
- Supported: Images (JPG, PNG), PDF

**Example (curl):**
```bash
curl -X POST http://localhost:8787/admin/expenses/1/proof \
  -F "proof_file=@receipt.jpg"
```

**Response (200):**
```json
{
  "success": true,
  "file_path": "/proofs/1_1705320000000_receipt.jpg"
}
```

**Notes:**
- Files stored in Cloudflare R2 bucket
- File path saved to `expenses.proof_file_path`
- Can upload for both draft and confirmed expenses

---

## Public Endpoints

### Member View (No Authentication)

#### 13. Get Member Report
**GET** `/view/{unique_token}`

Get member financial report via unique token.

**Example:**
```
GET /view/a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d
```

**Response (200):**
```json
{
  "user": {
    "id": 2,
    "name": "Andi",
    "role": "member",
    "unique_token": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
    "balance": 50000,
    "created_at": "2024-01-15T10:30:00.000Z"
  },
  "balance": 50000,
  "transactions": [
    {
      "type": "income",
      "transaction_id": 1,
      "amount": 100000,
      "description": "Iuran bulan Januari 2024",
      "created_at": "2024-01-15T11:00:00.000Z",
      "expense_id": null
    },
    {
      "type": "expense",
      "transaction_id": 1,
      "amount": -50000,
      "description": "Beli snack untuk rapat",
      "created_at": "2024-01-15T12:30:00.000Z",
      "expense_id": 1
    }
  ]
}
```

**Error (404):**
```json
{
  "error": "Invalid token or user not found"
}
```

**Notes:**
- No authentication required
- Token must be valid UUID
- Only shows confirmed expenses
- Transactions sorted by date (newest first)

---

#### 14. Export CSV
**GET** `/view/{unique_token}/export`

Download transaction history as CSV file.

**Example:**
```
GET /view/a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d/export
```

**Response (200):**
```csv
Tanggal,Tipe,Jumlah,Deskripsi
15/01/2024,Pemasukan,100000,"Iuran bulan Januari 2024"
15/01/2024,Pengeluaran,-50000,"Beli snack untuk rapat"

Saldo Akhir:,50000
```

**Headers:**
```
Content-Type: text/csv
Content-Disposition: attachment; filename="transaksi_Andi_1705320000000.csv"
```

---

## Utility Endpoints

#### 15. Health Check
**GET** `/health`

Check API status.

**Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T12:00:00.000Z"
}
```

---

#### 16. API Info
**GET** `/`

Get API information and available endpoints.

**Response (200):**
```json
{
  "message": "Iuran Management API",
  "version": "1.0.0",
  "documentation": "/docs",
  "openapi": "/openapi.json",
  "endpoints": {
    "admin": {
      "users": "/admin/users",
      "incomes": "/admin/incomes",
      "expenses": "/admin/expenses"
    },
    "public": {
      "view": "/view/{token}",
      "export": "/view/{token}/export"
    }
  }
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message",
  "details": {} // Optional, additional error context
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `404` - Not Found
- `500` - Internal Server Error

---

## Workflow Example

### Complete Expense Flow

```bash
# 1. Create member
curl -X POST http://localhost:8787/admin/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Andi", "role": "member"}'

# 2. Add income
curl -X POST http://localhost:8787/admin/incomes \
  -H "Content-Type: application/json" \
  -d '{"user_id": 2, "amount": 100000, "description": "Iuran Januari"}'

# 3. Create expense draft (auto)
curl -X POST http://localhost:8787/admin/expenses/draft \
  -H "Content-Type: application/json" \
  -d '{"amount": 50000, "description": "Beli snack", "allocation_mode": "auto"}'

# 4. Upload proof
curl -X POST http://localhost:8787/admin/expenses/1/proof \
  -F "proof_file=@receipt.jpg"

# 5. Confirm expense
curl -X POST http://localhost:8787/admin/expenses/1/confirm

# 6. View member report
curl http://localhost:8787/view/{UNIQUE_TOKEN}

# 7. Export CSV
curl http://localhost:8787/view/{UNIQUE_TOKEN}/export -o report.csv
```

---

## Rate Limits

Cloudflare Workers free tier:
- 100,000 requests/day
- 10ms CPU time per request

No specific rate limiting implemented. Add if needed for production.

---

## CORS

CORS enabled for all origins. Modify in `src/index.ts` if you need to restrict.

---

## Support

For issues or questions, refer to:
- Swagger UI: `/docs`
- OpenAPI Spec: `/openapi.json`
- Deployment Guide: `DEPLOYMENT.md`
