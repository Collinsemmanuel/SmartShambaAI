import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { LessonController } from '../controllers/lesson.controller';

const router = Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Routes
router.get('/:id', LessonController.getLessonById);
router.post('/:id/complete', LessonController.completeLesson);
router.get('/:id/quiz', LessonController.getQuiz);
router.post('/:id/quiz/submit', LessonController.submitQuiz);

export default router;
