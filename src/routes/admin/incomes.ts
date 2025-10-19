// Admin routes for income management
import { OpenAPIHono, createRoute } from '@hono/zod-openapi';
import { z } from 'zod';
import type { Env } from '../../types';
import { CreateIncomeSchema, IncomeResponseSchema, ErrorResponseSchema } from '../../schemas';
import { createIncome, getIncomes } from '../../utils/database';

const incomes = new OpenAPIHono<{ Bindings: Env }>();

// Create income
const createIncomeRoute = createRoute({
  method: 'post',
  path: '/incomes',
  tags: ['Admin - Incomes'],
  summary: 'Record income/iuran for a member',
  description: 'Add income to a member account and update their balance',
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateIncomeSchema,
        },
      },
    },
  },
  responses: {
    201: {
      content: {
        'application/json': {
          schema: IncomeResponseSchema,
        },
      },
      description: 'Income recorded successfully',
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

incomes.openapi(createIncomeRoute, async (c) => {
  try {
    const { user_id, amount, description } = c.req.valid('json');
    const income = await createIncome(c.env.DB, user_id, amount, description);
    return c.json(income, 201);
  } catch (error: any) {
    return c.json({ error: error.message, details: error.details }, 400);
  }
});

// Get all incomes
const getIncomesRoute = createRoute({
  method: 'get',
  path: '/incomes',
  tags: ['Admin - Incomes'],
  summary: 'Get all incomes',
  description: 'Retrieve all income records, optionally filtered by user',
  request: {
    query: z.object({
      user_id: z.string().optional().transform((val) => val ? Number(val) : undefined),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: IncomeResponseSchema.array(),
        },
      },
      description: 'List of incomes',
    },
  },
});

incomes.openapi(getIncomesRoute, async (c) => {
  const { user_id } = c.req.valid('query');
  const allIncomes = await getIncomes(c.env.DB, user_id);
  return c.json(allIncomes);
});

export default incomes;
