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
  Sprout,
  TrendingUp,
  Shield,
  Heart,
  Leaf,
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

  // Hero stats data
  const heroStats = [
    {
      value: `${stats.total}+`,
      label: { en: 'Storage Facilities', sw: 'Vituo vya Uhifadhi' },
      icon: Warehouse,
    },
    {
      value: `${cooperativesData?.data?.length || 15}+`,
      label: { en: 'Cooperatives', sw: 'Vyama vya Ushirika' },
      icon: Users,
    },
    {
      value: '11',
      label: { en: 'Sub-Counties', sw: 'Kaunti Ndogo' },
      icon: MapPin,
    },
    {
      value: '100%',
      label: { en: 'Free Access', sw: 'Ufikiaji wa Bure' },
      icon: Heart,
    },
  ];

  // Core platform features - 4 column grid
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
      {/* Hero Section - Full Screen */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src={LANDING_IMAGES.hero}
            alt="Kenyan farmer in field"
            fill
            className="object-cover"
            priority
          />
          {/* Gradient overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/70" />
        </div>

        {/* Hero Content */}
        <div className="container px-4 relative z-10 flex flex-col items-center justify-center">
          <div className="max-w-4xl mx-auto text-center">
            {/* Platform Badge */}
            <Badge
              variant="secondary"
              className="mb-6 px-4 py-2 text-sm bg-white/15 text-white border border-white/25 backdrop-blur-sm"
            >
              <Sprout className="h-4 w-4 mr-2" />
              {t('Nakuru County Agricultural Platform', 'Jukwaa la Kilimo la Kaunti ya Nakuru')}
            </Badge>

            {/* Policy Alignment Badge */}
            <Link href="/policy" className="mb-4 inline-block">
              <Badge
                variant="outline"
                className="px-4 py-2 text-sm bg-green-500/20 text-green-100 border border-green-400/40 backdrop-blur-sm hover:bg-green-500/30 transition-colors cursor-pointer"
              >
                <Leaf className="h-4 w-4 mr-2" />
                {t('Aligned with Nakuru Agroecology Policy 2025', 'Imepatanishwa na Sera ya Kilimo Endelevu ya Nakuru 2025')}
              </Badge>
            </Link>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 text-white leading-tight">
              {t(
                'Empowering Nakuru Farmers to Thrive',
                'Kuwawezesha Wakulima wa Nakuru Kufanikiwa'
              )}
            </h1>

            {/* Subheadline with Impact Messaging */}
            <p className="text-lg sm:text-xl md:text-2xl text-white/90 mb-4 max-w-3xl mx-auto leading-relaxed">
              {t(
                'Transform your harvest, connect with markets, and build a prosperous future',
                'Badilisha mavuno yako, ungana na masoko, na jenga mustakabali wenye mafanikio'
              )}
            </p>

            {/* Supporting text - impact stats */}
            <p className="text-base md:text-lg text-white/70 mb-10 max-w-2xl mx-auto">
              {t(
                'Farmers lose up to 40% of their crops to post-harvest losses. ShambaSmart helps you find storage, join cooperatives, and access expert knowledge - all for free.',
                'Wakulima hupoteza hadi 40% ya mazao yao baada ya kuvuna. ShambaSmart inakusaidia kupata uhifadhi, kujiunga na vyama, na kupata ujuzi wa wataalamu - yote bila malipo.'
              )}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Button
                size="lg"
                asChild
                className="gap-2 h-12 px-8 text-base font-semibold shadow-lg hover:shadow-xl transition-shadow"
              >
                <Link href="/map">
                  <MapPin className="h-5 w-5" />
                  {t('Explore Map', 'Chunguza Ramani')}
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="gap-2 h-12 px-8 text-base font-semibold bg-white/10 border-white/30 text-white hover:bg-white/20 hover:border-white/40 backdrop-blur-sm"
              >
                <Link href="/courses">
                  <BookOpen className="h-5 w-5" />
                  {t('Start Learning', 'Anza Kujifunza')}
                </Link>
              </Button>
            </div>

            {/* Stats Cards - Glass Morphism */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl mx-auto">
              {heroStats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={index}
                    className="bg-white/10 backdrop-blur-md rounded-xl p-4 md:p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 group"
                  >
                    <Icon className="h-6 w-6 text-white/70 mb-2 mx-auto group-hover:text-white transition-colors" />
                    <p className="text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-1">
                      {stat.value}
                    </p>
                    <p className="text-xs md:text-sm text-white/70 group-hover:text-white/90 transition-colors">
                      {stat.label[language]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <div className="w-6 h-10 rounded-full border-2 border-white/30 flex justify-center pt-2">
              <div className="w-1.5 h-3 bg-white/50 rounded-full animate-pulse" />
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features Section */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container px-4">
          <div className="text-center mb-12 md:mb-16">
            <Badge variant="outline" className="mb-4">
              {t('Our Services', 'Huduma Zetu')}
            </Badge>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              {t('Everything You Need in One Place', 'Kila Kitu Unachohitaji Mahali Pamoja')}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t(
                'Access all agricultural services designed specifically for Nakuru County farmers',
                'Fikia huduma zote za kilimo zilizobuniwa mahususi kwa wakulima wa Kaunti ya Nakuru'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {platformFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Link key={index} href={feature.href}>
                  <Card className="h-full hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer group border-2 hover:border-primary/20">
                    <CardContent className="p-6 md:p-8 text-center">
                      <div className={`rounded-2xl ${feature.color} p-4 w-fit mx-auto mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                        <Icon className="h-8 w-8 text-white" />
                      </div>
                      <h3 className="font-bold text-lg md:text-xl mb-3 group-hover:text-primary transition-colors">
                        {feature.title[language]}
                      </h3>
                      <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
                        {feature.description[language]}
                      </p>
                      <div className="mt-6 flex items-center justify-center text-sm font-semibold text-primary opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                        {t('Explore', 'Chunguza')}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Value Proposition Section */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant="outline" className="mb-4">
                {t('Why ShambaSmart?', 'Kwa Nini ShambaSmart?')}
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                {t(
                  'Reduce Losses, Increase Profits',
                  'Punguza Hasara, Ongeza Faida'
                )}
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                {t(
                  'Post-harvest losses cost Nakuru farmers millions every year. Our platform connects you with storage facilities, market information, and expert guidance to protect your harvest and maximize your earnings.',
                  'Hasara baada ya mavuno inagharimu wakulima wa Nakuru mamilioni kila mwaka. Jukwaa letu linakuunganisha na vituo vya uhifadhi, habari za masoko, na mwongozo wa wataalamu kulinda mavuno yako na kuongeza mapato yako.'
                )}
              </p>

              <div className="space-y-4">
                {[
                  {
                    icon: Shield,
                    text: t('Find nearby eco-coolers to preserve your produce', 'Pata vibaridi vya eco karibu nawe kuhifadhi mazao yako')
                  },
                  {
                    icon: TrendingUp,
                    text: t('Connect with cooperatives for better market prices', 'Ungana na vyama kupata bei bora zaidi sokoni')
                  },
                  {
                    icon: BookOpen,
                    text: t('Learn best practices from certified courses', 'Jifunze mbinu bora kutoka kozi zilizoidhinishwa')
                  },
                ].map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <div key={index} className="flex items-start gap-4">
                      <div className="rounded-full bg-primary/10 p-2 mt-1">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <p className="text-foreground">{item.text}</p>
                    </div>
                  );
                })}
              </div>

              <Button asChild size="lg" className="mt-8 gap-2">
                <Link href="/register">
                  {t('Get Started Free', 'Anza Bila Malipo')}
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>

            {/* Interactive Map Preview Card */}
            <div className="relative">
              <Card className="overflow-hidden shadow-2xl group cursor-pointer" onClick={() => window.location.href = '/map'}>
                <div className="aspect-[4/3] relative">
                  <Image
                    src={LANDING_IMAGES.map}
                    alt="Agricultural map of Nakuru"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />

                  {/* Overlay content */}
                  <div className="absolute inset-0 flex flex-col justify-end p-6">
                    <div className="text-white">
                      <p className="font-bold text-2xl mb-2">{t('Interactive Map', 'Ramani Shirikishi')}</p>
                      <p className="text-sm text-white/80 mb-4">
                        {t('Click to explore all facilities across Nakuru County', 'Bonyeza kuchunguza vituo vyote katika Kaunti ya Nakuru')}
                      </p>

                      {/* Facility Type Pills */}
                      <div className="flex flex-wrap gap-2">
                        {facilityTypes.slice(0, 3).map((type) => {
                          const Icon = type.icon;
                          return (
                            <Badge
                              key={type.type}
                              variant="secondary"
                              className="px-2 py-1 gap-1 bg-white/20 border-white/30 text-white text-xs"
                            >
                              <Icon className="h-3 w-3" />
                              <span>{type.name[language]}</span>
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Floating facility indicators */}
                  <div className="absolute top-8 left-12 bg-white rounded-full p-2 shadow-lg animate-bounce">
                    <Thermometer className="h-5 w-5 text-cyan-500" />
                  </div>
                  <div className="absolute top-16 right-16 bg-white rounded-full p-2 shadow-lg animate-bounce delay-100">
                    <Warehouse className="h-5 w-5 text-purple-500" />
                  </div>
                  <div className="absolute bottom-24 left-20 bg-white rounded-full p-2 shadow-lg animate-bounce delay-200">
                    <Store className="h-5 w-5 text-amber-500" />
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Links to Key Services */}
      <section className="py-16 md:py-24">
        <div className="container px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {t('Connect with Your Community', 'Ungana na Jamii Yako')}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t(
                'Join cooperatives, access expert advice, and explore county agricultural projects',
                'Jiunge na vyama, pata ushauri wa wataalamu, na chunguza miradi ya kilimo ya kaunti'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {/* Cooperatives Card */}
            <Link href="/map/cooperatives">
              <Card className="h-full hover:shadow-xl transition-all duration-300 group cursor-pointer overflow-hidden hover:-translate-y-1">
                <div className="relative h-48">
                  <Image
                    src={LANDING_IMAGES.cooperatives}
                    alt="Farmer cooperatives"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <div className="flex items-center gap-2 mb-1">
                      <Users className="h-5 w-5" />
                      <h3 className="font-bold text-lg">{t('Farmer Cooperatives', 'Vyama vya Wakulima')}</h3>
                    </div>
                    <p className="text-sm text-white/80">
                      {cooperativesData?.data?.length || 15}+ {t('active groups', 'vikundi hai')}
                    </p>
                  </div>
                </div>
                <CardContent className="p-6">
                  <p className="text-muted-foreground mb-4">
                    {t(
                      'Join a cooperative to access better markets, bulk inputs, and shared resources.',
                      'Jiunge na chama kupata masoko bora, pembejeo za pamoja, na rasilimali za kushiriki.'
                    )}
                  </p>
                  <div className="flex items-center text-sm font-semibold text-purple-600 group-hover:gap-2 transition-all">
                    {t('Find Cooperatives', 'Pata Vyama')}
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* Extension Officers Card */}
            <Link href="/map/extension">
              <Card className="h-full hover:shadow-xl transition-all duration-300 group cursor-pointer overflow-hidden hover:-translate-y-1">
                <div className="relative h-48">
                  <Image
                    src={LANDING_IMAGES.extension}
                    alt="Extension officers"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <div className="flex items-center gap-2 mb-1">
                      <Phone className="h-5 w-5" />
                      <h3 className="font-bold text-lg">{t('Extension Officers', 'Maafisa wa Ugani')}</h3>
                    </div>
                    <p className="text-sm text-white/80">
                      {t('Expert advice', 'Ushauri wa wataalamu')}
                    </p>
                  </div>
                </div>
                <CardContent className="p-6">
                  <p className="text-muted-foreground mb-4">
                    {t(
                      'Connect with local agricultural extension officers for expert guidance.',
                      'Wasiliana na maafisa wa ugani wa kilimo wa hapa kwa mwongozo wa kitaalamu.'
                    )}
                  </p>
                  <div className="flex items-center text-sm font-semibold text-orange-600 group-hover:gap-2 transition-all">
                    {t('Contact Officers', 'Wasiliana na Maafisa')}
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>

            {/* FLLoCA Projects Card */}
            <Link href="/map/flocca">
              <Card className="h-full hover:shadow-xl transition-all duration-300 group cursor-pointer overflow-hidden hover:-translate-y-1">
                <div className="relative h-48">
                  <Image
                    src={LANDING_IMAGES.flocca}
                    alt="FLLoCA projects"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent" />
                  <div className="absolute bottom-4 left-4 text-white">
                    <div className="flex items-center gap-2 mb-1">
                      <Building2 className="h-5 w-5" />
                      <h3 className="font-bold text-lg">{t('FLLoCA Projects', 'Miradi ya FLLoCA')}</h3>
                    </div>
                    <p className="text-sm text-white/80">
                      {t('County initiatives', 'Mipango ya kaunti')}
                    </p>
                  </div>
                </div>
                <CardContent className="p-6">
                  <p className="text-muted-foreground mb-4">
                    {t(
                      'Explore county-funded agricultural development projects in your area.',
                      'Chunguza miradi ya maendeleo ya kilimo inayofadhiliwa na kaunti katika eneo lako.'
                    )}
                  </p>
                  <div className="flex items-center text-sm font-semibold text-green-600 group-hover:gap-2 transition-all">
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
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <Badge variant="outline" className="mb-4">
                {t('Free Education', 'Elimu ya Bure')}
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">
                {t('Learn Smart Farming Techniques', 'Jifunze Mbinu za Kilimo Bora')}
              </h2>
              <p className="text-lg text-muted-foreground">
                {t(
                  'Expert-designed courses to improve your farming skills and yields',
                  'Kozi zilizobuniwa na wataalamu kuboresha ujuzi wako wa kilimo na mavuno'
                )}
              </p>
            </div>
            <Button variant="outline" asChild className="w-fit">
              <Link href="/courses">
                {t('View All Courses', 'Ona Kozi Zote')}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          {coursesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <Skeleton className="aspect-video w-full" />
                  <CardContent className="p-6 space-y-3">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-10 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {featuredData?.featured?.slice(0, 3).map((course) => (
                <CourseCard key={course.id} course={course} featured />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 md:py-24">
        <div className="container px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {t('Built for Nakuru Farmers', 'Imejengwa kwa Wakulima wa Nakuru')}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t(
                'A platform designed with your needs in mind, supporting you every step of the way',
                'Jukwaa lililobuniwa kwa kuzingatia mahitaji yako, linalokusaidia kila hatua'
              )}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <Card key={index} className="text-center border-2 hover:border-primary/20 transition-colors">
                  <CardContent className="p-6 md:p-8">
                    <div className="rounded-2xl bg-primary/10 p-4 w-fit mx-auto mb-6">
                      <Icon className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="font-bold text-lg mb-3">{benefit.title[language]}</h3>
                    <p className="text-muted-foreground">{benefit.description[language]}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src={LANDING_IMAGES.cta}
            alt="Farming landscape"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/70 to-black/80" />
        </div>
        <div className="container px-4 text-center relative z-10 text-white">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            {t(
              'Start Your Agricultural Journey Today',
              'Anza Safari Yako ya Kilimo Leo'
            )}
          </h2>
          <p className="text-lg md:text-xl text-white/80 mb-10 max-w-3xl mx-auto">
            {t(
              'Join thousands of Nakuru farmers using ShambaSmart to reduce losses, find better markets, and build sustainable livelihoods.',
              'Jiunge na maelfu ya wakulima wa Nakuru wanaotumia ShambaSmart kupunguza hasara, kupata masoko bora, na kujenga maisha endelevu.'
            )}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              asChild
              className="gap-2 h-14 px-10 text-lg font-semibold shadow-lg"
            >
              <Link href="/register">
                {t('Create Free Account', 'Fungua Akaunti ya Bure')}
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="gap-2 h-14 px-10 text-lg font-semibold bg-transparent border-2 border-white text-white hover:bg-white/10"
            >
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
