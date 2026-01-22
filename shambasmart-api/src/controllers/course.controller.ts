import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { CourseService } from '../services/course.service';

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
}
