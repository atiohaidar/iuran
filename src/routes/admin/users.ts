// Admin routes for user management
import { OpenAPIHono, createRoute } from '@hono/zod-openapi';
import { z } from 'zod';
import type { Env } from '../../types';
import { CreateUserSchema, UserResponseSchema, ErrorResponseSchema } from '../../schemas';
import { createUser, getAllUsers, getUserById } from '../../utils/database';

const users = new OpenAPIHono<{ Bindings: Env }>();

// Create user
const createUserRoute = createRoute({
  method: 'post',
  path: '/users',
  tags: ['Admin - Users'],
  summary: 'Create new user (admin or member)',
  request: {
    body: {
      content: {
        'application/json': {
          schema: CreateUserSchema,
        },
      },
    },
  },
  responses: {
    201: {
      content: {
        'application/json': {
          schema: UserResponseSchema,
        },
      },
      description: 'User created successfully',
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

users.openapi(createUserRoute, async (c) => {
  try {
    const { name, role } = c.req.valid('json');
    const user = await createUser(c.env.DB, name, role);
    return c.json(user, 201);
  } catch (error: any) {
    return c.json({ error: error.message }, 400);
  }
});

// Get all users
const getAllUsersRoute = createRoute({
  method: 'get',
  path: '/users',
  tags: ['Admin - Users'],
  summary: 'Get all users with their balances',
  responses: {
    200: {
      content: {
        'application/json': {
          schema: UserResponseSchema.array(),
        },
      },
      description: 'List of all users',
    },
  },
});

users.openapi(getAllUsersRoute, async (c) => {
  const allUsers = await getAllUsers(c.env.DB);
  return c.json(allUsers);
});

// Get user by ID
const getUserRoute = createRoute({
  method: 'get',
  path: '/users/{id}',
  tags: ['Admin - Users'],
  summary: 'Get user details by ID',
  request: {
    params: z.object({
      id: z.string().transform(Number),
    }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: UserResponseSchema,
        },
      },
      description: 'User details',
    },
    404: {
      content: {
        'application/json': {
          schema: ErrorResponseSchema,
        },
      },
      description: 'User not found',
    },
  },
});

users.openapi(getUserRoute, async (c) => {
  const id = Number(c.req.param('id'));
  const user = await getUserById(c.env.DB, id);
  
  if (!user) {
    return c.json({ error: 'User not found' }, 404);
  }
  
  return c.json(user);
});

export default users;
