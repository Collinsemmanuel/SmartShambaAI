import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { CourseController } from '../controllers/course.controller';

const router = Router();

// Public routes
router.get('/', CourseController.getAllCourses);
router.get('/:slug', CourseController.getCourseBySlug);

// Protected routes
router.get('/:slug/content', authMiddleware, CourseController.getCourseContent);
router.post('/:slug/enroll', authMiddleware, CourseController.enrollInCourse);

export default router;
