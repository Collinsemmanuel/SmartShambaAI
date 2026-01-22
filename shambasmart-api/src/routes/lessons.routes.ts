import { Router } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { supabase } from '../config/supabase';

const router = Router();

// Get lesson content
router.get('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    // Check if user is enrolled in the course
    const { data: lesson, error: lessonError } = await supabase
      .from('lessons')
      .select(`
        *,
        module:course_modules(
          course:courses(id)
        )
      `)
      .eq('id', req.params.id)
      .single();

    if (lessonError) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    // Check enrollment
    const { data: enrollment } = await supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('course_id', lesson.module.course.id)
      .single();

    if (!enrollment) {
      return res.status(403).json({ error: 'Not enrolled in course' });
    }

    res.json(lesson);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get lesson' });
  }
});

// Mark lesson as completed
router.post('/:id/complete', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const lessonId = req.params.id;

    // Get lesson and course info
    const { data: lesson, error: lessonError } = await supabase
      .from('lessons')
      .select(`
        *,
        module:course_modules(
          course_id,
          course:courses(id)
        )
      `)
      .eq('id', lessonId)
      .single();

    if (lessonError) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    // Record lesson progress
    const { data: progress, error: progressError } = await supabase
      .from('lesson_progress')
      .upsert({
        user_id: req.user.id,
        lesson_id: lessonId,
        completed: true,
        completed_at: new Date().toISOString()
      })
      .select()
      .single();

    if (progressError) {
      return res.status(400).json({ error: progressError.message });
    }

    // Update enrollment progress percentage
    const { data: totalLessons } = await supabase
      .from('lessons')
      .select('id', { count: 'exact' })
      .eq('course_modules.course_id', lesson.module.course_id);

    const { data: completedLessons } = await supabase
      .from('lesson_progress')
      .select('id', { count: 'exact' })
      .eq('user_id', req.user.id)
      .eq('completed', true);

    const progressPercentage = Math.round((completedLessons?.length || 0) / (totalLessons?.length || 1) * 100);

    await supabase
      .from('enrollments')
      .update({ 
        progress_percentage: progressPercentage,
        completed_at: progressPercentage === 100 ? new Date().toISOString() : null
      })
      .eq('user_id', req.user.id)
      .eq('course_id', lesson.module.course.id);

    res.json({ 
      message: 'Lesson completed',
      progress: progress,
      course_progress: progressPercentage
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to complete lesson' });
  }
});

export default router;
