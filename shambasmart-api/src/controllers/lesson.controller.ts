import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { LessonService } from '../services/lesson.service';
import { QuizSubmissionRequest } from '../types';

export class LessonController {
  static async getLessonById(req: AuthRequest, res: Response) {
    try {
      const { data, error } = await LessonService.getLessonById(
        req.params.id, 
        req.user.id
      );

      if (error) {
        const statusCode = error.message === 'Not enrolled in course' ? 403 : 404;
        return res.status(statusCode).json({ error: error.message });
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get lesson' });
    }
  }

  static async completeLesson(req: AuthRequest, res: Response) {
    try {
      const { data, error } = await LessonService.completeLesson(
        req.params.id, 
        req.user.id
      );

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      const progressPercentage = await LessonService.updateCourseProgress(
        req.user.id, 
        data.lesson?.module?.course?.id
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

  static async getQuiz(req: AuthRequest, res: Response) {
    try {
      const { data, error } = await LessonService.getQuiz(req.params.id);

      if (error) {
        return res.status(404).json({ error: 'Quiz not found' });
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get quiz' });
    }
  }

  static async submitQuiz(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { answers }: QuizSubmissionRequest = req.body;
      const { data, error } = await LessonService.submitQuiz(
        req.params.id, 
        req.user.id, 
        answers
      );

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to submit quiz' });
    }
  }
}
