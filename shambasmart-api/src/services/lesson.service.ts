import { supabase } from '../config/supabase';
import { ServiceResult, Quiz, QuizQuestion, QuizAttempt } from '../types';

export class LessonService {
  static async getLessonById(lessonId: string, userId: string) {
    // Get lesson with course info
    const { data: lesson, error: lessonError } = await supabase
      .from('lessons')
      .select(`
        *,
        module:course_modules(
          course:courses(id)
        )
      `)
      .eq('id', lessonId)
      .single();

    if (lessonError) return { data: null, error: lessonError };

    // Check enrollment
    const { data: enrollment } = await supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', userId)
      .eq('course_id', lesson.module.course.id)
      .single();

    if (!enrollment) {
      return { data: null, error: { message: 'Not enrolled in course' } };
    }

    return { data: lesson, error: null };
  }

  static async completeLesson(lessonId: string, userId: string) {
    // Get lesson info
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

    if (lessonError) return { data: null, error: lessonError };

    // Record progress
    const { data: progress, error: progressError } = await supabase
      .from('lesson_progress')
      .upsert({
        user_id: userId,
        lesson_id: lessonId,
        completed: true,
        completed_at: new Date().toISOString()
      })
      .select()
      .single();

    if (progressError) return { data: null, error: progressError };

    // Update course progress
    await this.updateCourseProgress(userId, lesson.module.course.id);

    return { data: progress, error: null };
  }

  static async updateCourseProgress(userId: string, courseId: string) {
    // Get total lessons count
    const { count: totalLessons } = await supabase
      .from('lessons')
      .select('id', { count: 'exact', head: true })
      .eq('course_modules.course_id', courseId);

    // Get completed lessons count
    const { count: completedLessons } = await supabase
      .from('lesson_progress')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('completed', true);

    const progressPercentage = Math.round((completedLessons || 0) / (totalLessons || 1) * 100);

    await supabase
      .from('enrollments')
      .update({ 
        progress_percentage: progressPercentage,
        completed_at: progressPercentage === 100 ? new Date().toISOString() : null
      })
      .eq('user_id', userId)
      .eq('course_id', courseId);

    return progressPercentage;
  }

  static async getQuiz(lessonId: string) {
    const { data: quiz, error } = await supabase
      .from('quizzes')
      .select(`
        *,
        questions:quiz_questions(*)
      `)
      .eq('lesson_id', lessonId)
      .single();

    if (error) return { data: null, error };

    // Randomize and clean questions
    const shuffledQuestions = quiz.questions
      .sort(() => Math.random() - 0.5)
      .map((q: QuizQuestion) => ({
        id: q.id,
        question: q.question,
        options: q.options,
        type: q.type
      }));

    return { data: { ...quiz, questions: shuffledQuestions }, error: null };
  }

  static async submitQuiz(lessonId: string, userId: string, answers: Record<string, string>): Promise<ServiceResult> {
    const { data: quiz, error } = await supabase
      .from('quizzes')
      .select(`
        *,
        questions:quiz_questions(*)
      `)
      .eq('lesson_id', lessonId)
      .single();

    if (error) return { data: null, error };

    // Calculate score
    let correct = 0;
    const total = quiz.questions.length;

    quiz.questions.forEach((question: QuizQuestion) => {
      if (answers[question.id] === question.correct_answer) {
        correct++;
      }
    });

    const score = Math.round((correct / total) * 100);

    // Record attempt
    const { data: attempt, error: attemptError } = await supabase
      .from('quiz_attempts')
      .insert({
        user_id: userId,
        quiz_id: quiz.id,
        answers: answers,
        score: score,
        completed_at: new Date().toISOString()
      })
      .select()
      .single();

    if (attemptError) return { data: null, error: attemptError };

    return {
      data: {
        score,
        correct,
        total,
        passed: score >= (quiz.passing_score || 70),
        attempt
      },
      error: null
    };
  }
}
