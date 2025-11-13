import { Router, Request, Response, NextFunction } from 'express';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { idParamSchema } from '../schemas/common.schema.js';
import { createUserSchema, updateUserSchema } from '../schemas/user.schema.js';
import z from 'zod';

const router = Router();

// GET /api/users - Get all users
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const allUsers = await db.select().from(users);
    res.json({ data: allUsers });
  } catch (error) {
    return next(error);
  }
});

// GET /api/users/:id - Get user by ID
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = idParamSchema.parse(req.params);

    const user = await db.select().from(users).where(eq(users.id, id));

    if (user.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ data: user[0] });
  } catch (error) {
    return next(error);
  }
});

// POST /api/users - Create user
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validated = createUserSchema.parse(req.body);

    const newUser = await db
      .insert(users)
      .values(validated)
      .returning();

    res.status(201).json({ data: newUser[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.issues })
    }
    return next(error);
  }
});

// PUT /api/users/:id - Update user
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const validated = updateUserSchema.parse(req.body);

    if (Object.keys(validated).length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const updated = await db
      .update(users)
      .set(validated)
      .where(eq(users.id, id))
      .returning();

    if (updated.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ data: updated[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.issues })
    }
    return next(error);
  }
});

// DELETE /api/users/:id - Delete user
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = idParamSchema.parse(req.params);

    const deleted = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning();

    if (deleted.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    return next(error);
  }
});

export default router;
