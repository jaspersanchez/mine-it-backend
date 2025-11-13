import { Router } from 'express';
import usersRouter from './users.js';

const router = Router();

router.use('/users', usersRouter);

// Add more routes here
// router.use('/posts', postsRouter);
// router.use('/comments', commentsRouter);

export default router;
