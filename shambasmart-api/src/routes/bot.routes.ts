import { Router } from 'express';
import { BotController } from '../controllers/bot.controller';

const router = Router();

/**
 * @swagger
 * /api/bot/user-context:
 *   post:
 *     summary: Get user context for bot
 *     tags: [Bot Integration]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - telegram_id
 *             properties:
 *               telegram_id:
 *                 type: string
 *     responses:
 *       200:
 *         description: User context
 *       404:
 *         description: User not found
 */
router.post('/user-context', BotController.getUserContext);

/**
 * @swagger
 * /api/bot/enroll:
 *   post:
 *     summary: Enroll user from bot
 *     tags: [Bot Integration]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - telegram_id
 *               - course_slug
 *             properties:
 *               telegram_id:
 *                 type: string
 *               course_slug:
 *                 type: string
 *     responses:
 *       200:
 *         description: Enrollment successful
 */
router.post('/enroll', BotController.enrollUser);

/**
 * @swagger
 * /api/bot/progress:
 *   post:
 *     summary: Get user progress for bot
 *     tags: [Bot Integration]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - telegram_id
 *             properties:
 *               telegram_id:
 *                 type: string
 *     responses:
 *       200:
 *         description: User progress
 */
router.post('/progress', BotController.getUserProgress);

/**
 * @swagger
 * /api/bot/lesson-complete:
 *   post:
 *     summary: Mark lesson complete from bot
 *     tags: [Bot Integration]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - telegram_id
 *               - lesson_id
 *             properties:
 *               telegram_id:
 *                 type: string
 *               lesson_id:
 *                 type: string
 *     responses:
 *       200:
 *         description: Lesson completed
 */
router.post('/lesson-complete', BotController.completeLesson);

export default router;
