import { Router } from 'express';
import { supabase } from '../config/supabase';

const router = Router();

// Get user context for bot
router.post('/user-context', async (req, res) => {
  try {
    const { telegram_id } = req.body;
    
    if (!telegram_id) {
      return res.status(400).json({ error: 'telegram_id required' });
    }

    const { data, error } = await supabase
      .from('users')
      .select(`
        *,
        enrollments:enrollments(
          course:courses(title, slug)
        )
      `)
      .eq('telegram_id', telegram_id)
      .single();

    if (error) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get user context' });
  }
});

// Enroll user from bot
router.post('/enroll', async (req, res) => {
  try {
    const { telegram_id, course_slug } = req.body;

    // Get user
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('telegram_id', telegram_id)
      .single();

    if (userError) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get course
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('id, title')
      .eq('slug', course_slug)
      .single();

    if (courseError) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Create enrollment
    const { data, error } = await supabase
      .from('enrollments')
      .insert({
        user_id: user.id,
        course_id: course.id
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ 
      message: `Successfully enrolled in ${course.title}`,
      enrollment: data 
    });
  } catch (error) {
    res.status(500).json({ error: 'Enrollment failed' });
  }
});

// Get user progress for bot
router.post('/progress', async (req, res) => {
  try {
    const { telegram_id } = req.body;

    const { data, error } = await supabase
      .from('users')
      .select(`
        name,
        enrollments:enrollments(
          course:courses(title),
          progress_percentage,
          completed_at
        )
      `)
      .eq('telegram_id', telegram_id)
      .single();

    if (error) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get progress' });
  }
});

// Mark lesson complete from bot
router.post('/lesson-complete', async (req, res) => {
  try {
    const { telegram_id, lesson_id } = req.body;

    // Get user
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('telegram_id', telegram_id)
      .single();

    if (userError) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Record lesson progress
    const { data, error } = await supabase
      .from('lesson_progress')
      .upsert({
        user_id: user.id,
        lesson_id: lesson_id,
        completed: true,
        completed_at: new Date().toISOString()
      })
      .select(`
        *,
        lesson:lessons(
          title,
          module:course_modules(
            course:courses(title)
          )
        )
      `)
      .single();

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
});

export default router;
