// Admin routes for expense management
import { OpenAPIHono, createRoute } from '@hono/zod-openapi';
import { z } from 'zod';
import type { Env } from '../../types';
import {
  CreateExpenseDraftSchema,
  UpdateAllocationsSchema,
  ExpenseDraftResponseSchema,
  ExpenseResponseSchema,
  ErrorResponseSchema,
  SuccessResponseSchema,
} from '../../schemas';
import {
  createExpenseWithAllocations,
  updateExpenseAllocations,
  confirmExpense,
  getExpenseWithAllocations,
} from '../../services/expenseService';
import { getAllExpenses, deleteExpense, updateExpenseProof, getExpenseById, getAllocationsByExpense, refundUserBalance } from '../../utils/database';

const expenses = new OpenAPIHono<{ Bindings: Env }>();

// Create expense draft
const createDraftRoute = createRoute({
  method: 'post',
  path: '/expenses/draft',
  tags: ['Admin - Expenses'],
  summary: 'Create expense draft with allocation preview',
  description: 'Create a draft expense and preview fund allocation (auto or manual mode)',
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateExpenseDraftSchema,
        },
      },
    },
  },
  responses: {
    201: {
      content: {
        'application/json': {
          schema: ExpenseDraftResponseSchema,
        },
      },
      description: 'Draft created with allocation preview',
    },
    400: {
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
      description: 'Validation or insufficient balance error',
    },
  },
});

expenses.openapi(createDraftRoute, async (c) => {
  try {
    const { amount, description, allocation_mode, manual_allocations } = c.req.valid('json');
    
    // For demo, assume admin user_id = 1
    const createdByUserId = 1;
    
    const result = await createExpenseWithAllocations(
      c.env.DB,
      amount,
      description,
      createdByUserId,
      allocation_mode,
      manual_allocations
    );
    
    return c.json(result, 201);
  } catch (error: any) {
    return c.json({ error: error.message, details: error.details }, 400);
  }
});

// Get expense by ID
const getExpenseRoute = createRoute({
  method: 'get',
  path: '/expenses/{id}',
  tags: ['Admin - Expenses'],
  summary: 'Get expense details with allocations',
  request: {
    params: z.object({
      id: z.string().transform(Number),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: ExpenseResponseSchema,
        },
      },
      description: 'Expense details',
    },
    404: {
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
      description: 'Expense not found',
    },
  },
});

expenses.openapi(getExpenseRoute, async (c) => {
  const id = Number(c.req.param('id'));
  const expense = await getExpenseWithAllocations(c.env.DB, id);
  
  if (!expense) {
    return c.json({ error: 'Expense not found' }, 404);
  }
  
  return c.json(expense);
});

// Get all expenses
const getAllExpensesRoute = createRoute({
  method: 'get',
  path: '/expenses',
  tags: ['Admin - Expenses'],
  summary: 'Get all expenses',
  description: 'Retrieve all expenses, optionally filtered by status',
  request: {
    query: z.object({
      status: z.enum(['draft', 'confirmed']).optional(),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: ExpenseResponseSchema.array(),
        },
      },
      description: 'List of expenses',
    },
  },
});

expenses.openapi(getAllExpensesRoute, async (c) => {
  const { status } = c.req.valid('query');
  const allExpenses = await getAllExpenses(c.env.DB, status);
  return c.json(allExpenses);
});

// Update allocations
const updateAllocationsRoute = createRoute({
  method: 'patch',
  path: '/expenses/{id}/allocations',
  tags: ['Admin - Expenses'],
  summary: 'Update allocations for draft expense',
  description: 'Modify fund allocations for a draft expense (only works for draft status)',
  request: {
    params: z.object({
      id: z.string().transform(Number),
    }),
    body: {
      content: {
        'application/json': {
          schema: UpdateAllocationsSchema,
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            allocations: z.array(z.any()),
          }),
        },
      },
      description: 'Allocations updated',
    },
    400: {
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
      description: 'Validation error',
    },
  },
});

expenses.openapi(updateAllocationsRoute, async (c) => {
  try {
    const id = Number(c.req.param('id'));
    const { allocations } = c.req.valid('json');
    
    const previews = await updateExpenseAllocations(c.env.DB, id, allocations);
    
    return c.json({ success: true, allocations: previews });
  } catch (error: any) {
    return c.json({ error: error.message, details: error.details }, 400);
  }
});

// Confirm expense
const confirmExpenseRoute = createRoute({
  method: 'post',
  path: '/expenses/{id}/confirm',
  tags: ['Admin - Expenses'],
  summary: 'Confirm expense and deduct balances',
  description: 'Confirm a draft expense, deduct member balances, and change status to confirmed',
  request: {
    params: z.object({
      id: z.string().transform(Number),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: SuccessResponseSchema,
        },
      },
      description: 'Expense confirmed',
    },
    400: {
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
      description: 'Validation or insufficient balance error',
    },
  },
});

expenses.openapi(confirmExpenseRoute, async (c) => {
  try {
    const id = Number(c.req.param('id'));
    await confirmExpense(c.env.DB, id);
    return c.json({ success: true, message: 'Expense confirmed successfully' });
  } catch (error: any) {
    return c.json({ error: error.message, details: error.details }, 400);
  }
});

// Delete draft expense
const deleteExpenseRoute = createRoute({
  method: 'delete',
  path: '/expenses/{id}',
  tags: ['Admin - Expenses'],
  summary: 'Delete draft expense',
  description: 'Delete a draft expense (only works for draft status)',
  request: {
    params: z.object({
      id: z.string().transform(Number),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: SuccessResponseSchema,
        },
      },
      description: 'Expense deleted',
    },
    400: {
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
      description: 'Error deleting expense',
    },
  },
});

expenses.openapi(deleteExpenseRoute, async (c) => {
  try {
    const id = Number(c.req.param('id'));
    
    // PERUBAHAN BARU: Refund saldo sebelum delete
    const expense = await getExpenseById(c.env.DB, id);
    
    if (!expense) {
      return c.json({ error: 'Expense not found' }, 404);
    }
    
    // Hanya bisa delete draft
    if (expense.status !== 'draft') {
      return c.json({ error: 'Can only delete draft expenses' }, 400);
    }
    
    // Get allocations dan refund saldo
    const allocations = await getAllocationsByExpense(c.env.DB, id);
    for (const alloc of allocations) {
      await refundUserBalance(c.env.DB, alloc.user_id, alloc.allocated_amount);
    }
    
    // Baru delete expense (allocations akan auto-delete karena CASCADE)
    await deleteExpense(c.env.DB, id);
    
    return c.json({ success: true, message: 'Expense cancelled and balance refunded' });
  } catch (error: any) {
    return c.json({ error: error.message }, 400);
  }
});

// Upload proof file
const uploadProofRoute = createRoute({
  method: 'post',
  path: '/expenses/{id}/proof',
  tags: ['Admin - Expenses'],
  summary: 'Upload proof file for expense',
  description: 'Upload a proof/receipt file (image/PDF) for an expense',
  request: {
    params: z.object({
      id: z.string().transform(Number),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            file_path: z.string(),
          }),
        },
      },
      description: 'File uploaded',
    },
    400: {
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
      description: 'Upload error',
    },
  },
});

expenses.openapi(uploadProofRoute, async (c) => {
  try {
    const id = Number(c.req.param('id'));
    const formData = await c.req.formData();
    const file = formData.get('proof_file') as File;
    
    if (!file) {
      return c.json({ error: 'No file provided' }, 400);
    }
    
    // Upload to R2
    const fileName = `${id}_${Date.now()}_${file.name}`;
    await c.env.BUCKET.put(fileName, file.stream());
    
    // Update database
    const filePath = `/proofs/${fileName}`;
    await updateExpenseProof(c.env.DB, id, filePath);
    
    return c.json({ success: true, file_path: filePath });
  } catch (error: any) {
    return c.json({ error: error.message }, 400);
  }
});

export default expenses;
