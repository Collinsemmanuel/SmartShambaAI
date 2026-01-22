import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { LessonService } from '../services/lesson.service';
import { QuizSubmissionRequest } from '../types';

export class LessonController {
  static async getLessonById(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { data, error } = await LessonService.getLessonById(
        req.params.id, 
        req.user.id
      );

      if (error) {
        const statusCode = error.message === 'Not enrolled in course' ? 403 : 404;
        res.status(statusCode).json({ error: error.message });
        return;
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get lesson' });
    }
  }

  static async completeLesson(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { data, error } = await LessonService.completeLesson(
        req.params.id, 
        req.user.id
      );

      if (error) {
        res.status(400).json({ error: error.message });
        return;
      }

      const progressPercentage = await LessonService.updateCourseProgress(
        req.user.id, 
        (data as any)?.lesson?.module?.course?.id
      );

      res.json({ 
        message: 'Lesson completed',
        progress: data,
        course_progress: progressPercentage
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to complete lesson' });
    }
  }

  static async getQuiz(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { data, error } = await LessonService.getQuiz(req.params.id);

      if (error) {
        res.status(404).json({ error: 'Quiz not found' });
        return;
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get quiz' });
    }
  }

  static async submitQuiz(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { answers }: QuizSubmissionRequest = req.body;
      const { data, error } = await LessonService.submitQuiz(
        req.params.id, 
        req.user.id, 
        answers
      );

      if (error) {
        res.status(400).json({ error: error.message });
        return;
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to submit quiz' });
    }
  }
}
