'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CourseCard } from '@/components/course/course-card';
import { NoCoursesFound } from '@/components/common/empty-state';
import { ResourcesSection } from '@/components/resources/resources-section';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { coursesApi, Course } from '@/lib/api/courses';

const categories = [
  { value: 'all', label: { en: 'All Categories', sw: 'Kategoria Zote' } },
  { value: 'crops', label: { en: 'Crop Farming', sw: 'Kilimo cha Mazao' } },
  { value: 'livestock', label: { en: 'Livestock', sw: 'Mifugo' } },
  { value: 'agribusiness', label: { en: 'Agribusiness', sw: 'Biashara ya Kilimo' } },
  { value: 'technology', label: { en: 'Ag Technology', sw: 'Teknolojia ya Kilimo' } },
];

const levels = [
  { value: 'all', label: { en: 'All Levels', sw: 'Viwango Vyote' } },
  { value: 'beginner', label: { en: 'Beginner', sw: 'Mwanzo' } },
  { value: 'intermediate', label: { en: 'Intermediate', sw: 'Kati' } },
  { value: 'advanced', label: { en: 'Advanced', sw: 'Juu' } },
];

export default function CoursesPage() {
  const { language } = useSettingsStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const { data, isLoading, error } = useQuery({
    queryKey: ['courses'],
    queryFn: () => coursesApi.getAll(),
  });

  const courses = data || [];

  // Filter courses
  const filteredCourses = courses.filter((course: Course) => {
    const matchesSearch =
      searchQuery === '' ||
      course.title_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.title_sw?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description_en?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description_sw?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'all' || course.category === selectedCategory;

    const matchesLevel =
      selectedLevel === 'all' || course.level === selectedLevel;

    return matchesSearch && matchesCategory && matchesLevel;
  });

  const activeFilters = [
    selectedCategory !== 'all' && categories.find(c => c.value === selectedCategory),
    selectedLevel !== 'all' && levels.find(l => l.value === selectedLevel),
  ].filter(Boolean);

  const clearFilters = () => {
    setSelectedCategory('all');
    setSelectedLevel('all');
    setSearchQuery('');
  };

  return (
    <div className="container py-8 px-4">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          {t('All Courses', 'Kozi Zote')}
        </h1>
        <p className="text-muted-foreground">
          {t(
            'Free agricultural courses designed for Nakuru farmers',
            'Kozi za kilimo za bure zilizobuniwa kwa wakulima wa Nakuru'
          )}
        </p>
      </div>

      {/* Search and Filter Bar */}
      <div className="mb-6 space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('Search courses...', 'Tafuta kozi...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden"
          >
            <Filter className="h-4 w-4" />
          </Button>
        </div>

        {/* Desktop Filters */}
        <div className="hidden md:flex gap-4">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label[language]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedLevel} onValueChange={setSelectedLevel}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {levels.map((level) => (
                <SelectItem key={level.value} value={level.value}>
                  {level.label[language]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {activeFilters.length > 0 && (
            <Button variant="ghost" onClick={clearFilters} className="text-muted-foreground">
              <X className="h-4 w-4 mr-1" />
              {t('Clear filters', 'Ondoa vichujio')}
            </Button>
          )}
        </div>

        {/* Mobile Filters */}
        {showFilters && (
          <div className="md:hidden space-y-3 p-4 bg-muted/50 rounded-lg">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label[language]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedLevel} onValueChange={setSelectedLevel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {levels.map((level) => (
                  <SelectItem key={level.value} value={level.value}>
                    {level.label[language]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {activeFilters.length > 0 && (
              <Button variant="outline" onClick={clearFilters} className="w-full">
                <X className="h-4 w-4 mr-1" />
                {t('Clear filters', 'Ondoa vichujio')}
              </Button>
            )}
          </div>
        )}

        {/* Active Filter Tags */}
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {activeFilters.map((filter) => {
              if (!filter) return null;
              return (
                <Badge key={filter.value} variant="secondary" className="px-3 py-1">
                  {filter.label[language]}
                </Badge>
              );
            })}
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="mb-4 text-sm text-muted-foreground">
        {isLoading ? (
          <Skeleton className="h-4 w-32" />
        ) : (
          <span>
            {filteredCourses.length} {t('courses found', 'kozi zimepatikana')}
          </span>
        )}
      </div>

      {/* Course Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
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
      ) : error ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">
            {t('Failed to load courses. Please try again.', 'Imeshindikana kupakia kozi. Tafadhali jaribu tena.')}
          </p>
          <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
            {t('Retry', 'Jaribu Tena')}
          </Button>
        </Card>
      ) : filteredCourses.length === 0 ? (
        <NoCoursesFound onReset={clearFilters} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course: Course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}

      {/* Nakuru Resources Section */}
      <ResourcesSection
        title={{
          en: 'Nakuru Agricultural Resources',
          sw: 'Rasilimali za Kilimo za Nakuru',
        }}
        subtitle={{
          en: 'Connect with extension offices, research stations, and training centers for additional support',
          sw: 'Ungana na ofisi za ugani, vituo vya utafiti, na vituo vya mafunzo kwa msaada zaidi',
        }}
        filterTypes={['extension_office', 'research_station', 'university', 'training_center']}
        limit={6}
        showFilters={true}
        className="mt-16 bg-muted/30 rounded-xl"
      />
    </div>
  );
}
