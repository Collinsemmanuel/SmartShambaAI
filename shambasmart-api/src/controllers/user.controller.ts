import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { UserService } from '../services/user.service';

export class UserController {
  static async getProfile(req: AuthRequest, res: Response) {
    try {
      const { data, error } = await UserService.getUserProfile(req.user.id);

      if (error) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get user profile' });
    }
  }

  static async updateProfile(req: AuthRequest, res: Response) {
    try {
      const { data, error } = await UserService.updateUserProfile(req.user.id, req.body);

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update profile' });
    }
  }

  static async getConversations(req: AuthRequest, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const { data, error, count } = await UserService.getUserConversations(
        req.user.id, 
        page, 
        limit
      );

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      res.json({
        data,
        pagination: {
          page,
          limit,
          total: count,
          pages: Math.ceil((count || 0) / limit)
        }
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to get conversations' });
    }
  }

  static async getProgress(req: AuthRequest, res: Response) {
    try {
      const { data, error } = await UserService.getUserProgress(req.user.id);

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      const summary = {
        total_courses: data.length,
        completed_courses: data.filter(e => e.completed_at).length,
        in_progress: data.filter(e => !e.completed_at && e.progress_percentage > 0).length,
        enrollments: data
      };

      res.json(summary);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get progress' });
    }
  }
}
