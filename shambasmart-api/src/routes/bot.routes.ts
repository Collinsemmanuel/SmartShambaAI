import { Router } from 'express';
import { BotController } from '../controllers/bot.controller';

const router = Router();

// Bot integration endpoints
router.post('/user-context', BotController.getUserContext);
router.post('/enroll', BotController.enrollUser);
router.post('/progress', BotController.getUserProgress);
router.post('/lesson-complete', BotController.completeLesson);

export default router;
