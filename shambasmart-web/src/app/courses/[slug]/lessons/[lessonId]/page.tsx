'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, ArrowRight, CheckCircle, Loader2, BookOpen, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useAuthStore } from '@/lib/stores/auth-store';
import { lessonsApi, QuizQuestion } from '@/lib/api/lessons';
import { toast } from 'sonner';

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const slug = params.slug as string;
  const lessonId = params.lessonId as string;

  const { language } = useSettingsStore();
  const { token } = useAuthStore();

  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const { data: lesson, isLoading, error } = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: () => lessonsApi.getById(lessonId, token!),
    enabled: !!lessonId && !!token,
  });

  const { data: quizData } = useQuery({
    queryKey: ['lesson-quiz', lessonId],
    queryFn: () => lessonsApi.getQuiz(lessonId, token!),
    enabled: !!lessonId && !!token && showQuiz,
  });

  const completeMutation = useMutation({
    mutationFn: () => lessonsApi.complete(lessonId, token!),
    onSuccess: () => {
      toast.success(t('Lesson completed!', 'Somo limekamilika!'));
      queryClient.invalidateQueries({ queryKey: ['lesson', lessonId] });
      queryClient.invalidateQueries({ queryKey: ['course', slug] });
    },
    onError: (error: Error) => {
      toast.error(error.message || t('Failed to complete lesson', 'Imeshindikana kukamilisha somo'));
    },
  });

  const submitQuizMutation = useMutation({
    mutationFn: (answers: Record<string, number>) =>
      lessonsApi.submitQuiz(lessonId, answers, token!),
    onSuccess: (data) => {
      setQuizSubmitted(true);
      setQuizScore(data.score);
      if (data.passed) {
        toast.success(t('Quiz passed! Great job!', 'Maswali umefaulu! Vizuri sana!'));
        completeMutation.mutate();
      } else {
        toast.info(t('Keep trying! You need 70% to pass.', 'Endelea kujaribu! Unahitaji 70% kupita.'));
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || t('Failed to submit quiz', 'Imeshindikana kutuma maswali'));
    },
  });

  const handleCompleteLesson = () => {
    if ((quizData?.questions?.length ?? 0) > 0) {
      setShowQuiz(true);
    } else {
      completeMutation.mutate();
    }
  };

  const handleSubmitQuiz = () => {
    if (Object.keys(quizAnswers).length !== (quizData?.questions?.length ?? 0)) {
      toast.warning(t('Please answer all questions', 'Tafadhali jibu maswali yote'));
      return;
    }
    submitQuizMutation.mutate(quizAnswers);
  };

  const handleRetryQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
  };

  if (isLoading) {
    return (
      <div className="container py-8 px-4 max-w-4xl">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-10 w-3/4 mb-4" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="container py-8 px-4 max-w-4xl">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">
            {t('Lesson not found', 'Somo halijapatikana')}
          </h2>
          <Button asChild className="mt-4">
            <Link href={`/courses/${slug}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('Back to Course', 'Rudi kwa Kozi')}
            </Link>
          </Button>
        </Card>
      </div>
    );
  }

  const title = language === 'sw' ? lesson.title_sw : lesson.title_en;
  const content = language === 'sw' ? lesson.content_sw : lesson.content_en;
  const isCompleted = lesson.is_completed;
  const courseProgress = lesson.course_progress || 0;

  return (
    <div className="container py-8 px-4 max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <Button variant="ghost" asChild className="-ml-2 mb-4">
          <Link href={`/courses/${slug}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t('Back to Course', 'Rudi kwa Kozi')}
          </Link>
        </Button>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">{t('Course Progress', 'Maendeleo ya Kozi')}</span>
            <span>{Math.round(courseProgress)}%</span>
          </div>
          <Progress value={courseProgress} className="h-2" />
        </div>

        {/* Lesson Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">
              {t('Lesson', 'Somo')} {lesson.order_index + 1}
            </p>
            <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
          </div>
          {isCompleted && (
            <div className="flex items-center gap-1 text-green-600 bg-green-50 px-3 py-1 rounded-full text-sm">
              <CheckCircle className="h-4 w-4" />
              {t('Completed', 'Imekamilika')}
            </div>
          )}
        </div>
      </div>

      {/* Lesson Content */}
      {!showQuiz ? (
        <Card className="mb-6">
          <CardContent className="p-6 md:p-8">
            <div className="prose prose-green max-w-none dark:prose-invert">
              <ReactMarkdown
                components={{
                  h1: ({ children }) => <h1 className="text-2xl font-bold mt-6 mb-4">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-xl font-semibold mt-5 mb-3">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-lg font-medium mt-4 mb-2">{children}</h3>,
                  p: ({ children }) => <p className="mb-4 leading-relaxed">{children}</p>,
                  ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-2">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-2">{children}</ol>,
                  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                  strong: ({ children }) => <strong className="font-semibold text-primary">{children}</strong>,
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-primary pl-4 italic my-4 text-muted-foreground">
                      {children}
                    </blockquote>
                  ),
                  code: ({ children }) => (
                    <code className="bg-muted px-2 py-1 rounded text-sm">{children}</code>
                  ),
                }}
              >
                {content || t('No content available', 'Hakuna maudhui')}
              </ReactMarkdown>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Quiz Section */
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5" />
              {t('Lesson Quiz', 'Maswali ya Somo')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {quizSubmitted && quizScore !== null ? (
              <div className="text-center py-8">
                <div className={`text-6xl mb-4 ${quizScore >= 70 ? 'text-green-500' : 'text-yellow-500'}`}>
                  {quizScore >= 70 ? '🎉' : '📚'}
                </div>
                <h3 className="text-2xl font-bold mb-2">
                  {t('Your Score:', 'Alama Zako:')} {quizScore}%
                </h3>
                <p className="text-muted-foreground mb-6">
                  {quizScore >= 70
                    ? t('Congratulations! You passed the quiz.', 'Hongera! Umefaulu maswali.')
                    : t('You need 70% to pass. Try again!', 'Unahitaji 70% kupita. Jaribu tena!')
                  }
                </p>
                {quizScore < 70 && (
                  <Button onClick={handleRetryQuiz}>
                    {t('Try Again', 'Jaribu Tena')}
                  </Button>
                )}
              </div>
            ) : (
              <>
                {quizData?.questions?.map((question: QuizQuestion, qIndex: number) => (
                  <div key={question.id} className="space-y-3">
                    <p className="font-medium">
                      {qIndex + 1}. {language === 'sw' ? question.question_sw : question.question_en}
                    </p>
                    <RadioGroup
                      value={quizAnswers[question.id]?.toString()}
                      onValueChange={(value) =>
                        setQuizAnswers({ ...quizAnswers, [question.id]: parseInt(value) })
                      }
                    >
                      {question.options.map((option, oIndex) => (
                        <div key={oIndex} className="flex items-center space-x-2">
                          <RadioGroupItem value={oIndex.toString()} id={`${question.id}-${oIndex}`} />
                          <Label htmlFor={`${question.id}-${oIndex}`} className="cursor-pointer">
                            {option}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                ))}

                <div className="flex gap-4 pt-4">
                  <Button variant="outline" onClick={() => setShowQuiz(false)}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {t('Back to Lesson', 'Rudi kwa Somo')}
                  </Button>
                  <Button
                    onClick={handleSubmitQuiz}
                    disabled={submitQuizMutation.isPending}
                  >
                    {submitQuizMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t('Submitting...', 'Inatuma...')}
                      </>
                    ) : (
                      t('Submit Quiz', 'Tuma Maswali')
                    )}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        {lesson.prev_lesson ? (
          <Button variant="outline" asChild>
            <Link href={`/courses/${slug}/lessons/${lesson.prev_lesson.id}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('Previous', 'Nyuma')}
            </Link>
          </Button>
        ) : (
          <div />
        )}

        {!showQuiz && !isCompleted && (
          <Button onClick={handleCompleteLesson} disabled={completeMutation.isPending}>
            {completeMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('Completing...', 'Inakamilisha...')}
              </>
            ) : (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                {(quizData?.questions?.length ?? 0) > 0
                  ? t('Take Quiz', 'Fanya Maswali')
                  : t('Mark Complete', 'Weka Imekamilika')
                }
              </>
            )}
          </Button>
        )}

        {lesson.next_lesson ? (
          <Button asChild>
            <Link href={`/courses/${slug}/lessons/${lesson.next_lesson.id}`}>
              {t('Next', 'Mbele')}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        ) : (
          <Button asChild>
            <Link href={`/courses/${slug}`}>
              {t('Finish Course', 'Maliza Kozi')}
              <CheckCircle className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
