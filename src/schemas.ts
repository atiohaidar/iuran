// Zod schemas for validation and OpenAPI generation
import { z } from 'zod';

// User schemas
export const UserRoleSchema = z.enum(['admin', 'member']);

export const CreateUserSchema = z.object({
  name: z.string().min(1).max(100),
  role: UserRoleSchema,
});

export const UserResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  role: UserRoleSchema,
  unique_token: z.string().nullable(),
  balance: z.number(),
  created_at: z.string(),
});

// Income schemas
export const CreateIncomeSchema = z.object({
  user_id: z.number().int().positive(),
  amount: z.number().positive(),
  description: z.string().min(1).max(500),
});

export const IncomeResponseSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  amount: z.number(),
  description: z.string(),
  created_at: z.string(),
});

// Expense schemas
export const AllocationModeSchema = z.enum(['auto', 'manual']);

export const ManualAllocationSchema = z.object({
  user_id: z.number().int().positive(),
  amount: z.number().positive(),
});

export const CreateExpenseDraftSchema = z.object({
  amount: z.number().positive(),
  description: z.string().min(1).max(1000),
  allocation_mode: AllocationModeSchema,
  manual_allocations: z.array(ManualAllocationSchema).optional(),
});

export const UpdateAllocationsSchema = z.object({
  allocations: z.array(ManualAllocationSchema),
});

export const ExpenseAllocationResponseSchema = z.object({
  user_id: z.number(),
  user_name: z.string(),
  allocated: z.number(),
  balance_after: z.number(),
});

export const ExpenseResponseSchema = z.object({
  id: z.number(),
  amount: z.number(),
  description: z.string(),
  proof_file_path: z.string().nullable(),
  status: z.enum(['draft', 'confirmed']),
  created_by_user_id: z.number(),
  created_at: z.string(),
  confirmed_at: z.string().nullable(),
  allocations: z.array(ExpenseAllocationResponseSchema).optional(),
});

export const ExpenseDraftResponseSchema = z.object({
  expense_id: z.number(),
  status: z.string(),
  allocations: z.array(ExpenseAllocationResponseSchema),
  warnings: z.array(z.string()),
});

// Transaction schemas
export const UserTransactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  transaction_id: z.number(),
  amount: z.number(),
  description: z.string(),
  created_at: z.string(),
  expense_id: z.number().nullable(),
  status: z.enum(['draft', 'confirmed']).nullable(), // null for income, draft/confirmed for expense
});

export const UserViewResponseSchema = z.object({
  user: UserResponseSchema,
  balance: z.number(),
  transactions: z.array(UserTransactionSchema),
});

// Generic response schemas
export const ErrorResponseSchema = z.object({
  error: z.string(),
  details: z.any().optional(),
});

export const SuccessResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
});
