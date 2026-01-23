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
 * /api/courses/featured:
 *   get:
 *     summary: Get featured/bootcamp courses for homepage
 *     tags: [Courses]
 *     responses:
 *       200:
 *         description: Featured courses with full content for homepage display
 */
router.get('/featured', CourseController.getFeaturedCourses);

/**
 * @swagger
 * /api/courses/recommendations:
 *   get:
 *     summary: Get personalized course recommendations
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 5
 *         description: Number of recommendations to return
 *     responses:
 *       200:
 *         description: Personalized recommendations based on user profile (crops, location, experience)
 */
router.get('/recommendations', authMiddleware, CourseController.getRecommendations);

/**
 * @swagger
 * /api/courses/category/{category}:
 *   get:
 *     summary: Get courses by category
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: category
 *         required: true
 *         schema:
 *           type: string
 *           enum: [crop_production, livestock, dairy, pest_management, climate_smart, agribusiness]
 *         description: Category tag
 *     responses:
 *       200:
 *         description: Courses in the specified category
 */
router.get('/category/:category', CourseController.getCoursesByCategory);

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
 *         description: Course details with modules and lessons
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
 *         description: Full course content with lessons
 *       403:
 *         description: Not enrolled
 */
router.get('/:slug/content', authMiddleware, CourseController.getCourseContent);

/**
 * @swagger
 * /api/courses/{slug}/next:
 *   get:
 *     summary: Get next recommended course in learning path
 *     tags: [Courses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: Current course slug
 *     responses:
 *       200:
 *         description: Next course in the learning path
 */
router.get('/:slug/next', authMiddleware, CourseController.getNextInPath);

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
