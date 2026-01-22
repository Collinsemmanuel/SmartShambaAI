import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { UserController } from '../controllers/user.controller';

const router = Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Routes
router.get('/me', UserController.getProfile);
router.patch('/me', UserController.updateProfile);
router.get('/me/conversations', UserController.getConversations);
router.get('/me/progress', UserController.getProgress);

export default router;
