'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Award, Clock, ArrowRight, Play, MapPin, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useAuthStore } from '@/lib/stores/auth-store';
import { authApi, EnrolledCourse } from '@/lib/api/auth';
import { coursesApi } from '@/lib/api/courses';
import { facilitiesApi, FACILITY_TYPE_LABELS } from '@/lib/api/facilities';
import { NewsletterBanner } from '@/components/newsletter/newsletter-subscribe';

export default function DashboardPage() {
  const { language } = useSettingsStore();
  const { user, token } = useAuthStore();

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const { data: progress, isLoading: progressLoading } = useQuery({
    queryKey: ['user-progress'],
    queryFn: () => authApi.getProgress(token!),
    enabled: !!token,
  });

  const { data: recommendations, isLoading: recsLoading } = useQuery({
    queryKey: ['course-recommendations'],
    queryFn: () => coursesApi.getRecommendations(token!, 3),
    enabled: !!token,
  });

  const { data: nearbyFacilities, isLoading: facilitiesLoading } = useQuery({
    queryKey: ['nearby-facilities-dashboard'],
    queryFn: async () => {
      // Try to get user location, fallback to Nakuru center
      const location = { lat: -0.3031, lng: 36.0800 }; // NAKURU_CENTER
      const response = await facilitiesApi.getNearbyFacilities(location.lat, location.lng, 20);
      return response.data.slice(0, 4); // Only show top 4
    },
  });

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('Good morning', 'Habari ya asubuhi');
    if (hour < 17) return t('Good afternoon', 'Habari ya mchana');
    return t('Good evening', 'Habari ya jioni');
  };

  const firstName = user?.first_name || user?.email?.split('@')[0] || t('Farmer', 'Mkulima');

  return (
    <div className="container py-8 px-4">
      {/* Welcome Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold mb-2">
          {greeting()}, {firstName}! 👋
        </h1>
        <p className="text-muted-foreground">
          {t('Continue your learning journey', 'Endelea safari yako ya kujifunza')}
        </p>
      </div>

      {/* Newsletter Subscription Banner */}
      <div className="mb-8">
        <NewsletterBanner />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {progressLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-8 w-8 rounded mb-2" />
                  <Skeleton className="h-6 w-12 mb-1" />
                  <Skeleton className="h-4 w-20" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <Card>
              <CardContent className="p-4">
                <div className="bg-primary/10 w-10 h-10 rounded-lg flex items-center justify-center mb-2">
                  <BookOpen className="h-5 w-5 text-primary" />
                </div>
                <p className="text-2xl font-bold">{progress?.total_enrolled || 0}</p>
                <p className="text-sm text-muted-foreground">
                  {t('Enrolled', 'Umejisajili')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="bg-green-100 w-10 h-10 rounded-lg flex items-center justify-center mb-2">
                  <Award className="h-5 w-5 text-green-600" />
                </div>
                <p className="text-2xl font-bold">{progress?.total_completed || 0}</p>
                <p className="text-sm text-muted-foreground">
                  {t('Completed', 'Imekamilika')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="bg-yellow-100 w-10 h-10 rounded-lg flex items-center justify-center mb-2">
                  <Award className="h-5 w-5 text-yellow-600" />
                </div>
                <p className="text-2xl font-bold">{progress?.certificates_earned || 0}</p>
                <p className="text-sm text-muted-foreground">
                  {t('Certificates', 'Vyeti')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="bg-blue-100 w-10 h-10 rounded-lg flex items-center justify-center mb-2">
                  <Clock className="h-5 w-5 text-blue-600" />
                </div>
                <p className="text-2xl font-bold">{progress?.total_learning_hours || 0}</p>
                <p className="text-sm text-muted-foreground">
                  {t('Hours', 'Masaa')}
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Continue Learning */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{t('Continue Learning', 'Endelea Kujifunza')}</h2>
          <Button variant="ghost" asChild className="text-sm">
            <Link href="/courses">
              {t('View All', 'Ona Zote')}
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {progressLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-4 w-20 mb-2" />
                  <Skeleton className="h-6 w-full mb-3" />
                  <Skeleton className="h-2 w-full mb-2" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : progress?.enrolled_courses && progress.enrolled_courses.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {progress.enrolled_courses
              .filter((c: EnrolledCourse) => c.progress < 100)
              .slice(0, 3)
              .map((course: EnrolledCourse) => {
                const title = language === 'sw' ? course.title_sw : course.title_en;
                return (
                  <Card key={course.id} className="overflow-hidden">
                    {course.thumbnail_url && (
                      <div className="aspect-video relative bg-muted">
                        <img
                          src={course.thumbnail_url}
                          alt={title}
                          className="object-cover w-full h-full"
                        />
                      </div>
                    )}
                    <CardContent className="p-4">
                      {course.category && (
                        <Badge variant="secondary" className="mb-2 text-xs">
                          {course.category}
                        </Badge>
                      )}
                      <h3 className="font-semibold mb-3 line-clamp-1">{title}</h3>
                      <div className="mb-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-muted-foreground">
                            {course.completed_lessons}/{course.total_lessons} {t('lessons', 'masomo')}
                          </span>
                          <span>{Math.round(course.progress)}%</span>
                        </div>
                        <Progress value={course.progress} className="h-2" />
                      </div>
                      <Button asChild className="w-full" size="sm">
                        <Link href={`/courses/${course.slug}`}>
                          <Play className="mr-2 h-4 w-4" />
                          {t('Continue', 'Endelea')}
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground mb-4">
              {t(
                "You haven't enrolled in any courses yet",
                'Bado hujajisajili kwa kozi yoyote'
              )}
            </p>
            <Button asChild>
              <Link href="/courses">
                {t('Browse Courses', 'Tazama Kozi')}
              </Link>
            </Button>
          </Card>
        )}
      </section>

      {/* Completed Courses */}
      {progress?.enrolled_courses && progress.enrolled_courses.some((c: EnrolledCourse) => c.progress === 100) && (
        <section className="mb-8">
          <h2 className="text-xl font-bold mb-4">{t('Completed Courses', 'Kozi Zilizokamilika')}</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {progress.enrolled_courses
              .filter((c: EnrolledCourse) => c.progress === 100)
              .map((course: EnrolledCourse) => {
                const title = language === 'sw' ? course.title_sw : course.title_en;
                return (
                  <Card key={course.id}>
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                        <Award className="h-6 w-6 text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {t('Completed', 'Imekamilika')} ✓
                        </p>
                      </div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/courses/${course.slug}/certificate`}>
                          {t('Certificate', 'Cheti')}
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
          </div>
        </section>
      )}

      {/* Recommended Courses */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{t('Recommended for You', 'Tunapendekezwa Kwako')}</h2>
        </div>

        {recsLoading ? (
          <div className="grid md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <Skeleton className="aspect-video w-full" />
                <CardContent className="p-4 space-y-3">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : recommendations?.recommendations && recommendations.recommendations.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-4">
            {recommendations.recommendations.map((rec) => {
              const title = language === 'sw' ? rec.course.title_sw : rec.course.title_en;
              const description = language === 'sw' ? rec.course.description_sw : rec.course.description_en;
              return (
                <Card key={rec.course.id} className="overflow-hidden">
                  {rec.course.thumbnail_url && (
                    <div className="aspect-video relative bg-muted">
                      <img
                        src={rec.course.thumbnail_url}
                        alt={title}
                        className="object-cover w-full h-full"
                      />
                    </div>
                  )}
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      {rec.course.category && (
                        <Badge variant="secondary" className="text-xs">
                          {rec.course.category}
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-xs">
                        {Math.round(rec.match_score * 100)}% {t('match', 'linganisha')}
                      </Badge>
                    </div>
                    <h3 className="font-semibold mb-2 line-clamp-1">{title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {description}
                    </p>
                    <Button asChild variant="outline" className="w-full" size="sm">
                      <Link href={`/courses/${rec.course.slug}`}>
                        {t('View Course', 'Tazama Kozi')}
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground">
              {t('Complete your profile to get personalized recommendations', 'Kamilisha wasifu wako kupata mapendekezo maalum')}
            </p>
            <Button asChild variant="link">
              <Link href="/profile">{t('Update Profile', 'Sasisha Wasifu')}</Link>
            </Button>
          </Card>
        )}
      </section>

      {/* Nearby Facilities */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{t('Nearby Facilities', 'Vituo Karibu')}</h2>
          <Button variant="ghost" asChild className="text-sm">
            <Link href="/map">
              {t('View All', 'Ona Zote')}
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {facilitiesLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <Skeleton className="h-4 w-16 mb-2" />
                  <Skeleton className="h-6 w-full mb-3" />
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-4 w-20 mb-3" />
                  <Skeleton className="h-9 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : nearbyFacilities && nearbyFacilities.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {nearbyFacilities.map((facility) => {
              const typeLabel = FACILITY_TYPE_LABELS[facility.type];
              const label = language === 'sw' ? typeLabel?.sw : typeLabel?.en;
              return (
                <Card key={facility.id} className="overflow-hidden">
                  <CardContent className="p-4">
                    <Badge
                      variant="secondary"
                      className="mb-2 text-xs"
                      style={{ backgroundColor: `${typeLabel?.color}20`, color: typeLabel?.color }}
                    >
                      <span className="mr-1">{typeLabel?.icon}</span>
                      {label}
                    </Badge>
                    <h3 className="font-semibold mb-2 line-clamp-1">{facility.name}</h3>
                    {facility.ward && (
                      <div className="flex items-center text-sm text-muted-foreground mb-1">
                        <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                        <span className="truncate">{facility.ward}</span>
                      </div>
                    )}
                    {facility.distance_km !== undefined && (
                      <div className="flex items-center text-sm text-muted-foreground mb-3">
                        <Navigation className="h-3 w-3 mr-1 flex-shrink-0" />
                        <span>{facility.distance_km.toFixed(1)} km {t('away', 'mbali')}</span>
                      </div>
                    )}
                    <Button asChild variant="outline" className="w-full" size="sm">
                      <Link href={`/map?facility=${facility.id}`}>
                        <MapPin className="mr-2 h-4 w-4" />
                        {t('View on Map', 'Tazama Kwenye Ramani')}
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground">
              {t('No facilities found nearby', 'Hakuna vituo vilivyopatikana karibu')}
            </p>
            <Button asChild variant="link">
              <Link href="/map">{t('Explore Map', 'Chunguza Ramani')}</Link>
            </Button>
          </Card>
        )}
      </section>
    </div>
  );
}
