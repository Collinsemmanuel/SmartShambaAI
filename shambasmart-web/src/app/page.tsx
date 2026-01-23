'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BookOpen,
  Award,
  Globe,
  CheckCircle,
  MapPin,
  Warehouse,
  Users,
  Phone,
  Building2,
  Thermometer,
  Store,
  Stethoscope,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { CourseCard } from '@/components/course/course-card';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { coursesApi } from '@/lib/api/courses';
import { facilitiesApi } from '@/lib/api/facilities';

// Landing page images
const LANDING_IMAGES = {
  hero: '/images/landing/emmanuel-wambugu-TS_XRbta6yc-unsplash.jpg',
  map: '/images/landing/jonathan-kemper-seAuOkajqj0-unsplash.jpg',
  cooperatives: '/images/landing/annie-spratt-GaLzDCnA5EI-unsplash.jpg',
  extension: '/images/landing/sincerely-media-ZLrwY0pH0jg-unsplash.jpg',
  flocca: '/images/landing/artistic-frames-KOGkDMOkP0A-unsplash.jpg',
  courses: '/images/landing/lisa-marie-theck-ZRos7vON8iY-unsplash.jpg',
  cta: '/images/landing/michael-starkie-vn1H1PbNDkA-unsplash.jpg',
};

export default function HomePage() {
  const { language } = useSettingsStore();

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const { data: featuredData, isLoading: coursesLoading } = useQuery({
    queryKey: ['courses', 'featured'],
    queryFn: () => coursesApi.getFeatured(),
  });

  const { data: facilitiesData } = useQuery({
    queryKey: ['facilities', 'stats'],
    queryFn: () => facilitiesApi.getStats(),
  });

  const { data: cooperativesData } = useQuery({
    queryKey: ['cooperatives', 'featured'],
    queryFn: () => facilitiesApi.getCooperatives({ limit: 4 }),
  });

  const stats = facilitiesData?.data || {
    total: 50,
    by_type: {},
    by_sub_county: {},
    with_capacity: 0,
    average_rating: 4.2,
  };

  // Core platform features
  const platformFeatures = [
    {
      icon: MapPin,
      title: { en: 'Find Facilities', sw: 'Pata Vituo' },
      description: {
        en: 'Locate storage, markets, and services on interactive maps',
        sw: 'Pata uhifadhi, masoko, na huduma kwenye ramani shirikishi',
      },
      href: '/map',
      color: 'bg-blue-500',
    },
    {
      icon: BookOpen,
      title: { en: 'Free Courses', sw: 'Kozi za Bure' },
      description: {
        en: 'Learn smart farming techniques designed for Nakuru',
        sw: 'Jifunze mbinu za kilimo bora zilizobuniwa kwa Nakuru',
      },
      href: '/courses',
      color: 'bg-green-500',
    },
    {
      icon: Users,
      title: { en: 'Join Cooperatives', sw: 'Jiunge na Vyama' },
      description: {
        en: 'Connect with farmer groups for better market access',
        sw: 'Ungana na vikundi vya wakulima kwa soko bora',
      },
      href: '/map/cooperatives',
      color: 'bg-purple-500',
    },
    {
      icon: Phone,
      title: { en: 'Extension Officers', sw: 'Maafisa wa Ugani' },
      description: {
        en: 'Get expert advice from local agricultural officers',
        sw: 'Pata ushauri wa wataalamu wa kilimo wa hapa',
      },
      href: '/map/extension',
      color: 'bg-orange-500',
    },
  ];

  // Facility types for the map section
  const facilityTypes = [
    { icon: Thermometer, name: { en: 'Eco-Coolers', sw: 'Vibaridi vya Eco' }, type: 'eco_cooler', color: '#06B6D4' },
    { icon: Warehouse, name: { en: 'Aggregation Centers', sw: 'Vituo vya Ukusanyaji' }, type: 'aggregation_center', color: '#8B5CF6' },
    { icon: Store, name: { en: 'Markets', sw: 'Masoko' }, type: 'market_shed', color: '#F59E0B' },
    { icon: Stethoscope, name: { en: 'Vet Clinics', sw: 'Kliniki za Mifugo' }, type: 'veterinary_clinic', color: '#EF4444' },
  ];

  const benefits = [
    {
      icon: Globe,
      title: { en: 'Swahili & English', sw: 'Kiswahili na Kiingereza' },
      description: {
        en: 'Use the platform in your preferred language',
        sw: 'Tumia jukwaa kwa lugha unayoipenda',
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
    {
      icon: Building2,
      title: { en: 'FLLoCA Projects', sw: 'Miradi ya FLLoCA' },
      description: {
        en: 'Access county-funded agricultural projects',
        sw: 'Fikia miradi ya kilimo ya kaunti',
      },
    },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero Section - Updated */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src={LANDING_IMAGES.hero}
            alt="Kenyan farmer in field"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70" />
        </div>
        <div className="container px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-4 bg-white/20 text-white border-white/30">
              {t('Nakuru County Agricultural Platform', 'Jukwaa la Kilimo la Kaunti ya Nakuru')}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-white">
              {t('Your Complete Farming Partner', 'Mshirika Wako Kamili wa Kilimo')}
            </h1>
            <p className="text-lg md:text-xl text-white/80 mb-8 max-w-2xl mx-auto">
              {t(
                'Find storage facilities, connect with cooperatives, access free courses, and get expert advice - all in one platform designed for Nakuru farmers.',
                'Pata vituo vya kuhifadhi, ungana na vyama, fikia kozi za bure, na pata ushauri wa wataalamu - yote katika jukwaa moja lililobuniwa kwa wakulima wa Nakuru.'
              )}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="gap-2">
                <Link href="/map">
                  <MapPin className="h-5 w-5" />
                  {t('Explore Map', 'Chunguza Ramani')}
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="gap-2">
                <Link href="/courses">
                  <BookOpen className="h-5 w-5" />
                  {t('Browse Courses', 'Tazama Kozi')}
                </Link>
              </Button>
            </div>

            {/* Quick Stats */}
            <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20">
                <p className="text-3xl font-bold text-white">{stats.total}+</p>
                <p className="text-sm text-white/70">{t('Facilities', 'Vituo')}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20">
                <p className="text-3xl font-bold text-white">{cooperativesData?.data?.length || 15}+</p>
                <p className="text-sm text-white/70">{t('Cooperatives', 'Vyama')}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20">
                <p className="text-3xl font-bold text-white">11</p>
                <p className="text-sm text-white/70">{t('Sub-Counties', 'Kaunti Ndogo')}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-lg p-4 border border-white/20">
                <p className="text-3xl font-bold text-white">100%</p>
                <p className="text-sm text-white/70">{t('Free Access', 'Ufikiaji wa Bure')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features Section */}
      <section className="py-12 md:py-16">
        <div className="container px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">
              {t('Everything You Need in One Place', 'Kila Kitu Unachohitaji Mahali Pamoja')}
            </h2>
            <p className="text-muted-foreground">
              {t('Access all agricultural services for Nakuru County', 'Fikia huduma zote za kilimo za Kaunti ya Nakuru')}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {platformFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Link key={index} href={feature.href}>
                  <Card className="h-full hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer group">
                    <CardContent className="pt-6">
                      <div className={`rounded-full ${feature.color} p-3 w-fit mb-4 group-hover:scale-110 transition-transform`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">
                        {feature.title[language]}
                      </h3>
                      <p className="text-sm text-muted-foreground">{feature.description[language]}</p>
                      <div className="mt-4 flex items-center text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                        {t('Explore', 'Chunguza')}
                        <ArrowRight className="ml-1 h-4 w-4" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Map Preview Section */}
      <section className="py-12 md:py-16 bg-gradient-to-r from-blue-50 to-green-50">
        <div className="container px-4">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <Badge variant="outline" className="mb-4">
                {t('Interactive Map', 'Ramani Shirikishi')}
              </Badge>
              <h2 className="text-2xl md:text-3xl font-bold mb-4">
                {t('Find Agricultural Facilities Near You', 'Pata Vituo vya Kilimo Karibu Nawe')}
              </h2>
              <p className="text-muted-foreground mb-6">
                {t(
                  'Discover eco-coolers for preserving your harvest, aggregation centers for collective marketing, veterinary clinics, agrovets, and more - all mapped across Nakuru County.',
                  'Gundua vibaridi vya eco kwa kuhifadhi mavuno yako, vituo vya ukusanyaji kwa masoko ya pamoja, kliniki za mifugo, duka za kilimo, na zaidi - yote yameonyeshwa kwenye ramani ya Kaunti ya Nakuru.'
                )}
              </p>

              {/* Facility Type Pills */}
              <div className="flex flex-wrap gap-2 mb-6">
                {facilityTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <Badge
                      key={type.type}
                      variant="secondary"
                      className="px-3 py-1.5 gap-1.5"
                      style={{ backgroundColor: `${type.color}20`, borderColor: type.color }}
                    >
                      <Icon className="h-3.5 w-3.5" style={{ color: type.color }} />
                      <span>{type.name[language]}</span>
                    </Badge>
                  );
                })}
              </div>

              <Button asChild size="lg" className="gap-2">
                <Link href="/map">
                  <MapPin className="h-5 w-5" />
                  {t('Open Full Map', 'Fungua Ramani Kamili')}
                </Link>
              </Button>
            </div>

            {/* Map Preview Card */}
            <div className="relative">
              <Card className="overflow-hidden shadow-xl group cursor-pointer" onClick={() => window.location.href = '/map'}>
                <div className="aspect-[4/3] relative">
                  <Image
                    src={LANDING_IMAGES.map}
                    alt="Agricultural map of Nakuru"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  {/* Overlay content */}
                  <div className="absolute inset-0 flex items-end p-6">
                    <div className="text-white">
                      <p className="font-bold text-xl">{t('Nakuru County', 'Kaunti ya Nakuru')}</p>
                      <p className="text-sm text-white/80">
                        {t('Click to explore facilities', 'Bonyeza kuchunguza vituo')}
                      </p>
                    </div>
                  </div>
                  {/* Floating facility indicators */}
                  <div className="absolute top-8 left-12 bg-white rounded-full p-2 shadow-lg animate-bounce">
                    <Thermometer className="h-5 w-5 text-cyan-500" />
                  </div>
                  <div className="absolute top-16 right-16 bg-white rounded-full p-2 shadow-lg animate-bounce delay-100">
                    <Warehouse className="h-5 w-5 text-purple-500" />
                  </div>
                  <div className="absolute bottom-20 left-20 bg-white rounded-full p-2 shadow-lg animate-bounce delay-200">
                    <Store className="h-5 w-5 text-amber-500" />
                  </div>
                  <div className="absolute bottom-12 right-12 bg-white rounded-full p-2 shadow-lg animate-bounce delay-300">
                    <Stethoscope className="h-5 w-5 text-red-500" />
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Links to Key Services */}
      <section className="py-12 md:py-16">
        <div className="container px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Cooperatives Card */}
            <Link href="/map/cooperatives">
              <Card className="h-full hover:shadow-lg transition-all group cursor-pointer overflow-hidden">
                <div className="relative h-40">
                  <Image
                    src={LANDING_IMAGES.cooperatives}
                    alt="Farmer cooperatives"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-purple-900/80 to-purple-900/20" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <div className="flex items-center gap-2 mb-1">
                      <Users className="h-5 w-5" />
                      <h3 className="font-semibold">{t('Farmer Cooperatives', 'Vyama vya Wakulima')}</h3>
                    </div>
                    <p className="text-sm text-white/80">
                      {cooperativesData?.data?.length || 15}+ {t('active groups', 'vikundi hai')}
                    </p>
                  </div>
                </div>
                <CardContent className="pt-4">
                  <p className="text-sm text-muted-foreground mb-4">
                    {t(
                      'Join a cooperative to access better markets, bulk inputs, and shared resources.',
                      'Jiunge na chama kupata masoko bora, pembejeo za pamoja, na rasilimali za kushiriki.'
                    )}
                  </p>
                  <div className="flex items-center text-sm font-medium text-purple-600 group-hover:gap-2 transition-all">
                    {t('Find Cooperatives', 'Pata Vyama')}
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* Extension Officers Card */}
            <Link href="/map/extension">
              <Card className="h-full hover:shadow-lg transition-all group cursor-pointer overflow-hidden">
                <div className="relative h-40">
                  <Image
                    src={LANDING_IMAGES.extension}
                    alt="Extension officers"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-orange-900/80 to-orange-900/20" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <div className="flex items-center gap-2 mb-1">
                      <Phone className="h-5 w-5" />
                      <h3 className="font-semibold">{t('Extension Officers', 'Maafisa wa Ugani')}</h3>
                    </div>
                    <p className="text-sm text-white/80">
                      {t('Expert advice', 'Ushauri wa wataalamu')}
                    </p>
                  </div>
                </div>
                <CardContent className="pt-4">
                  <p className="text-sm text-muted-foreground mb-4">
                    {t(
                      'Connect with local agricultural extension officers for expert guidance.',
                      'Wasiliana na maafisa wa ugani wa kilimo wa hapa kwa mwongozo wa kitaalamu.'
                    )}
                  </p>
                  <div className="flex items-center text-sm font-medium text-orange-600 group-hover:gap-2 transition-all">
                    {t('Contact Officers', 'Wasiliana na Maafisa')}
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* FLLoCA Projects Card */}
            <Link href="/map/flocca">
              <Card className="h-full hover:shadow-lg transition-all group cursor-pointer overflow-hidden">
                <div className="relative h-40">
                  <Image
                    src={LANDING_IMAGES.flocca}
                    alt="FLLoCA projects"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-green-900/80 to-green-900/20" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <div className="flex items-center gap-2 mb-1">
                      <Building2 className="h-5 w-5" />
                      <h3 className="font-semibold">{t('FLLoCA Projects', 'Miradi ya FLLoCA')}</h3>
                    </div>
                    <p className="text-sm text-white/80">
                      {t('County initiatives', 'Mipango ya kaunti')}
                    </p>
                  </div>
                </div>
                <CardContent className="pt-4">
                  <p className="text-sm text-muted-foreground mb-4">
                    {t(
                      'Explore county-funded agricultural development projects in your area.',
                      'Chunguza miradi ya maendeleo ya kilimo inayofadhiliwa na kaunti katika eneo lako.'
                    )}
                  </p>
                  <div className="flex items-center text-sm font-medium text-green-600 group-hover:gap-2 transition-all">
                    {t('View Projects', 'Tazama Miradi')}
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Courses Section */}
      <section className="py-12 md:py-16 bg-muted/30">
        <div className="container px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">
                {t('Free Learning Courses', 'Kozi za Kujifunza za Bure')}
              </h2>
              <p className="text-muted-foreground mt-1">
                {t('Improve your farming skills with these courses', 'Boresha ujuzi wako wa kilimo na kozi hizi')}
              </p>
            </div>
            <Button variant="ghost" asChild className="hidden sm:flex">
              <Link href="/courses">
                {t('View All', 'Ona Zote')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          {coursesLoading ? (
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
      <section className="py-12 md:py-16">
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

      {/* CTA Section */}
      <section className="py-12 md:py-16 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src={LANDING_IMAGES.cta}
            alt="Farming landscape"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-green-900/90 to-blue-900/90" />
        </div>
        <div className="container px-4 text-center relative z-10 text-white">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            {t('Start Your Agricultural Journey Today', 'Anza Safari Yako ya Kilimo Leo')}
          </h2>
          <p className="text-white/80 mb-8 max-w-2xl mx-auto">
            {t(
              'Join thousands of Nakuru farmers using ShambaSmart to find facilities, learn new skills, and connect with the agricultural community.',
              'Jiunge na maelfu ya wakulima wa Nakuru wanaotumia ShambaSmart kupata vituo, kujifunza ujuzi mpya, na kuungana na jamii ya kilimo.'
            )}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" asChild className="gap-2">
              <Link href="/register">
                {t('Create Free Account', 'Fungua Akaunti ya Bure')}
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="bg-transparent border-white text-white hover:bg-white/10 gap-2">
              <Link href="/map">
                <MapPin className="h-5 w-5" />
                {t('Explore Without Account', 'Chunguza Bila Akaunti')}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
