'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Clock, BookOpen, Award, CheckCircle, Lock, Play, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useAuthStore } from '@/lib/stores/auth-store';
import { coursesApi } from '@/lib/api/courses';
import { toast } from 'sonner';

const levelColors = {
  beginner: 'bg-green-100 text-green-800',
  intermediate: 'bg-yellow-100 text-yellow-800',
  advanced: 'bg-red-100 text-red-800',
};

const levelLabels = {
  beginner: { en: 'Beginner', sw: 'Mwanzo' },
  intermediate: { en: 'Intermediate', sw: 'Kati' },
  advanced: { en: 'Advanced', sw: 'Juu' },
};

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const slug = params.slug as string;

  const { language } = useSettingsStore();
  const { token, isAuthenticated } = useAuthStore();

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const { data: course, isLoading, error } = useQuery({
    queryKey: ['course', slug],
    queryFn: () => coursesApi.getBySlug(slug),
    enabled: !!slug,
  });

  const enrollMutation = useMutation({
    mutationFn: () => coursesApi.enroll(slug, token!),
    onSuccess: () => {
      toast.success(t('Successfully enrolled!', 'Umejisajili kwa mafanikio!'));
      queryClient.invalidateQueries({ queryKey: ['course', slug] });
    },
    onError: (error: Error) => {
      toast.error(error.message || t('Failed to enroll', 'Imeshindikana kujisajili'));
    },
  });

  const handleEnroll = () => {
    if (!isAuthenticated) {
      toast.info(t('Please login to enroll', 'Tafadhali ingia ili ujisajili'));
      router.push(`/login?redirect=/courses/${slug}`);
      return;
    }
    enrollMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="container py-8 px-4">
        <Skeleton className="h-8 w-32 mb-6" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="aspect-video w-full rounded-lg" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-20 w-full" />
          </div>
          <div>
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="container py-8 px-4">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">
            {t('Course not found', 'Kozi haijapatikana')}
          </h2>
          <p className="text-muted-foreground mb-4">
            {t(
              'The course you are looking for does not exist.',
              'Kozi unayoitafuta haipo.'
            )}
          </p>
          <Button asChild>
            <Link href="/courses">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('Back to Courses', 'Rudi kwa Kozi')}
            </Link>
          </Button>
        </Card>
      </div>
    );
  }

  const title = language === 'sw' ? course.title_sw : course.title_en;
  const description = language === 'sw' ? course.description_sw : course.description_en;
  const lessons = course.lessons || [];
  const isEnrolled = course.is_enrolled;
  const progress = course.progress || 0;
  const completedLessons = course.completed_lessons || 0;
  const level = course.level as keyof typeof levelColors;

  return (
    <div className="container py-8 px-4">
      {/* Back Button */}
      <Button variant="ghost" asChild className="mb-6 -ml-2">
        <Link href="/courses">
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('Back to Courses', 'Rudi kwa Kozi')}
        </Link>
      </Button>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Course Thumbnail */}
          {course.thumbnail_url && (
            <div className="aspect-video relative rounded-lg overflow-hidden bg-muted">
              <img
                src={course.thumbnail_url}
                alt={title}
                className="object-cover w-full h-full"
              />
            </div>
          )}

          {/* Course Header */}
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge className={levelColors[level]}>
                {levelLabels[level]?.[language] || level}
              </Badge>
              {course.category && (
                <Badge variant="outline">{course.category}</Badge>
              )}
            </div>
            <h1 className="text-3xl font-bold mb-4">{title}</h1>
            <p className="text-muted-foreground text-lg">{description}</p>
          </div>

          {/* Course Stats */}
          <div className="flex flex-wrap gap-6 text-sm">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              <span>
                {lessons.length} {t('lessons', 'masomo')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>{course.duration_hours || 2} {t('hours', 'masaa')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-muted-foreground" />
              <span>{t('Certificate on completion', 'Cheti baada ya kumaliza')}</span>
            </div>
          </div>

          {/* Lessons List */}
          <Card>
            <CardHeader>
              <CardTitle>{t('Course Content', 'Maudhui ya Kozi')}</CardTitle>
            </CardHeader>
            <CardContent>
              {lessons.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  {t('No lessons available yet', 'Hakuna masomo bado')}
                </p>
              ) : (
                <Accordion type="single" collapsible className="w-full">
                  {lessons.map((lesson: { id: string; title_en: string; title_sw?: string; duration_minutes?: number; is_completed?: boolean; order_index: number }, index: number) => {
                    const lessonTitle = language === 'sw' ? lesson.title_sw : lesson.title_en;
                    const isCompleted = lesson.is_completed;
                    const canAccess = isEnrolled;

                    return (
                      <AccordionItem key={lesson.id} value={lesson.id}>
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center gap-3 text-left">
                            <div className={`
                              w-8 h-8 rounded-full flex items-center justify-center text-sm
                              ${isCompleted
                                ? 'bg-green-100 text-green-600'
                                : canAccess
                                  ? 'bg-primary/10 text-primary'
                                  : 'bg-muted text-muted-foreground'
                              }
                            `}>
                              {isCompleted ? (
                                <CheckCircle className="h-4 w-4" />
                              ) : canAccess ? (
                                <Play className="h-4 w-4" />
                              ) : (
                                <Lock className="h-4 w-4" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium">
                                {t('Lesson', 'Somo')} {index + 1}: {lessonTitle}
                              </p>
                              {lesson.duration_minutes && (
                                <p className="text-xs text-muted-foreground">
                                  {lesson.duration_minutes} {t('min', 'dak')}
                                </p>
                              )}
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="pl-11">
                            {canAccess ? (
                              <Button asChild size="sm">
                                <Link href={`/courses/${slug}/lessons/${lesson.id}`}>
                                  {isCompleted
                                    ? t('Review Lesson', 'Pitia Somo')
                                    : t('Start Lesson', 'Anza Somo')
                                  }
                                </Link>
                              </Button>
                            ) : (
                              <p className="text-sm text-muted-foreground">
                                {t('Enroll in this course to access lessons', 'Jisajili kwa kozi hii kupata masomo')}
                              </p>
                            )}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardContent className="p-6">
              {isEnrolled ? (
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>{t('Your Progress', 'Maendeleo Yako')}</span>
                      <span className="font-medium">{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                    <p className="text-xs text-muted-foreground mt-2">
                      {completedLessons} / {lessons.length} {t('lessons completed', 'masomo yamekamilika')}
                    </p>
                  </div>

                  {progress === 100 ? (
                    <Button className="w-full" asChild>
                      <Link href={`/courses/${slug}/certificate`}>
                        <Award className="mr-2 h-4 w-4" />
                        {t('Get Certificate', 'Pata Cheti')}
                      </Link>
                    </Button>
                  ) : (
                    <Button className="w-full" asChild>
                      <Link href={`/courses/${slug}/lessons/${lessons[completedLessons]?.id || lessons[0]?.id}`}>
                        <Play className="mr-2 h-4 w-4" />
                        {t('Continue Learning', 'Endelea Kujifunza')}
                      </Link>
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-center py-4">
                    <span className="text-4xl font-bold text-primary">
                      {t('FREE', 'BURE')}
                    </span>
                    <p className="text-muted-foreground text-sm mt-1">
                      {t('For Nakuru farmers', 'Kwa wakulima wa Nakuru')}
                    </p>
                  </div>

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleEnroll}
                    disabled={enrollMutation.isPending}
                  >
                    {enrollMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t('Enrolling...', 'Inajisajili...')}
                      </>
                    ) : (
                      t('Enroll Now', 'Jisajili Sasa')
                    )}
                  </Button>

                  <div className="space-y-2 text-sm">
                    <p className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      {t('Full lifetime access', 'Upataji wa maisha yote')}
                    </p>
                    <p className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      {t('Certificate of completion', 'Cheti cha kumaliza')}
                    </p>
                    <p className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      {t('Learn at your own pace', 'Jifunze kwa mwendo wako')}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
