import { Router } from 'express';
import { authLimiter } from '../middleware/rate-limit.middleware';
import { AuthController } from '../controllers/auth.controller';

const router = Router();

// Apply strict rate limiting to auth routes
router.use(authLimiter);

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - name
 *               - phone
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       200:
 *         description: Registration successful
 *       400:
 *         description: Validation error
 */
router.post('/register', AuthController.register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Invalid credentials
 */
router.post('/login', AuthController.login);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Logout user
 *     tags: [Authentication]
 *     responses:
 *       200:
 *         description: Logout successful
 */
router.post('/logout', AuthController.logout);

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     summary: Send password reset email
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Reset email sent
 */
router.post('/forgot-password', AuthController.forgotPassword);

/**
 * @swagger
 * /api/auth/link-telegram:
 *   post:
 *     summary: Link Telegram account
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - telegram_id
 *             properties:
 *               email:
 *                 type: string
 *               telegram_id:
 *                 type: string
 *     responses:
 *       200:
 *         description: Account linked successfully
 */
router.post('/link-telegram', AuthController.linkTelegram);

/**
 * @swagger
 * /api/auth/confirm:
 *   get:
 *     summary: Email confirmation handler
 *     tags: [Authentication]
 *     parameters:
 *       - in: query
 *         name: access_token
 *         schema:
 *           type: string
 *       - in: query
 *         name: refresh_token
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Email confirmed
 */
router.get('/confirm', AuthController.confirm);

/**
 * @swagger
 * /api/auth/reset:
 *   get:
 *     summary: Password reset handler
 *     tags: [Authentication]
 *     parameters:
 *       - in: query
 *         name: access_token
 *         schema:
 *           type: string
 *       - in: query
 *         name: refresh_token
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Reset tokens provided
 */
router.get('/reset', AuthController.reset);

export default router;
