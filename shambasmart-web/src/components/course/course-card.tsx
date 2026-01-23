'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Clock, BookOpen, Users } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { Course } from '@/lib/api/courses';
import { cn } from '@/lib/utils';

interface CourseCardProps {
  course: Course;
  featured?: boolean;
}

const levelColors = {
  beginner: 'bg-green-100 text-green-800',
  intermediate: 'bg-yellow-100 text-yellow-800',
  advanced: 'bg-red-100 text-red-800',
};

const levelLabels = {
  beginner: { en: 'Beginner', sw: 'Mwanzo' },
  intermediate: { en: 'Intermediate', sw: 'Wastani' },
  advanced: { en: 'Advanced', sw: 'Juu' },
};

// Emoji mapping for course categories
const categoryEmojis: Record<string, string> = {
  crop_production: '🌾',
  maize: '🌽',
  potato: '🥔',
  livestock: '🐄',
  dairy: '🥛',
  poultry: '🐔',
  pest_management: '🐛',
  climate_smart: '🌍',
  agribusiness: '💼',
  default: '📚',
};

export function CourseCard({ course, featured = false }: CourseCardProps) {
  const { language } = useSettingsStore();

  const t = (en: string, sw?: string) => (language === 'sw' && sw ? sw : en);

  const title = language === 'sw' && course.title_sw ? course.title_sw : course.title_en;
  const description =
    language === 'sw' && course.description_sw ? course.description_sw : course.description_en;

  // Get emoji based on tags
  const emoji =
    course.tags?.find((tag) => categoryEmojis[tag])
      ? categoryEmojis[course.tags.find((tag) => categoryEmojis[tag])!]
      : categoryEmojis.default;

  return (
    <Card className={cn('h-full flex flex-col overflow-hidden transition-shadow hover:shadow-lg', featured && 'ring-2 ring-primary')}>
      {/* Thumbnail */}
      <div className="relative aspect-video bg-muted flex items-center justify-center">
        {course.thumbnail_url ? (
          <Image
            src={course.thumbnail_url}
            alt={title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <span className="text-6xl">{emoji}</span>
        )}
        {featured && (
          <Badge className="absolute top-2 right-2 bg-primary">
            {t('Featured', 'Iliyoangaziwa')}
          </Badge>
        )}
      </div>

      <CardContent className="flex-1 p-4">
        {/* Level badge */}
        <Badge variant="secondary" className={cn('mb-2', levelColors[course.level])}>
          {levelLabels[course.level][language]}
        </Badge>

        {/* Title */}
        <h3 className="font-semibold text-lg mb-2 line-clamp-2">{title}</h3>

        {/* Description */}
        {description && (
          <p className="text-muted-foreground text-sm line-clamp-2 mb-3">{description}</p>
        )}

        {/* Meta info */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {course.estimated_hours && (
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {course.estimated_hours}h
            </span>
          )}
          {course.modules && (
            <span className="flex items-center gap-1">
              <BookOpen className="h-4 w-4" />
              {course.modules.length} {t('modules', 'moduli')}
            </span>
          )}
          {course.enrollment_count !== undefined && course.enrollment_count > 0 && (
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {course.enrollment_count}
            </span>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button className="w-full" asChild>
          <Link href={`/courses/${course.slug}`}>{t('View Course', 'Angalia Kozi')}</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
