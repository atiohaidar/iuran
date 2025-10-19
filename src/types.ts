// Type definitions for the application

export interface Env {
  DB: D1Database;
  BUCKET: R2Bucket;
  ENVIRONMENT: string;
}

export interface User {
  id: number;
  name: string;
  role: 'admin' | 'member';
  unique_token: string | null;
  balance: number;
  created_at: string;
}

export interface Income {
  id: number;
  user_id: number;
  amount: number;
  description: string;
  created_at: string;
}

export interface Expense {
  id: number;
  amount: number;
  description: string;
  proof_file_path: string | null;
  status: 'draft' | 'confirmed';
  created_by_user_id: number;
  created_at: string;
  confirmed_at: string | null;
}

export interface ExpenseAllocation {
  id: number;
  expense_id: number;
  user_id: number;
  allocated_amount: number;
  allocation_type: 'manual' | 'auto';
}

export interface ExpenseWithAllocations extends Expense {
  allocations: Array<ExpenseAllocation & { user_name: string; balance_after: number }>;
}

export interface UserTransaction {
  user_id: number;
  type: 'income' | 'expense';
  transaction_id: number;
  amount: number;
  description: string;
  created_at: string;
  expense_id: number | null;
  status: 'draft' | 'confirmed' | null; // null for income, draft/confirmed for expense
}

export interface ApiError {
  error: string;
  details?: any;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  details?: any;
}
