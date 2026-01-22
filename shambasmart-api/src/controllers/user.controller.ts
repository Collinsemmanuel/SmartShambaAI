import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { UserService } from '../services/user.service';

export class UserController {
  static async getProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { data, error } = await UserService.getUserProfile(req.user.id);

      if (error) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get user profile' });
    }
  }

  static async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { data, error } = await UserService.updateUserProfile(req.user.id, req.body);

      if (error) {
        res.status(400).json({ error: error.message });
        return;
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update profile' });
    }
  }

  static async getConversations(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const { data, error, count } = await UserService.getUserConversations(
        req.user.id, 
        page, 
        limit
      );

      if (error) {
        res.status(400).json({ error: error.message });
        return;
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

  static async getProgress(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const { data, error } = await UserService.getUserProgress(req.user.id);

      if (error) {
        res.status(400).json({ error: error.message });
        return;
      }

      const enrollments = data as any[] || [];
      const summary = {
        total_courses: enrollments.length,
        completed_courses: enrollments.filter((e: any) => e.completed_at).length,
        in_progress: enrollments.filter((e: any) => !e.completed_at && e.progress_percentage > 0).length,
        enrollments: enrollments
      };

      res.json(summary);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get progress' });
    }
  }
}
