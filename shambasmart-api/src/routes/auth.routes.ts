import { Router } from 'express';
import { authLimiter } from '../middleware/rate-limit.middleware';
import { AuthController } from '../controllers/auth.controller';

const router = Router();

// Apply strict rate limiting to auth routes
router.use(authLimiter);

// Routes
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.post('/logout', AuthController.logout);
router.post('/forgot-password', AuthController.forgotPassword);
router.post('/link-telegram', AuthController.linkTelegram);

export default router;
