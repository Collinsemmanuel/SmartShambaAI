'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BookOpen, Award, Globe, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { CourseCard } from '@/components/course/course-card';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { coursesApi } from '@/lib/api/courses';

export default function HomePage() {
  const { language } = useSettingsStore();

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const { data: featuredData, isLoading } = useQuery({
    queryKey: ['courses', 'featured'],
    queryFn: () => coursesApi.getFeatured(),
  });

  const benefits = [
    {
      icon: BookOpen,
      title: { en: 'Free Courses', sw: 'Kozi za Bure' },
      description: {
        en: 'All courses are completely free for Nakuru farmers',
        sw: 'Kozi zote ni bure kabisa kwa wakulima wa Nakuru',
      },
    },
    {
      icon: Globe,
      title: { en: 'Swahili & English', sw: 'Kiswahili na Kiingereza' },
      description: {
        en: 'Learn in your preferred language',
        sw: 'Jifunze kwa lugha unayoipenda',
      },
    },
    {
      icon: Award,
      title: { en: 'Get Certified', sw: 'Pata Cheti' },
      description: {
        en: 'Earn certificates upon course completion',
        sw: 'Pata vyeti baada ya kumaliza kozi',
      },
    },
    {
      icon: CheckCircle,
      title: { en: 'Nakuru-Specific', sw: 'Maalum kwa Nakuru' },
      description: {
        en: 'Content designed for local conditions',
        sw: 'Maudhui yaliyoundwa kwa hali za hapa',
      },
    },
  ];

  const institutions = [
    { name: 'Egerton University', location: 'Njoro' },
    { name: 'Nakuru ATC', location: 'Nakuru Town' },
    { name: 'KALRO Njoro', location: 'Njoro' },
    { name: 'Baraka College', location: 'Molo' },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-green-50 to-background py-16 md:py-24">
        <div className="container px-4">
          <div className="max-w-3xl mx-auto text-center">
            <span className="text-6xl mb-4 block">🌱</span>
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
              {t('Learn Smart Farming', 'Jifunze Kilimo Bora')}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              {t(
                'Free agricultural courses designed for Nakuru County farmers. Start learning today!',
                'Kozi za kilimo za bure zilizobuniwa kwa wakulima wa Kaunti ya Nakuru. Anza kujifunza leo!'
              )}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/courses">
                  {t('Start Learning', 'Anza Kujifunza')}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/courses">{t('Browse Courses', 'Tazama Kozi')}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="py-12 md:py-16">
        <div className="container px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">
                {t('Featured Bootcamp Courses', 'Kozi Kuu za Bootcamp')}
              </h2>
              <p className="text-muted-foreground mt-1">
                {t('Start with these popular courses', 'Anza na kozi hizi maarufu')}
              </p>
            </div>
            <Button variant="ghost" asChild className="hidden sm:flex">
              <Link href="/courses">
                {t('View All', 'Ona Zote')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <Skeleton className="aspect-video w-full" />
                  <CardContent className="p-4 space-y-3">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredData?.featured?.slice(0, 3).map((course) => (
                <CourseCard key={course.id} course={course} featured />
              ))}
            </div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <Button variant="outline" asChild>
              <Link href="/courses">
                {t('View All Courses', 'Ona Kozi Zote')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 md:py-16 bg-muted/30">
        <div className="container px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">
            {t('Why ShambaSmart?', 'Kwa Nini ShambaSmart?')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <Card key={index} className="text-center">
                  <CardContent className="pt-6">
                    <div className="rounded-full bg-primary/10 p-3 w-fit mx-auto mb-4">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-2">{benefit.title[language]}</h3>
                    <p className="text-sm text-muted-foreground">{benefit.description[language]}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Institutions Section */}
      <section className="py-12 md:py-16">
        <div className="container px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-2">
            {t('Learn More at Nakuru Institutions', 'Jifunze Zaidi Katika Taasisi za Nakuru')}
          </h2>
          <p className="text-muted-foreground text-center mb-8">
            {t(
              'Continue your learning journey at these local institutions',
              'Endelea safari yako ya kujifunza katika taasisi hizi za hapa'
            )}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {institutions.map((inst) => (
              <Card key={inst.name} className="text-center hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <span className="text-3xl mb-2 block">🏫</span>
                  <h3 className="font-medium text-sm">{inst.name}</h3>
                  <p className="text-xs text-muted-foreground">{inst.location}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center mt-6">
            <Button variant="outline" asChild>
              <Link href="/institutions">{t('View All Institutions', 'Ona Taasisi Zote')}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-16 bg-primary text-primary-foreground">
        <div className="container px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            {t('Ready to Start Learning?', 'Uko Tayari Kuanza Kujifunza?')}
          </h2>
          <p className="text-primary-foreground/80 mb-6 max-w-xl mx-auto">
            {t(
              'Join thousands of Nakuru farmers improving their skills with ShambaSmart courses.',
              'Jiunge na maelfu ya wakulima wa Nakuru wanaoboresha ujuzi wao na kozi za ShambaSmart.'
            )}
          </p>
          <Button size="lg" variant="secondary" asChild>
            <Link href="/register">
              {t('Create Free Account', 'Fungua Akaunti ya Bure')}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
