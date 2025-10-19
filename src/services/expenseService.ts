// Business logic for expense operations
import type { Env, User, Expense, ExpenseAllocation } from '../types';
import {
  ValidationError,
  InsufficientBalanceError,
  getMemberUsers,
  getUserById,
  createExpenseDraft,
  createAllocation,
  getExpenseById,
  getAllocationsByExpense,
  deleteAllocationsByExpense,
  updateExpenseStatus,
  deductUserBalance,
} from '../utils/database';

interface AllocationPreview {
  user_id: number;
  user_name: string;
  allocated: number;
  balance_after: number;
}

interface DraftExpenseResult {
  expense_id: number;
  status: string;
  allocations: AllocationPreview[];
  warnings: string[];
}

// Auto-allocate funds from members with available balance
export async function autoAllocate(db: D1Database, amount: number): Promise<AllocationPreview[]> {
  const members = await getMemberUsers(db);
  
  const totalBalance = members.reduce((sum, m) => sum + m.balance, 0);
  
  if (totalBalance < amount) {
    throw new InsufficientBalanceError(
      `Total saldo member: ${totalBalance}, dibutuhkan: ${amount}, kurang: ${amount - totalBalance}`
    );
  }
  
  const allocations: AllocationPreview[] = [];
  let remaining = amount;
  
  // Strategy: take from users with highest balance first
  for (const member of members) {
    if (remaining <= 0) break;
    
    const canAllocate = Math.min(member.balance, remaining);
    if (canAllocate > 0) {
      allocations.push({
        user_id: member.id,
        user_name: member.name,
        allocated: canAllocate,
        balance_after: member.balance - canAllocate,
      });
      remaining -= canAllocate;
    }
  }
  
  return allocations;
}

// Validate manual allocations
export async function validateManualAllocations(
  db: D1Database,
  allocations: Array<{ user_id: number; amount: number }>,
  totalAmount: number
): Promise<AllocationPreview[]> {
  const errors: any[] = [];
  const previews: AllocationPreview[] = [];
  
  // Check if total matches
  const allocatedTotal = allocations.reduce((sum, a) => sum + a.amount, 0);
  if (Math.abs(allocatedTotal - totalAmount) > 0.01) {
    throw new ValidationError(
      `Total alokasi (${allocatedTotal}) tidak sama dengan total pengeluaran (${totalAmount})`
    );
  }
  
  // Validate each user's balance
  for (const alloc of allocations) {
    const user = await getUserById(db, alloc.user_id);
    
    if (!user) {
      errors.push({
        user_id: alloc.user_id,
        error: 'User tidak ditemukan',
      });
      continue;
    }
    
    if (user.role !== 'member') {
      errors.push({
        user_id: alloc.user_id,
        name: user.name,
        error: 'Hanya member yang bisa dialokasikan',
      });
      continue;
    }
    
    if (user.balance < alloc.amount) {
      errors.push({
        user_id: user.id,
        name: user.name,
        requested: alloc.amount,
        available: user.balance,
        shortfall: alloc.amount - user.balance,
      });
      continue;
    }
    
    previews.push({
      user_id: user.id,
      user_name: user.name,
      allocated: alloc.amount,
      balance_after: user.balance - alloc.amount,
    });
  }
  
  if (errors.length > 0) {
    throw new ValidationError('Saldo tidak cukup', errors);
  }
  
  return previews;
}

// Create expense draft with allocations
export async function createExpenseWithAllocations(
  db: D1Database,
  amount: number,
  description: string,
  createdByUserId: number,
  allocationMode: 'auto' | 'manual',
  manualAllocations?: Array<{ user_id: number; amount: number }>
): Promise<DraftExpenseResult> {
  // Create expense draft
  const expense = await createExpenseDraft(db, amount, description, createdByUserId);
  
  // Generate allocations
  let allocations: AllocationPreview[];
  
  if (allocationMode === 'auto') {
    allocations = await autoAllocate(db, amount);
  } else {
    if (!manualAllocations || manualAllocations.length === 0) {
      throw new ValidationError('Manual allocations required for manual mode');
    }
    allocations = await validateManualAllocations(db, manualAllocations, amount);
  }
  
  // Save allocations to database
  for (const alloc of allocations) {
    await createAllocation(db, expense.id, alloc.user_id, alloc.allocated, allocationMode);
  }
  
  // PERUBAHAN BARU: Potong saldo saat draft (bukan saat confirm)
  for (const alloc of allocations) {
    await deductUserBalance(db, alloc.user_id, alloc.allocated);
  }
  
  // Generate warnings for users with low balance after allocation
  const warnings: string[] = [];
  for (const alloc of allocations) {
    if (alloc.balance_after < 10000) {
      warnings.push(`Saldo ${alloc.user_name} akan menjadi ${alloc.balance_after} (rendah)`);
    }
  }
  
  return {
    expense_id: expense.id,
    status: 'draft',
    allocations,
    warnings,
  };
}

// Update allocations for a draft expense
export async function updateExpenseAllocations(
  db: D1Database,
  expenseId: number,
  newAllocations: Array<{ user_id: number; amount: number }>
): Promise<AllocationPreview[]> {
  const expense = await getExpenseById(db, expenseId);
  
  if (!expense) {
    throw new ValidationError('Expense not found');
  }
  
  if (expense.status !== 'draft') {
    throw new ValidationError('Can only edit draft expenses');
  }
  
  // Validate new allocations
  const previews = await validateManualAllocations(db, newAllocations, expense.amount);
  
  // Delete old allocations
  await deleteAllocationsByExpense(db, expenseId);
  
  // Create new allocations
  for (const alloc of newAllocations) {
    await createAllocation(db, expenseId, alloc.user_id, alloc.amount, 'manual');
  }
  
  return previews;
}

    // Confirm expense (saldo sudah dipotong saat draft, jadi hanya update status)
export async function confirmExpense(db: D1Database, expenseId: number): Promise<void> {
  const expense = await getExpenseById(db, expenseId);
  
  if (!expense) {
    throw new ValidationError('Expense not found');
  }
  
  if (expense.status !== 'draft') {
    throw new ValidationError('Expense already confirmed');
  }
  
  const allocations = await getAllocationsByExpense(db, expenseId);
  
  if (allocations.length === 0) {
    throw new ValidationError('No allocations found for this expense');
  }
  
  // PERUBAHAN BARU: Tidak perlu potong saldo lagi (sudah dipotong saat draft)
  // Hanya update status saja
  await updateExpenseStatus(db, expenseId, 'confirmed');
}

// Get expense with allocations details
export async function getExpenseWithAllocations(db: D1Database, expenseId: number): Promise<any> {
  const expense = await getExpenseById(db, expenseId);
  
  if (!expense) {
    return null;
  }
  
  const allocations = await getAllocationsByExpense(db, expenseId);
  
  // Enrich allocations with user names
  const enrichedAllocations = await Promise.all(
    allocations.map(async (alloc) => {
      const user = await getUserById(db, alloc.user_id);
      return {
        user_id: alloc.user_id,
        user_name: user?.name || 'Unknown',
        allocated: alloc.allocated_amount,
        allocation_type: alloc.allocation_type,
      };
    })
  );
  
  return {
    ...expense,
    allocations: enrichedAllocations,
  };
}
