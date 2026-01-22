import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { CourseController } from '../controllers/course.controller';

const router = Router();

/**
 * @swagger
 * /api/courses:
 *   get:
 *     summary: Get all published courses
 *     tags: [Courses]
 *     responses:
 *       200:
 *         description: List of courses
 */
router.get('/', CourseController.getAllCourses);

/**
 * @swagger
 * /api/courses/{slug}:
 *   get:
 *     summary: Get course by slug
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Course details
 *       404:
 *         description: Course not found
 */
router.get('/:slug', CourseController.getCourseBySlug);

/**
 * @swagger
 * /api/courses/{slug}/content:
 *   get:
 *     summary: Get course content (enrolled users only)
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Course content
 *       403:
 *         description: Not enrolled
 */
router.get('/:slug/content', authMiddleware, CourseController.getCourseContent);

/**
 * @swagger
 * /api/courses/{slug}/enroll:
 *   post:
 *     summary: Enroll in course
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Enrollment successful
 *       400:
 *         description: Already enrolled
 */
router.post('/:slug/enroll', authMiddleware, CourseController.enrollInCourse);

export default router;
