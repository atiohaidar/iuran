// Public routes for member view (via unique token)
import { OpenAPIHono, createRoute } from '@hono/zod-openapi';
import { z } from 'zod';
import type { Env } from '../../types';
import { UserViewResponseSchema, ErrorResponseSchema } from '../../schemas';
import { getUserByToken, getUserTransactions } from '../../utils/database';

const view = new OpenAPIHono<{ Bindings: Env }>();

// Get user view by token
const getUserViewRoute = createRoute({
  method: 'get',
  path: '/view/{token}',
  tags: ['Public - Member View'],
  summary: 'Get member financial report via unique link',
  description: 'Access member balance and transaction history using unique token (no login required)',
  request: {
    params: z.object({
      token: z.string().uuid(),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: UserViewResponseSchema,
        },
      },
      description: 'Member financial report',
    },
    404: {
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
      description: 'Invalid token',
    },
  },
});

view.openapi(getUserViewRoute, async (c) => {
  const token = c.req.param('token');
  const user = await getUserByToken(c.env.DB, token);
  
  if (!user) {
    return c.json({ error: 'Invalid token or user not found' }, 404);
  }
  
  const transactions = await getUserTransactions(c.env.DB, user.id);
  
  return c.json({
    user: {
      id: user.id,
      name: user.name,
      role: user.role,
      unique_token: user.unique_token,
      balance: user.balance,
      created_at: user.created_at,
    },
    balance: user.balance,
    transactions,
  });
});

// Export CSV
const exportCSVRoute = createRoute({
  method: 'get',
  path: '/view/{token}/export',
  tags: ['Public - Member View'],
  summary: 'Export member transactions to CSV',
  description: 'Download transaction history as CSV file',
  request: {
    params: z.object({
      token: z.string().uuid(),
    }),
  },
  responses: {
    200: {
      content: {
        'text/csv': {
          schema: z.string(),
        },
      },
      description: 'CSV file',
    },
    404: {
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
      description: 'Invalid token',
    },
  },
});

view.openapi(exportCSVRoute, async (c) => {
  const token = c.req.param('token');
  const user = await getUserByToken(c.env.DB, token);
  
  if (!user) {
    return c.json({ error: 'Invalid token or user not found' }, 404);
  }
  
  const transactions = await getUserTransactions(c.env.DB, user.id);
  
  // Generate CSV
  let csv = 'Tanggal,Tipe,Jumlah,Deskripsi\n';
  
  for (const tx of transactions) {
    const date = new Date(tx.created_at).toLocaleDateString('id-ID');
    const type = tx.type === 'income' ? 'Pemasukan' : 'Pengeluaran';
    const amount = tx.amount;
    const desc = tx.description.replace(/,/g, ';'); // Escape commas
    
    csv += `${date},${type},${amount},"${desc}"\n`;
  }
  
  // Add summary
  csv += `\nSaldo Akhir:,${user.balance}\n`;
  
  return c.text(csv, 200, {
    'Content-Type': 'text/csv',
    'Content-Disposition': `attachment; filename="transaksi_${user.name}_${Date.now()}.csv"`,
  });
});

export default view;
