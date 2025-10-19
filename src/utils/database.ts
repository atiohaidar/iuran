// Database utility functions
import type { Env, User, Income, Expense, ExpenseAllocation } from '../types';

export class DatabaseError extends Error {
  constructor(message: string, public details?: any) {
    super(message);
    this.name = 'DatabaseError';
  }
}

export class ValidationError extends Error {
  constructor(message: string, public details?: any) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class InsufficientBalanceError extends Error {
  constructor(message: string, public details?: any) {
    super(message);
    this.name = 'InsufficientBalanceError';
  }
}

// Generate UUID v4
export function generateUUID(): string {
  return crypto.randomUUID();
}

// User operations
export async function createUser(db: D1Database, name: string, role: 'admin' | 'member'): Promise<User> {
  const uniqueToken = role === 'member' ? generateUUID() : null;
  
  const result = await db.prepare(
    'INSERT INTO users (name, role, unique_token, balance) VALUES (?, ?, ?, 0) RETURNING *'
  ).bind(name, role, uniqueToken).first<User>();
  
  if (!result) {
    throw new DatabaseError('Failed to create user');
  }
  
  return result;
}

export async function getUserById(db: D1Database, id: number): Promise<User | null> {
  return await db.prepare('SELECT * FROM users WHERE id = ?').bind(id).first<User>();
}

export async function getUserByToken(db: D1Database, token: string): Promise<User | null> {
  return await db.prepare('SELECT * FROM users WHERE unique_token = ?').bind(token).first<User>();
}

export async function getAllUsers(db: D1Database): Promise<User[]> {
  const result = await db.prepare('SELECT * FROM users ORDER BY created_at DESC').all<User>();
  return result.results || [];
}

export async function getMemberUsers(db: D1Database): Promise<User[]> {
  const result = await db.prepare(
    'SELECT * FROM users WHERE role = ? AND balance > 0 ORDER BY balance DESC'
  ).bind('member').all<User>();
  return result.results || [];
}

// Income operations
export async function createIncome(
  db: D1Database,
  userId: number,
  amount: number,
  description: string
): Promise<Income> {
  // Start transaction-like operations
  const user = await getUserById(db, userId);
  if (!user) {
    throw new ValidationError('User not found');
  }
  
  // Insert income
  const income = await db.prepare(
    'INSERT INTO incomes (user_id, amount, description) VALUES (?, ?, ?) RETURNING *'
  ).bind(userId, amount, description).first<Income>();
  
  if (!income) {
    throw new DatabaseError('Failed to create income');
  }
  
  // Update user balance
  await db.prepare(
    'UPDATE users SET balance = balance + ? WHERE id = ?'
  ).bind(amount, userId).run();
  
  return income;
}

export async function getIncomes(db: D1Database, userId?: number): Promise<Income[]> {
  let query = 'SELECT * FROM incomes';
  const params: any[] = [];
  
  if (userId) {
    query += ' WHERE user_id = ?';
    params.push(userId);
  }
  
  query += ' ORDER BY created_at DESC';
  
  const stmt = db.prepare(query);
  const result = params.length > 0 ? await stmt.bind(...params).all<Income>() : await stmt.all<Income>();
  return result.results || [];
}

// Expense operations
export async function createExpenseDraft(
  db: D1Database,
  amount: number,
  description: string,
  createdByUserId: number
): Promise<Expense> {
  const result = await db.prepare(
    'INSERT INTO expenses (amount, description, status, created_by_user_id) VALUES (?, ?, ?, ?) RETURNING *'
  ).bind(amount, description, 'draft', createdByUserId).first<Expense>();
  
  if (!result) {
    throw new DatabaseError('Failed to create expense draft');
  }
  
  return result;
}

export async function getExpenseById(db: D1Database, id: number): Promise<Expense | null> {
  return await db.prepare('SELECT * FROM expenses WHERE id = ?').bind(id).first<Expense>();
}

export async function getAllExpenses(db: D1Database, status?: 'draft' | 'confirmed'): Promise<Expense[]> {
  let query = 'SELECT * FROM expenses';
  const params: any[] = [];
  
  if (status) {
    query += ' WHERE status = ?';
    params.push(status);
  }
  
  query += ' ORDER BY created_at DESC';
  
  const stmt = db.prepare(query);
  const result = params.length > 0 ? await stmt.bind(...params).all<Expense>() : await stmt.all<Expense>();
  return result.results || [];
}

export async function updateExpenseStatus(
  db: D1Database,
  id: number,
  status: 'draft' | 'confirmed'
): Promise<void> {
  const confirmedAt = status === 'confirmed' ? new Date().toISOString() : null;
  await db.prepare(
    'UPDATE expenses SET status = ?, confirmed_at = ? WHERE id = ?'
  ).bind(status, confirmedAt, id).run();
}

export async function deleteExpense(db: D1Database, id: number): Promise<void> {
  await db.prepare('DELETE FROM expenses WHERE id = ?').bind(id).run();
}

export async function updateExpenseProof(db: D1Database, id: number, filePath: string): Promise<void> {
  await db.prepare(
    'UPDATE expenses SET proof_file_path = ? WHERE id = ?'
  ).bind(filePath, id).run();
}

// Expense allocation operations
export async function createAllocation(
  db: D1Database,
  expenseId: number,
  userId: number,
  amount: number,
  allocationType: 'manual' | 'auto'
): Promise<ExpenseAllocation> {
  const result = await db.prepare(
    'INSERT INTO expense_allocations (expense_id, user_id, allocated_amount, allocation_type) VALUES (?, ?, ?, ?) RETURNING *'
  ).bind(expenseId, userId, amount, allocationType).first<ExpenseAllocation>();
  
  if (!result) {
    throw new DatabaseError('Failed to create allocation');
  }
  
  return result;
}

export async function getAllocationsByExpense(db: D1Database, expenseId: number): Promise<ExpenseAllocation[]> {
  const result = await db.prepare(
    'SELECT * FROM expense_allocations WHERE expense_id = ?'
  ).bind(expenseId).all<ExpenseAllocation>();
  return result.results || [];
}

export async function deleteAllocationsByExpense(db: D1Database, expenseId: number): Promise<void> {
  await db.prepare('DELETE FROM expense_allocations WHERE expense_id = ?').bind(expenseId).run();
}

export async function deductUserBalance(db: D1Database, userId: number, amount: number): Promise<void> {
  await db.prepare(
    'UPDATE users SET balance = balance - ? WHERE id = ?'
  ).bind(amount, userId).run();
}

export async function refundUserBalance(db: D1Database, userId: number, amount: number): Promise<void> {
  await db.prepare(
    'UPDATE users SET balance = balance + ? WHERE id = ?'
  ).bind(amount, userId).run();
}

// Transaction history
export async function getUserTransactions(db: D1Database, userId: number): Promise<any[]> {
  const result = await db.prepare(
    'SELECT * FROM user_transactions WHERE user_id = ? ORDER BY created_at DESC'
  ).bind(userId).all();
  return result.results || [];
}
