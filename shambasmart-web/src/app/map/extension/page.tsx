'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowLeft, Phone, Mail, MapPin, Calendar, Clock, User, Wheat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { facilitiesApi, ExtensionOfficer } from '@/lib/api/facilities';
import { useSettingsStore } from '@/lib/stores/settings-store';

const SUB_COUNTIES = [
  'Nakuru Town East',
  'Nakuru Town West',
  'Naivasha',
  'Gilgil',
  'Subukia',
  'Rongai',
  'Njoro',
  'Molo',
  'Kuresoi North',
  'Kuresoi South',
  'Bahati'
];

// Extension officer card skeleton for loading state
function ExtensionOfficerCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex items-start gap-3">
          <Skeleton className="h-12 w-12 rounded-full shrink-0" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-36" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-6 w-18" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="flex gap-2 pt-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-24" />
        </div>
      </CardContent>
    </Card>
  );
}

// Extended type for extension officer with additional UI fields
interface ExtendedExtensionOfficer extends ExtensionOfficer {
  office_hours?: string;
  available_days?: string[];
}

// Single extension officer card component
interface ExtensionOfficerCardProps {
  officer: ExtendedExtensionOfficer;
  language: 'en' | 'sw';
}

function ExtensionOfficerCard({ officer, language }: ExtensionOfficerCardProps) {
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const formatPhoneLink = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    return `tel:+${cleaned.startsWith('254') ? cleaned : `254${cleaned.startsWith('0') ? cleaned.slice(1) : cleaned}`}`;
  };

  const formatWhatsAppLink = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    const number = cleaned.startsWith('254') ? cleaned : `254${cleaned.startsWith('0') ? cleaned.slice(1) : cleaned}`;
    return `https://wa.me/${number}`;
  };

  const fullName = [officer.first_name, officer.last_name].filter(Boolean).join(' ');

  // Map specializations to display with badges
  const specializationColors: Record<string, string> = {
    'Dairy': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    'Maize': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    'Pest Management': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    'Livestock': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    'Horticulture': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    'Poultry': 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
    'Soil Science': 'bg-stone-100 text-stone-800 dark:bg-stone-900 dark:text-stone-200',
    'Irrigation': 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200',
    'Crop Protection': 'bg-lime-100 text-lime-800 dark:bg-lime-900 dark:text-lime-200',
    'Agribusiness': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  };

  // Day translations
  const dayTranslations: Record<string, string> = {
    'Monday': 'Jumatatu',
    'Tuesday': 'Jumanne',
    'Wednesday': 'Jumatano',
    'Thursday': 'Alhamisi',
    'Friday': 'Ijumaa',
    'Saturday': 'Jumamosi',
    'Sunday': 'Jumapili',
    'Mon': 'Jmt',
    'Tue': 'Jmn',
    'Wed': 'Jmt',
    'Thu': 'Alh',
    'Fri': 'Iju',
    'Sat': 'Jms',
    'Sun': 'Jmp',
  };

  const translateDay = (day: string) => {
    if (language === 'sw') {
      return dayTranslations[day] || day;
    }
    return day;
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardHeader className="pb-4">
        <div className="flex items-start gap-3">
          {/* Avatar placeholder */}
          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <User className="h-6 w-6 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <CardTitle className="text-lg leading-tight">
              {fullName}
            </CardTitle>
            {officer.title && (
              <p className="text-sm text-muted-foreground mt-0.5">
                {officer.title}
              </p>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Location: Sub-county and Ward */}
        <div className="flex items-start gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            {officer.ward && `${officer.ward}, `}
            {officer.sub_county || t('Nakuru County', 'Kaunti ya Nakuru')}
          </span>
        </div>

        {/* Specializations */}
        {officer.specializations && officer.specializations.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Wheat className="h-4 w-4 shrink-0" />
              <span>{t('Specializations', 'Utaalamu')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pl-6">
              {officer.specializations.map((spec, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className={`text-xs ${specializationColors[spec] || ''}`}
                >
                  {spec}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Office Location */}
        {officer.office_location && (
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-muted-foreground" />
            <div>
              <span className="text-muted-foreground">{t('Office:', 'Ofisi:')}</span>{' '}
              <span>{officer.office_location}</span>
            </div>
          </div>
        )}

        {/* Office Hours */}
        {officer.office_hours && (
          <div className="flex items-start gap-2 text-sm">
            <Clock className="h-4 w-4 shrink-0 mt-0.5 text-muted-foreground" />
            <div>
              <span className="text-muted-foreground">{t('Hours:', 'Masaa:')}</span>{' '}
              <span>{officer.office_hours}</span>
            </div>
          </div>
        )}

        {/* Available Days */}
        {officer.available_days && officer.available_days.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4 shrink-0" />
              <span>{t('Available Days', 'Siku za Kazi')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pl-6">
              {officer.available_days.map((day, index) => (
                <Badge
                  key={index}
                  variant="outline"
                  className="text-xs"
                >
                  {translateDay(day)}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Contact Information */}
        <div className="pt-3 border-t space-y-3">
          {/* Phone & WhatsApp & Email buttons */}
          <div className="flex flex-wrap gap-2">
            {officer.phone && (
              <Button
                variant="outline"
                size="sm"
                asChild
                className="flex-1 min-w-[100px]"
              >
                <a href={formatPhoneLink(officer.phone)}>
                  <Phone className="h-4 w-4 mr-1.5" />
                  {t('Call', 'Piga Simu')}
                </a>
              </Button>
            )}
            {officer.whatsapp && (
              <Button
                variant="outline"
                size="sm"
                asChild
                className="flex-1 min-w-[100px] text-green-600 border-green-600 hover:bg-green-50 hover:text-green-700 dark:hover:bg-green-950"
              >
                <a
                  href={formatWhatsAppLink(officer.whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg
                    className="h-4 w-4 mr-1.5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  WhatsApp
                </a>
              </Button>
            )}
            {officer.email && (
              <Button
                variant="outline"
                size="sm"
                asChild
                className="flex-1 min-w-[100px]"
              >
                <a href={`mailto:${officer.email}`}>
                  <Mail className="h-4 w-4 mr-1.5" />
                  {t('Email', 'Barua pepe')}
                </a>
              </Button>
            )}
          </div>

          {/* Phone number display */}
          {officer.phone && (
            <p className="text-xs text-muted-foreground text-center">
              {officer.phone}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function ExtensionOfficersPage() {
  const { language } = useSettingsStore();
  const [selectedSubCounty, setSelectedSubCounty] = useState<string>('');

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  // Fetch extension officers with optional sub-county filter
  const {
    data: officersData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['extension-officers', selectedSubCounty],
    queryFn: async () => {
      const response = await facilitiesApi.getExtensionOfficers(
        selectedSubCounty || undefined
      );
      return response.data;
    },
  });

  const officers: ExtendedExtensionOfficer[] = officersData || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background border-b">
        <div className="container px-4 py-4">
          {/* Title Row */}
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" asChild>
                <Link href="/map">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
              <div>
                <h1 className="text-xl font-bold">
                  {t('Extension Officers', 'Maafisa wa Ugani')}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {t(
                    'Contact agricultural experts for support',
                    'Wasiliana na wataalamu wa kilimo kwa msaada'
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Filter */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
              <Select
                value={selectedSubCounty || 'all'}
                onValueChange={(value) => setSelectedSubCounty(value === 'all' ? '' : value)}
              >
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue
                    placeholder={t('All Sub-Counties', 'Kata Zote')}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    {t('All Sub-Counties', 'Kata Zote')}
                  </SelectItem>
                  {SUB_COUNTIES.map((subCounty) => (
                    <SelectItem key={subCounty} value={subCounty}>
                      {subCounty}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Results Count */}
            <div className="text-sm text-muted-foreground">
              {isLoading ? (
                <Skeleton className="h-4 w-32" />
              ) : (
                <span>
                  {officers.length} {t('officers found', 'maafisa wamepatikana')}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container px-4 py-6">
        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <ExtensionOfficerCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="rounded-full bg-red-100 dark:bg-red-900 p-4 mb-4">
              <User className="h-8 w-8 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {t('Failed to Load Officers', 'Imeshindwa Kupakia Maafisa')}
            </h3>
            <p className="text-muted-foreground text-sm max-w-sm mb-6">
              {t(
                'There was an error loading extension officers. Please try again.',
                'Kumetokea hitilafu wakati wa kupakia maafisa wa ugani. Tafadhali jaribu tena.'
              )}
            </p>
            <Button onClick={() => refetch()}>
              {t('Try Again', 'Jaribu Tena')}
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && officers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="rounded-full bg-muted p-4 mb-4">
              <User className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              {t('No Extension Officers Found', 'Hakuna Maafisa wa Ugani Waliopatikana')}
            </h3>
            <p className="text-muted-foreground text-sm max-w-sm mb-6">
              {selectedSubCounty
                ? t(
                    `No extension officers found in ${selectedSubCounty}. Try selecting a different sub-county.`,
                    `Hakuna maafisa wa ugani waliopatikana katika ${selectedSubCounty}. Jaribu kuchagua kata nyingine.`
                  )
                : t(
                    'There are no extension officers available at the moment.',
                    'Hakuna maafisa wa ugani wanaopatikana kwa sasa.'
                  )}
            </p>
            {selectedSubCounty && (
              <Button variant="outline" onClick={() => setSelectedSubCounty('')}>
                {t('Show All Officers', 'Onyesha Maafisa Wote')}
              </Button>
            )}
          </div>
        )}

        {/* Officers Grid */}
        {!isLoading && !error && officers.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {officers.map((officer) => (
              <ExtensionOfficerCard
                key={officer.id}
                officer={officer}
                language={language}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
