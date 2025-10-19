# Perubahan Behavior: Draft Langsung Potong Saldo

## 📋 Summary Perubahan

Sistem diubah dari **"draft tidak potong saldo"** menjadi **"draft langsung potong saldo"**.

---

## 🔄 Behavior Baru vs Lama

| Aksi | Behavior Lama | Behavior Baru |
|------|---------------|---------------|
| **Create Draft** | Saldo TIDAK berkurang | ✅ Saldo BERKURANG |
| **Member View** | Hanya tampil confirmed | ✅ Tampil draft + confirmed |
| **Status di View** | - | ✅ Ada label "draft" / "confirmed" |
| **Confirm** | Potong saldo | Hanya update status |
| **Delete Draft** | Hapus biasa | ✅ Refund saldo |

---

## 🗄️ Perubahan Database

### 1. View `user_transactions` (Updated)

**Sebelum:**
```sql
-- Hanya tampil confirmed
WHERE e.status = 'confirmed'
```

**Sesudah:**
```sql
-- Tampil semua (draft + confirmed) dengan kolom status
SELECT ..., e.status
-- TIDAK ADA WHERE clause
```

---

## 🔧 Perubahan Kode

### 1. `types.ts` - Tambah Field Status
```typescript
export interface UserTransaction {
  // ... fields lain
  status: 'draft' | 'confirmed' | null; // null untuk income
}
```

### 2. `schemas.ts` - Update Schema
```typescript
export const UserTransactionSchema = z.object({
  // ... fields lain
  status: z.enum(['draft', 'confirmed']).nullable(),
});
```

### 3. `expenseService.ts` - Potong Saldo Saat Draft
```typescript
export async function createExpenseWithAllocations(...) {
  // ... create expense & allocations
  
  // BARU: Potong saldo saat draft
  for (const alloc of allocations) {
    await deductUserBalance(db, alloc.user_id, alloc.allocated);
  }
  
  return { expense_id, status: 'draft', ... };
}
```

### 4. `expenseService.ts` - Confirm Hanya Update Status
```typescript
export async function confirmExpense(db, expenseId) {
  // BARU: Tidak potong saldo lagi (sudah dipotong saat draft)
  // Hanya update status
  await updateExpenseStatus(db, expenseId, 'confirmed');
}
```

### 5. `database.ts` - Tambah Refund Function
```typescript
export async function refundUserBalance(
  db: D1Database, 
  userId: number, 
  amount: number
): Promise<void> {
  await db.prepare(
    'UPDATE users SET balance = balance + ? WHERE id = ?'
  ).bind(amount, userId).run();
}
```

### 6. `expenses.ts` Route - Refund Saat Delete
```typescript
expenses.openapi(deleteExpenseRoute, async (c) => {
  const expense = await getExpenseById(c.env.DB, id);
  
  // Hanya bisa delete draft
  if (expense.status !== 'draft') {
    return c.json({ error: 'Can only delete draft expenses' }, 400);
  }
  
  // BARU: Refund saldo sebelum delete
  const allocations = await getAllocationsByExpense(c.env.DB, id);
  for (const alloc of allocations) {
    await refundUserBalance(c.env.DB, alloc.user_id, alloc.allocated_amount);
  }
  
  await deleteExpense(c.env.DB, id);
  return c.json({ message: 'Expense cancelled and balance refunded' });
});
```

---

## 📊 Flow Baru

### Scenario 1: Draft → Confirm

```
1. Create Draft (Andi: 100k)
   POST /admin/expenses/draft
   → Saldo Andi: 50k ✅ (langsung berkurang)
   → Status: draft
   
2. Member View
   GET /view/{token}
   → Tampil transaksi dengan status "draft" ✅
   
3. Confirm
   POST /admin/expenses/1/confirm
   → Saldo Andi: 50k (tidak berubah)
   → Status: confirmed ✅
```

### Scenario 2: Draft → Cancel (Delete)

```
1. Create Draft (Andi: 100k)
   POST /admin/expenses/draft
   → Saldo Andi: 50k (berkurang)
   
2. Cancel Draft
   DELETE /admin/expenses/1
   → Saldo Andi: 100k ✅ (dikembalikan)
   → Draft dihapus
```

### Scenario 3: Member View

```
GET /view/{token}

Response:
{
  "user": { "balance": 50000 },
  "transactions": [
    {
      "type": "income",
      "amount": 100000,
      "status": null  // Income tidak punya status
    },
    {
      "type": "expense",
      "amount": -50000,
      "status": "draft",  ✅ Tampil status
      "description": "Beli snack (pending)"
    }
  ]
}
```

---

## 🚀 Cara Apply Perubahan

### 1. Update Database View

```bash
# Drop & recreate view
npx wrangler d1 execute iuran-db --local --file=./migrations/update_view.sql
```

### 2. Restart Dev Server

```bash
npm run dev
```

### 3. Test Behavior Baru

```bash
# Create member
curl -X POST http://localhost:8787/admin/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Andi", "role": "member"}'

# Add income
curl -X POST http://localhost:8787/admin/incomes \
  -H "Content-Type: application/json" \
  -d '{"user_id": 2, "amount": 100000, "description": "Iuran"}'

# Create draft (saldo langsung berkurang)
curl -X POST http://localhost:8787/admin/expenses/draft \
  -H "Content-Type: application/json" \
  -d '{"amount": 50000, "description": "Beli snack", "allocation_mode": "auto"}'

# Check saldo (harusnya 50k)
curl http://localhost:8787/admin/users/2

# Check member view (harusnya tampil draft)
curl http://localhost:8787/view/{TOKEN}
```

---

## ✅ Keuntungan Behavior Baru

### 1. **Transparansi untuk Member**
Member bisa lihat uang mereka sudah dialokasikan untuk apa, meskipun belum confirmed.

### 2. **Prevent Over-allocation**
Saldo yang sudah di-draft tidak bisa dipakai untuk draft lain (reserved).

### 3. **Clear Status**
Member tahu mana transaksi yang masih pending (draft) dan mana yang sudah selesai (confirmed).

### 4. **Refund Mechanism**
Jika draft dibatalkan, uang otomatis kembali.

---

## ⚠️ Catatan Penting

### 1. **Draft = Reserved Balance**
Saldo yang di-draft sudah "reserved" dan tidak bisa dipakai untuk transaksi lain.

### 2. **Delete Draft = Refund**
Harus refund saldo sebelum delete, jika tidak member akan kehilangan uang.

### 3. **Confirmed Cannot Be Deleted**
Expense yang sudah confirmed tidak bisa dihapus (immutable).

### 4. **Member View Shows All**
Member bisa lihat semua transaksi (draft + confirmed) dengan status yang jelas.

---

## 🔍 Validasi

### Test 1: Saldo Berkurang Saat Draft
```bash
# Saldo awal: 100k
POST /admin/expenses/draft (50k)
GET /admin/users/2
# Expected: balance = 50000 ✅
```

### Test 2: Draft Tampil di Member View
```bash
GET /view/{token}
# Expected: Ada transaksi dengan status "draft" ✅
```

### Test 3: Refund Saat Cancel
```bash
# Saldo: 50k
DELETE /admin/expenses/1
GET /admin/users/2
# Expected: balance = 100000 ✅
```

### Test 4: Confirm Tidak Ubah Saldo
```bash
# Saldo: 50k (sudah dipotong saat draft)
POST /admin/expenses/1/confirm
GET /admin/users/2
# Expected: balance = 50000 (tidak berubah) ✅
```

---

## 📝 Migration Checklist

- [x] Update `types.ts` - tambah status field
- [x] Update `schemas.ts` - tambah status validation
- [x] Update `schema.sql` - update view definition
- [x] Create `update_view.sql` - migration file
- [x] Update `expenseService.ts` - potong saldo saat draft
- [x] Update `expenseService.ts` - confirm hanya update status
- [x] Update `database.ts` - tambah refundUserBalance
- [x] Update `expenses.ts` route - refund saat delete
- [x] Test all scenarios

---

## 🎯 Summary

**Konsep baru ini MEMUNGKINKAN dan sudah diimplementasikan!**

**Perubahan utama:**
1. ✅ Draft langsung potong saldo
2. ✅ Member view tampil draft dengan status
3. ✅ Delete draft refund saldo
4. ✅ Confirm hanya update status

**File yang berubah:** 6 files  
**Migration required:** Yes (update view)  
**Breaking change:** Yes (behavior berubah total)

---

Selamat! Sistem sekarang menggunakan behavior baru. 🎉
