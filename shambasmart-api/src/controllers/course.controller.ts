import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { CourseService } from '../services/course.service';
import { RecommendationService } from '../services/recommendation.service';

export class CourseController {
  static async getAllCourses(req: Request, res: Response) {
    try {
      const { data, error } = await CourseService.getAllCourses();

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get courses' });
    }
  }

  static async getCourseBySlug(req: Request, res: Response) {
    try {
      const { data, error } = await CourseService.getCourseBySlug(req.params.slug);

      if (error) {
        return res.status(404).json({ error: 'Course not found' });
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get course' });
    }
  }

  static async getCourseContent(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { data, error } = await CourseService.getCourseContent(
        req.params.slug, 
        req.user.id
      );

      if (error) {
        res.status(error.message === 'Course not found' ? 404 : 403)
          .json({ error: error.message });
        return;
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get course content' });
    }
  }

  static async enrollInCourse(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { data, error } = await CourseService.enrollUser(
        req.params.slug, 
        req.user.id
      );

      if (error) {
        const statusCode = error.message === 'Already enrolled' ? 400 : 404;
        res.status(statusCode).json({ error: error.message });
        return;
      }

      res.json({ message: 'Enrollment successful', enrollment: data });
    } catch (error) {
      res.status(500).json({ error: 'Enrollment failed' });
    }
  }

  /**
   * Get personalized course recommendations for authenticated user
   */
  static async getRecommendations(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const limit = parseInt(req.query.limit as string) || 5;
      const { data, error } = await RecommendationService.getRecommendations(
        req.user.id,
        limit
      );

      if (error) {
        res.status(400).json({ error: error.message });
        return;
      }

      res.json({
        recommendations: data,
        user_id: req.user.id,
        generated_at: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to get recommendations' });
    }
  }

  /**
   * Get featured/bootcamp courses (public)
   */
  static async getFeaturedCourses(req: Request, res: Response): Promise<void> {
    try {
      const { data, error } = await RecommendationService.getFeaturedCourses();

      if (error) {
        res.status(400).json({ error: error.message });
        return;
      }

      res.json({
        featured: data,
        count: data?.length || 0
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to get featured courses' });
    }
  }

  /**
   * Get courses by category
   */
  static async getCoursesByCategory(req: Request, res: Response): Promise<void> {
    try {
      const category = req.params.category;
      const { data, error } = await RecommendationService.getCoursesByCategory(category);

      if (error) {
        res.status(400).json({ error: error.message });
        return;
      }

      res.json({
        category,
        courses: data,
        count: data?.length || 0
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to get courses by category' });
    }
  }

  /**
   * Get next course in learning path
   */
  static async getNextInPath(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { data, error } = await RecommendationService.getNextInPath(
        req.user.id,
        req.params.slug
      );

      if (error) {
        res.status(400).json({ error: error.message });
        return;
      }

      res.json({
        next_course: data,
        current_course: req.params.slug
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to get next course' });
    }
  }
}
