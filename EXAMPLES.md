# API Examples - Copy & Paste Ready

Contoh request/response untuk testing API. Ganti `localhost:8787` dengan URL production Anda jika sudah deploy.

---

## 🔧 Setup: Create Users & Add Balance

### 1. Create Admin User
```bash
curl -X POST http://localhost:8787/admin/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin Utama",
    "role": "admin"
  }'
```

**Response:**
```json
{
  "id": 1,
  "name": "Admin Utama",
  "role": "admin",
  "unique_token": null,
  "balance": 0,
  "created_at": "2024-01-15T10:00:00.000Z"
}
```

---

### 2. Create Members
```bash
# Member 1: Andi
curl -X POST http://localhost:8787/admin/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Andi",
    "role": "member"
  }'

# Member 2: Budi
curl -X POST http://localhost:8787/admin/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Budi",
    "role": "member"
  }'

# Member 3: Citra
curl -X POST http://localhost:8787/admin/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Citra",
    "role": "member"
  }'
```

**Response (example):**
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

**💡 PENTING: Simpan `unique_token` untuk setiap member!**

---

### 3. Add Incomes
```bash
# Andi: Rp 100,000
curl -X POST http://localhost:8787/admin/incomes \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 2,
    "amount": 100000,
    "description": "Iuran bulan Januari 2024"
  }'

# Budi: Rp 150,000
curl -X POST http://localhost:8787/admin/incomes \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 3,
    "amount": 150000,
    "description": "Iuran bulan Januari 2024"
  }'

# Citra: Rp 50,000
curl -X POST http://localhost:8787/admin/incomes \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 4,
    "amount": 50000,
    "description": "Iuran bulan Januari 2024"
  }'
```

**Response:**
```json
{
  "id": 1,
  "user_id": 2,
  "amount": 100000,
  "description": "Iuran bulan Januari 2024",
  "created_at": "2024-01-15T11:00:00.000Z"
}
```

---

### 4. Check All Users & Balances
```bash
curl http://localhost:8787/admin/users
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Admin Utama",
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
  },
  {
    "id": 3,
    "name": "Budi",
    "role": "member",
    "unique_token": "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e",
    "balance": 150000,
    "created_at": "2024-01-15T10:31:00.000Z"
  },
  {
    "id": 4,
    "name": "Citra",
    "role": "member",
    "unique_token": "c3d4e5f6-a7b8-4c9d-0e1f-2a3b4c5d6e7f",
    "balance": 50000,
    "created_at": "2024-01-15T10:32:00.000Z"
  }
]
```

---

## 💸 Scenario 1: Auto Allocation

### 1. Create Expense Draft (Auto Mode)
```bash
curl -X POST http://localhost:8787/admin/expenses/draft \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 80000,
    "description": "Beli snack untuk rapat bulanan",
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
      "user_id": 3,
      "user_name": "Budi",
      "allocated": 80000,
      "balance_after": 70000
    }
  ],
  "warnings": []
}
```

**Penjelasan:**
- Sistem otomatis pilih Budi (saldo tertinggi: Rp 150k)
- Alokasi Rp 80k dari Budi
- Saldo Budi setelahnya: Rp 70k

---

### 2. Confirm Expense
```bash
curl -X POST http://localhost:8787/admin/expenses/1/confirm
```

**Response:**
```json
{
  "success": true,
  "message": "Expense confirmed successfully"
}
```

**Side Effect:**
- Saldo Budi berkurang Rp 80k (150k → 70k)
- Status expense berubah: draft → confirmed

---

### 3. Check Updated Balances
```bash
curl http://localhost:8787/admin/users
```

**Budi balance sekarang: Rp 70,000**

---

## 💸 Scenario 2: Manual Allocation

### 1. Create Expense Draft (Manual Mode)
```bash
curl -X POST http://localhost:8787/admin/expenses/draft \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 120000,
    "description": "Beli perlengkapan kantor",
    "allocation_mode": "manual",
    "manual_allocations": [
      {"user_id": 2, "amount": 70000},
      {"user_id": 4, "amount": 50000}
    ]
  }'
```

**Response:**
```json
{
  "expense_id": 2,
  "status": "draft",
  "allocations": [
    {
      "user_id": 2,
      "user_name": "Andi",
      "allocated": 70000,
      "balance_after": 30000
    },
    {
      "user_id": 4,
      "user_name": "Citra",
      "allocated": 50000,
      "balance_after": 0
    }
  ],
  "warnings": [
    "Saldo Citra akan menjadi 0 (rendah)"
  ]
}
```

**Penjelasan:**
- Admin pilih Andi (Rp 70k) + Citra (Rp 50k)
- Total: Rp 120k ✅
- Warning: Saldo Citra akan habis

---

### 2. Edit Allocations (Optional)
```bash
curl -X PATCH http://localhost:8787/admin/expenses/2/allocations \
  -H "Content-Type: application/json" \
  -d '{
    "allocations": [
      {"user_id": 2, "amount": 50000},
      {"user_id": 3, "amount": 70000}
    ]
  }'
```

**Response:**
```json
{
  "success": true,
  "allocations": [
    {
      "user_id": 2,
      "user_name": "Andi",
      "allocated": 50000,
      "balance_after": 50000
    },
    {
      "user_id": 3,
      "user_name": "Budi",
      "allocated": 70000,
      "balance_after": 0
    }
  ]
}
```

**Penjelasan:**
- Alokasi diubah: Andi Rp 50k, Budi Rp 70k
- Total tetap Rp 120k

---

### 3. Confirm Expense
```bash
curl -X POST http://localhost:8787/admin/expenses/2/confirm
```

**Response:**
```json
{
  "success": true,
  "message": "Expense confirmed successfully"
}
```

---

## 📎 Scenario 3: Upload Proof

### 1. Upload Receipt Image
```bash
curl -X POST http://localhost:8787/admin/expenses/1/proof \
  -F "proof_file=@/path/to/receipt.jpg"
```

**Response:**
```json
{
  "success": true,
  "file_path": "/proofs/1_1705320000000_receipt.jpg"
}
```

**Penjelasan:**
- File disimpan di R2 bucket
- Path saved di database
- Bisa upload untuk draft atau confirmed expense

---

## 📊 Scenario 4: View Reports

### 1. Get All Expenses
```bash
curl http://localhost:8787/admin/expenses
```

**Response:**
```json
[
  {
    "id": 1,
    "amount": 80000,
    "description": "Beli snack untuk rapat bulanan",
    "proof_file_path": "/proofs/1_1705320000000_receipt.jpg",
    "status": "confirmed",
    "created_by_user_id": 1,
    "created_at": "2024-01-15T12:00:00.000Z",
    "confirmed_at": "2024-01-15T12:30:00.000Z"
  },
  {
    "id": 2,
    "amount": 120000,
    "description": "Beli perlengkapan kantor",
    "proof_file_path": null,
    "status": "confirmed",
    "created_by_user_id": 1,
    "created_at": "2024-01-15T13:00:00.000Z",
    "confirmed_at": "2024-01-15T13:15:00.000Z"
  }
]
```

---

### 2. Get Expense Details
```bash
curl http://localhost:8787/admin/expenses/2
```

**Response:**
```json
{
  "id": 2,
  "amount": 120000,
  "description": "Beli perlengkapan kantor",
  "proof_file_path": null,
  "status": "confirmed",
  "created_by_user_id": 1,
  "created_at": "2024-01-15T13:00:00.000Z",
  "confirmed_at": "2024-01-15T13:15:00.000Z",
  "allocations": [
    {
      "user_id": 2,
      "user_name": "Andi",
      "allocated": 50000,
      "allocation_type": "manual"
    },
    {
      "user_id": 3,
      "user_name": "Budi",
      "allocated": 70000,
      "allocation_type": "manual"
    }
  ]
}
```

---

### 3. Filter Expenses by Status
```bash
# Only drafts
curl http://localhost:8787/admin/expenses?status=draft

# Only confirmed
curl http://localhost:8787/admin/expenses?status=confirmed
```

---

## 👤 Scenario 5: Member View

### 1. View Member Report
```bash
# Ganti dengan unique_token Andi
curl http://localhost:8787/view/a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d
```

**Response:**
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
      "description": "Beli perlengkapan kantor",
      "created_at": "2024-01-15T13:15:00.000Z",
      "expense_id": 2
    }
  ]
}
```

**Penjelasan:**
- Saldo awal: Rp 100k (income)
- Pengeluaran: Rp 50k (expense)
- Saldo akhir: Rp 50k

---

### 2. Export to CSV
```bash
curl http://localhost:8787/view/a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d/export \
  -o andi_report.csv
```

**File Content (andi_report.csv):**
```csv
Tanggal,Tipe,Jumlah,Deskripsi
15/01/2024,Pemasukan,100000,"Iuran bulan Januari 2024"
15/01/2024,Pengeluaran,-50000,"Beli perlengkapan kantor"

Saldo Akhir:,50000
```

---

## ❌ Error Scenarios

### 1. Insufficient Balance (Auto Mode)
```bash
curl -X POST http://localhost:8787/admin/expenses/draft \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 500000,
    "description": "Pengeluaran besar",
    "allocation_mode": "auto"
  }'
```

**Response (400):**
```json
{
  "error": "Total saldo member: 220000, dibutuhkan: 500000, kurang: 280000"
}
```

---

### 2. Insufficient Balance (Manual Mode)
```bash
curl -X POST http://localhost:8787/admin/expenses/draft \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100000,
    "description": "Test",
    "allocation_mode": "manual",
    "manual_allocations": [
      {"user_id": 2, "amount": 100000}
    ]
  }'
```

**Response (400):**
```json
{
  "error": "Saldo tidak cukup",
  "details": [
    {
      "user_id": 2,
      "name": "Andi",
      "requested": 100000,
      "available": 50000,
      "shortfall": 50000
    }
  ]
}
```

---

### 3. Invalid Total (Manual Mode)
```bash
curl -X POST http://localhost:8787/admin/expenses/draft \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100000,
    "description": "Test",
    "allocation_mode": "manual",
    "manual_allocations": [
      {"user_id": 2, "amount": 50000},
      {"user_id": 3, "amount": 40000}
    ]
  }'
```

**Response (400):**
```json
{
  "error": "Total alokasi (90000) tidak sama dengan total pengeluaran (100000)"
}
```

---

### 4. Edit Confirmed Expense
```bash
curl -X PATCH http://localhost:8787/admin/expenses/1/allocations \
  -H "Content-Type: application/json" \
  -d '{
    "allocations": [
      {"user_id": 2, "amount": 80000}
    ]
  }'
```

**Response (400):**
```json
{
  "error": "Can only edit draft expenses"
}
```

---

### 5. Invalid Token
```bash
curl http://localhost:8787/view/invalid-token-123
```

**Response (404):**
```json
{
  "error": "Invalid token or user not found"
}
```

---

## 🧪 Complete Test Flow

Copy-paste semua command ini untuk test lengkap:

```bash
# 1. Create users
curl -X POST http://localhost:8787/admin/users -H "Content-Type: application/json" -d '{"name": "Admin", "role": "admin"}'
curl -X POST http://localhost:8787/admin/users -H "Content-Type: application/json" -d '{"name": "Andi", "role": "member"}'
curl -X POST http://localhost:8787/admin/users -H "Content-Type: application/json" -d '{"name": "Budi", "role": "member"}'

# 2. Add incomes
curl -X POST http://localhost:8787/admin/incomes -H "Content-Type: application/json" -d '{"user_id": 2, "amount": 100000, "description": "Iuran Januari"}'
curl -X POST http://localhost:8787/admin/incomes -H "Content-Type: application/json" -d '{"user_id": 3, "amount": 150000, "description": "Iuran Januari"}'

# 3. Create expense (auto)
curl -X POST http://localhost:8787/admin/expenses/draft -H "Content-Type: application/json" -d '{"amount": 50000, "description": "Beli snack", "allocation_mode": "auto"}'

# 4. Confirm expense
curl -X POST http://localhost:8787/admin/expenses/1/confirm

# 5. Check balances
curl http://localhost:8787/admin/users

# 6. View member report (ganti TOKEN dengan unique_token dari step 1)
curl http://localhost:8787/view/TOKEN
```

---

## 📝 Notes

- Semua amount dalam **Rupiah** (integer)
- Timestamps dalam **ISO 8601** format
- User ID dimulai dari **1** (auto-increment)
- Expense ID dimulai dari **1** (auto-increment)
- Token format: **UUID v4** (36 characters)

---

Selamat testing! 🚀
