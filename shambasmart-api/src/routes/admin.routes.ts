import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { supabase } from '../config/supabase';
import { Response, NextFunction } from 'express';

const router = Router();

// Admin middleware (check if user is admin)
const adminMiddleware = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { data: user, error } = await supabase
      .from('users')
      .select('role')
      .eq('id', req.user.id)
      .single();

    if (error || user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    next();
  } catch (error) {
    res.status(403).json({ error: 'Admin access required' });
  }
};

// Apply auth and admin middleware to all routes
router.use(authMiddleware);
router.use(adminMiddleware);

// List all users (admin only)
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const search = req.query.search as string;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('users')
      .select('*', { count: 'exact' })
      .range(offset, offset + limit - 1);

    if (search) {
      query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`);
    }

    const { data, error, count } = await query;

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
    res.status(500).json({ error: 'Failed to get users' });
  }
});

// Get analytics
router.get('/analytics', async (req, res) => {
  try {
    // Get user stats
    const { count: totalUsers } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    const { count: activeUsers } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .gte('last_active', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

    // Get course stats
    const { count: totalCourses } = await supabase
      .from('courses')
      .select('*', { count: 'exact', head: true });

    const { count: totalEnrollments } = await supabase
      .from('enrollments')
      .select('*', { count: 'exact', head: true });

    // Get conversation stats
    const { count: totalConversations } = await supabase
      .from('conversations')
      .select('*', { count: 'exact', head: true });

    // Popular courses
    const { data: popularCourses } = await supabase
      .from('courses')
      .select(`
        title,
        slug,
        enrollments:enrollments(count)
      `)
      .limit(5);

    res.json({
      users: {
        total: totalUsers,
        active_30_days: activeUsers
      },
      courses: {
        total: totalCourses,
        total_enrollments: totalEnrollments
      },
      conversations: {
        total: totalConversations
      },
      popular_courses: popularCourses
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get analytics' });
  }
});

export default router;
