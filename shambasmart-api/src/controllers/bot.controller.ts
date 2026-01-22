import { Request, Response } from 'express';
import { BotService } from '../services/bot.service';

export class BotController {
  static async getUserContext(req: Request, res: Response) {
    try {
      const { telegram_id } = req.body;
      
      if (!telegram_id) {
        return res.status(400).json({ error: 'telegram_id required' });
      }

      const { data, error } = await BotService.getUserContext(telegram_id);

      if (error) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get user context' });
    }
  }

  static async enrollUser(req: Request, res: Response) {
    try {
      const { telegram_id, course_slug } = req.body;

      const { data, error, courseTitle } = await BotService.enrollUser(
        telegram_id, 
        course_slug
      );

      if (error) {
        const statusCode = error.message.includes('not found') ? 404 : 400;
        return res.status(statusCode).json({ error: error.message });
      }

      res.json({ 
        message: `Successfully enrolled in ${courseTitle}`,
        enrollment: data 
      });
    } catch (error) {
      res.status(500).json({ error: 'Enrollment failed' });
    }
  }

  static async getUserProgress(req: Request, res: Response) {
    try {
      const { telegram_id } = req.body;

      const { data, error } = await BotService.getUserProgress(telegram_id);

      if (error) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get progress' });
    }
  }

  static async completeLesson(req: Request, res: Response) {
    try {
      const { telegram_id, lesson_id } = req.body;

      const { data, error } = await BotService.completeLesson(
        telegram_id, 
        lesson_id
      );

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      res.json({ 
        message: `Lesson "${data.lesson.title}" completed!`,
        progress: data 
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to complete lesson' });
    }
  }
}
