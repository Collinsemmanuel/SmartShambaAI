import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { supabase } from '../config/supabase';

const router = Router();

// Get all courses
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('courses')
      .select(`
        *,
        modules:course_modules(count)
      `)
      .eq('published', true);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get courses' });
  }
});

// Get course by slug
router.get('/:slug', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('courses')
      .select(`
        *,
        modules:course_modules(
          *,
          lessons:lessons(*)
        )
      `)
      .eq('slug', req.params.slug)
      .single();

    if (error) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get course' });
  }
});

// Get course content (requires enrollment)
router.get('/:slug/content', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select(`
        *,
        modules:course_modules(
          *,
          lessons:lessons(*)
        )
      `)
      .eq('slug', req.params.slug)
      .single();

    if (courseError) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check enrollment
    const { data: enrollment } = await supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('course_id', course.id)
      .single();

    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled in course' });
    }

    res.json(course);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get course content' });
  }
});

// Enroll in course
router.post('/:slug/enroll', authMiddleware, async (req: AuthRequest, res) => {
  try {
    // Get course ID
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('id')
      .eq('slug', req.params.slug)
      .single();

    if (courseError) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Check existing enrollment
    const { data: existing } = await supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('course_id', course.id)
      .single();

    if (existing) {
      return res.status(400).json({ error: 'Already enrolled' });
    }

    // Create enrollment
    const { data, error } = await supabase
      .from('enrollments')
      .insert({
        user_id: req.user.id,
        course_id: course.id
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Enrollment successful', enrollment: data });
  } catch (error) {
    res.status(500).json({ error: 'Enrollment failed' });
  }
});

export default router;
