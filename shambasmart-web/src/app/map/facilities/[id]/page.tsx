'use client';

import { use, useState, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Clock,
  Star,
  Navigation,
  Calendar,
  ExternalLink,
  Check,
  AlertCircle,
  MessageCircle,
  Users,
  Package,
  BadgeCheck,
  Building2,
  Banknote,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { facilitiesApi, FACILITY_TYPE_LABELS, FacilityStatus } from '@/lib/api/facilities';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useAuthStore } from '@/lib/stores/auth-store';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useDirections, getGoogleMapsUrl, getWazeUrl } from '@/hooks/useDirections';
import { DirectionsPanel } from '@/components/map/directions-panel';

// Status badge colors and labels
const STATUS_CONFIG: Record<FacilityStatus, { label: { en: string; sw: string }; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  operational: { label: { en: 'Operational', sw: 'Inafanya kazi' }, variant: 'default' },
  under_construction: { label: { en: 'Under Construction', sw: 'Inajengwa' }, variant: 'secondary' },
  planned: { label: { en: 'Planned', sw: 'Imepangwa' }, variant: 'outline' },
  maintenance: { label: { en: 'Maintenance', sw: 'Matengenezo' }, variant: 'secondary' },
  decommissioned: { label: { en: 'Decommissioned', sw: 'Imefungwa' }, variant: 'destructive' },
};

// Ownership labels
const OWNERSHIP_LABELS: Record<string, { en: string; sw: string }> = {
  government: { en: 'Government', sw: 'Serikali' },
  cooperative: { en: 'Cooperative', sw: 'Ushirika' },
  private: { en: 'Private', sw: 'Binafsi' },
  community: { en: 'Community', sw: 'Jamii' },
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function FacilityDetailsPage({ params }: PageProps) {
  // React 19 pattern: use() to unwrap the params promise
  const { id } = use(params);

  const { language } = useSettingsStore();
  const { isAuthenticated } = useAuthStore();
  const [directionsOpen, setDirectionsOpen] = useState(false);

  // Bilingual helper
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  // Geolocation hook
  const {
    position: geoPosition,
    isLoading: isGeoLoading,
    getCurrentPosition,
  } = useGeolocation();

  // Directions hook
  const {
    directions,
    isLoading: isDirectionsLoading,
    error: directionsError,
    getDirections,
    selectRoute,
    clearDirections,
  } = useDirections();

  const userLocation = useMemo(() =>
    geoPosition ? { lat: geoPosition.lat, lng: geoPosition.lng } : null,
    [geoPosition]
  );

  // Fetch facility details
  const {
    data: facilityResponse,
    isLoading: isFacilityLoading,
    error: facilityError,
  } = useQuery({
    queryKey: ['facility', id],
    queryFn: () => facilitiesApi.getFacilityById(id),
    enabled: !!id,
  });

  // Fetch facility services
  const {
    data: servicesResponse,
    isLoading: isServicesLoading,
  } = useQuery({
    queryKey: ['facility-services', id],
    queryFn: () => facilitiesApi.getFacilityServices(id),
    enabled: !!id,
  });

  const facility = facilityResponse?.data;
  const services = servicesResponse?.data || [];

  // Handle Get Directions button click
  const handleGetDirections = useCallback(async () => {
    if (!facility) return;

    setDirectionsOpen(true);

    // Get current position if not available
    let origin = userLocation;
    if (!origin) {
      try {
        const pos = await getCurrentPosition();
        origin = { lat: pos.lat, lng: pos.lng };
      } catch (err) {
        console.error('Failed to get user location for directions:', err);
        return;
      }
    }

    // Calculate directions
    try {
      await getDirections(
        origin,
        { lat: facility.gps_latitude, lng: facility.gps_longitude }
      );
    } catch (err) {
      console.error('Failed to get directions:', err);
    }
  }, [facility, userLocation, getCurrentPosition, getDirections]);

  // Handle close directions panel
  const handleCloseDirections = useCallback(() => {
    setDirectionsOpen(false);
    clearDirections();
  }, [clearDirections]);

  // Helper functions
  const getExternalDirectionsUrl = () => {
    if (!facility) return '#';
    return getGoogleMapsUrl(userLocation, { lat: facility.gps_latitude, lng: facility.gps_longitude });
  };

  const getWhatsAppUrl = (phone: string) => {
    return `https://wa.me/${phone.replace(/\D/g, '')}`;
  };

  const formatOperatingHours = (hours: Record<string, unknown>) => {
    // Handle different formats of operating hours
    if (typeof hours === 'string') return hours;

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const dayLabels: Record<string, { en: string; sw: string }> = {
      monday: { en: 'Monday', sw: 'Jumatatu' },
      tuesday: { en: 'Tuesday', sw: 'Jumanne' },
      wednesday: { en: 'Wednesday', sw: 'Jumatano' },
      thursday: { en: 'Thursday', sw: 'Alhamisi' },
      friday: { en: 'Friday', sw: 'Ijumaa' },
      saturday: { en: 'Saturday', sw: 'Jumamosi' },
      sunday: { en: 'Sunday', sw: 'Jumapili' },
    };

    return days
      .filter((day) => hours[day])
      .map((day) => ({
        day: t(dayLabels[day].en, dayLabels[day].sw),
        hours: hours[day] as string,
      }));
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
    }).format(price);
  };

  // Loading skeleton
  if (isFacilityLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto px-4 py-6 space-y-6">
          {/* Back button skeleton */}
          <Skeleton className="h-10 w-24" />

          {/* Header skeleton */}
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-6 w-20" />
            </div>
          </div>

          {/* Photo gallery skeleton */}
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="aspect-video rounded-lg" />
            <Skeleton className="aspect-video rounded-lg" />
          </div>

          {/* Cards skeleton */}
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>

          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
      </div>
    );
  }

  // Error state
  if (facilityError || !facility) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto px-4 py-6">
          <Button variant="ghost" asChild className="mb-6">
            <Link href="/map">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('Back to Map', 'Rudi kwa Ramani')}
            </Link>
          </Button>

          <Card className="border-destructive">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                <h2 className="text-xl font-semibold mb-2">
                  {t('Facility Not Found', 'Kituo Hakijapatikana')}
                </h2>
                <p className="text-muted-foreground mb-6">
                  {t(
                    'The facility you are looking for does not exist or has been removed.',
                    'Kituo unachotafuta hakipo au kimeondolewa.'
                  )}
                </p>
                <Button asChild>
                  <Link href="/map">
                    {t('View All Facilities', 'Angalia Vituo Vyote')}
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const typeInfo = FACILITY_TYPE_LABELS[facility.type];
  const statusConfig = STATUS_CONFIG[facility.status];
  const utilizationPercentage = facility.capacity_value && facility.current_utilization
    ? Math.round((facility.current_utilization / facility.capacity_value) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Back Button */}
        <Button variant="ghost" asChild className="mb-2">
          <Link href="/map">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('Back to Map', 'Rudi kwa Ramani')}
          </Link>
        </Button>

        {/* Header Section */}
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl md:text-3xl font-bold">{facility.name}</h1>
              {facility.code && (
                <p className="text-sm text-muted-foreground">
                  {t('Code', 'Msimbo')}: {facility.code}
                </p>
              )}
            </div>

            {/* Rating */}
            {facility.average_rating && facility.average_rating > 0 && (
              <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1.5 rounded-full shrink-0">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold">{facility.average_rating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">
                  ({facility.total_ratings})
                </span>
              </div>
            )}
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            {/* Type Badge */}
            <Badge
              style={{ backgroundColor: typeInfo.color }}
              className="text-white gap-1"
            >
              <span>{typeInfo.icon}</span>
              {language === 'sw' ? typeInfo.sw : typeInfo.en}
            </Badge>

            {/* Status Badge */}
            <Badge variant={statusConfig.variant}>
              {t(statusConfig.label.en, statusConfig.label.sw)}
            </Badge>

            {/* Verified Badge */}
            {facility.verified && (
              <Badge variant="outline" className="gap-1 text-green-600 border-green-600">
                <BadgeCheck className="h-3 w-3" />
                {t('Verified', 'Imethibitishwa')}
              </Badge>
            )}

            {/* 24 Hours Badge */}
            {facility.is_24_hours && (
              <Badge variant="outline" className="gap-1">
                <Clock className="h-3 w-3" />
                {t('24 Hours', 'Saa 24')}
              </Badge>
            )}

            {/* Free Badge */}
            {facility.is_free && (
              <Badge variant="outline" className="gap-1 text-green-600 border-green-600">
                {t('Free', 'Bure')}
              </Badge>
            )}

            {/* M-Pesa Badge */}
            {facility.accepts_mpesa && (
              <Badge variant="outline" className="gap-1">
                <Banknote className="h-3 w-3" />
                M-Pesa
              </Badge>
            )}
          </div>

          {/* Description */}
          {facility.description && (
            <p className="text-muted-foreground">{facility.description}</p>
          )}
        </div>

        {/* Photo Gallery */}
        {facility.photo_urls && facility.photo_urls.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-lg font-semibold">{t('Photos', 'Picha')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {facility.photo_urls.map((url, index) => (
                <div
                  key={index}
                  className="relative aspect-video rounded-lg overflow-hidden bg-muted"
                >
                  <Image
                    src={url}
                    alt={`${facility.name} photo ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 50vw, 33vw"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons - Updated with new directions functionality */}
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={handleGetDirections}
            disabled={isGeoLoading || isDirectionsLoading}
            className="gap-2"
          >
            {isGeoLoading || isDirectionsLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Navigation className="h-4 w-4" />
            )}
            {t('Get Directions', 'Pata Maelekezo')}
          </Button>

          {/* Quick external app buttons */}
          <Button variant="outline" asChild className="gap-2">
            <a href={getExternalDirectionsUrl()} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" />
              Google Maps
            </a>
          </Button>

          <Button variant="outline" asChild className="gap-2">
            <a
              href={getWazeUrl({ lat: facility.gps_latitude, lng: facility.gps_longitude })}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-4 w-4" />
              Waze
            </a>
          </Button>

          {isAuthenticated && (
            <Button variant="secondary" asChild className="gap-2">
              <Link href={`/map/facilities/${id}/book`}>
                <Calendar className="h-4 w-4" />
                {t('Book This Facility', 'Weka Nafasi')}
              </Link>
            </Button>
          )}
        </div>

        <Separator />

        {/* Main Content Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Location Card */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5 text-primary" />
                {t('Location', 'Mahali')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {facility.physical_address && (
                <div>
                  <p className="text-sm text-muted-foreground">{t('Address', 'Anwani')}</p>
                  <p className="font-medium">{facility.physical_address}</p>
                </div>
              )}

              {facility.location_description && (
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t('Description', 'Maelezo')}
                  </p>
                  <p>{facility.location_description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                {facility.ward && (
                  <div>
                    <p className="text-sm text-muted-foreground">{t('Ward', 'Wadi')}</p>
                    <p className="font-medium">{facility.ward}</p>
                  </div>
                )}

                {facility.sub_county && (
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {t('Sub-County', 'Kata Ndogo')}
                    </p>
                    <p className="font-medium">{facility.sub_county}</p>
                  </div>
                )}
              </div>

              <div>
                <p className="text-sm text-muted-foreground">{t('County', 'Kaunti')}</p>
                <p className="font-medium">{facility.county}</p>
              </div>

              {facility.plus_code && (
                <div>
                  <p className="text-sm text-muted-foreground">Plus Code</p>
                  <p className="font-mono text-sm">{facility.plus_code}</p>
                </div>
              )}

              <div className="pt-2">
                <Button variant="outline" size="sm" asChild className="w-full gap-2">
                  <a href={getExternalDirectionsUrl()} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                    {t('Open in Google Maps', 'Fungua kwa Google Maps')}
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Contact Card */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Phone className="h-5 w-5 text-primary" />
                {t('Contact', 'Mawasiliano')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {facility.contact_name && (
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t('Contact Person', 'Mtu wa Kuwasiliana')}
                  </p>
                  <p className="font-medium">{facility.contact_name}</p>
                </div>
              )}

              {facility.contact_phone && (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{t('Phone', 'Simu')}</p>
                    <p className="font-medium">{facility.contact_phone}</p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <a href={`tel:${facility.contact_phone}`}>
                      <Phone className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              )}

              {facility.contact_whatsapp && (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">WhatsApp</p>
                    <p className="font-medium">{facility.contact_whatsapp}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="text-green-600 hover:text-green-700"
                  >
                    <a
                      href={getWhatsAppUrl(facility.contact_whatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              )}

              {facility.contact_email && (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{t('Email', 'Barua pepe')}</p>
                    <p className="font-medium text-sm break-all">{facility.contact_email}</p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <a href={`mailto:${facility.contact_email}`}>
                      <Mail className="h-4 w-4" />
                    </a>
                  </Button>
                </div>
              )}

              {facility.mpesa_till_number && (
                <div className="pt-2 border-t">
                  <p className="text-sm text-muted-foreground">M-Pesa Till Number</p>
                  <p className="font-mono font-medium text-lg">{facility.mpesa_till_number}</p>
                </div>
              )}

              {!facility.contact_name &&
                !facility.contact_phone &&
                !facility.contact_whatsapp &&
                !facility.contact_email && (
                  <p className="text-muted-foreground text-sm italic">
                    {t('No contact information available', 'Hakuna maelezo ya mawasiliano')}
                  </p>
                )}
            </CardContent>
          </Card>
        </div>

        {/* Capacity Card */}
        {facility.capacity_value && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Package className="h-5 w-5 text-primary" />
                {t('Capacity', 'Uwezo')}
              </CardTitle>
              <CardDescription>
                {t('Storage capacity and current utilization', 'Uwezo wa uhifadhi na matumizi ya sasa')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t('Total Capacity', 'Uwezo Jumla')}
                  </p>
                  <p className="text-2xl font-bold">
                    {facility.capacity_value.toLocaleString()}
                    {facility.capacity_unit && (
                      <span className="text-sm font-normal text-muted-foreground ml-1">
                        {facility.capacity_unit}
                      </span>
                    )}
                  </p>
                </div>

                {facility.current_utilization !== undefined && (
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {t('Current Usage', 'Matumizi ya Sasa')}
                    </p>
                    <p className="text-2xl font-bold">
                      {facility.current_utilization.toLocaleString()}
                      {facility.capacity_unit && (
                        <span className="text-sm font-normal text-muted-foreground ml-1">
                          {facility.capacity_unit}
                        </span>
                      )}
                    </p>
                  </div>
                )}

                {facility.current_utilization !== undefined && (
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {t('Available', 'Inapatikana')}
                    </p>
                    <p className="text-2xl font-bold text-green-600">
                      {(facility.capacity_value - facility.current_utilization).toLocaleString()}
                      {facility.capacity_unit && (
                        <span className="text-sm font-normal text-muted-foreground ml-1">
                          {facility.capacity_unit}
                        </span>
                      )}
                    </p>
                  </div>
                )}
              </div>

              {/* Utilization Progress Bar */}
              {facility.current_utilization !== undefined && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {t('Utilization', 'Matumizi')}
                    </span>
                    <span
                      className={
                        utilizationPercentage > 90
                          ? 'text-red-600 font-medium'
                          : utilizationPercentage > 70
                          ? 'text-yellow-600 font-medium'
                          : 'text-green-600 font-medium'
                      }
                    >
                      {utilizationPercentage}%
                    </span>
                  </div>
                  <Progress
                    value={utilizationPercentage}
                    className={
                      utilizationPercentage > 90
                        ? '[&>[data-slot=progress-indicator]]:bg-red-500'
                        : utilizationPercentage > 70
                        ? '[&>[data-slot=progress-indicator]]:bg-yellow-500'
                        : ''
                    }
                  />
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Services Card */}
        {(services.length > 0 || isServicesLoading) && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Check className="h-5 w-5 text-primary" />
                {t('Services', 'Huduma')}
              </CardTitle>
              <CardDescription>
                {t('Services offered at this facility', 'Huduma zinazotolewa katika kituo hiki')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isServicesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {services.map((service) => (
                    <div
                      key={service.id}
                      className="flex items-start justify-between p-3 rounded-lg bg-muted/50 border"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">
                            {language === 'sw' && service.name_sw
                              ? service.name_sw
                              : service.name}
                          </p>
                          {!service.is_available && (
                            <Badge variant="secondary" className="text-xs">
                              {t('Unavailable', 'Haipatikani')}
                            </Badge>
                          )}
                          {service.requires_booking && (
                            <Badge variant="outline" className="text-xs">
                              {t('Booking Required', 'Inahitaji Weka Nafasi')}
                            </Badge>
                          )}
                        </div>
                        {(service.description || service.description_sw) && (
                          <p className="text-sm text-muted-foreground">
                            {language === 'sw' && service.description_sw
                              ? service.description_sw
                              : service.description}
                          </p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        {service.is_free ? (
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            {t('Free', 'Bure')}
                          </Badge>
                        ) : service.price ? (
                          <div>
                            <p className="font-semibold">{formatPrice(service.price)}</p>
                            {service.price_unit && (
                              <p className="text-xs text-muted-foreground">
                                {t('per', 'kwa')} {service.price_unit}
                              </p>
                            )}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Operating Hours Card */}
        {facility.operating_hours && !facility.is_24_hours && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="h-5 w-5 text-primary" />
                {t('Operating Hours', 'Masaa ya Kufanya Kazi')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {typeof facility.operating_hours === 'string' ? (
                <p>{facility.operating_hours}</p>
              ) : (
                <div className="grid gap-2">
                  {formatOperatingHours(facility.operating_hours).map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center py-2 border-b last:border-0"
                    >
                      <span className="font-medium">{typeof item === 'object' ? item.day : ''}</span>
                      <span className="text-muted-foreground">
                        {typeof item === 'object' ? item.hours : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Pricing Info Card */}
        {facility.pricing_info && Object.keys(facility.pricing_info).length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Banknote className="h-5 w-5 text-primary" />
                {t('Pricing', 'Bei')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2">
                {Object.entries(facility.pricing_info).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex justify-between items-center py-2 border-b last:border-0"
                  >
                    <span className="capitalize">
                      {key.replace(/_/g, ' ')}
                    </span>
                    <span className="font-semibold">{formatPrice(value)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Additional Info Card */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Building2 className="h-5 w-5 text-primary" />
              {t('Additional Information', 'Maelezo Zaidi')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {facility.ownership_type && (
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t('Ownership', 'Umiliki')}
                  </p>
                  <p className="font-medium">
                    {t(
                      OWNERSHIP_LABELS[facility.ownership_type]?.en || facility.ownership_type,
                      OWNERSHIP_LABELS[facility.ownership_type]?.sw || facility.ownership_type
                    )}
                  </p>
                </div>
              )}

              {facility.beneficiary_count > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground">
                    {t('Beneficiaries', 'Wanufaika')}
                  </p>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <p className="font-medium">
                      {facility.beneficiary_count.toLocaleString()}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <p className="text-sm text-muted-foreground">
                  {t('Last Updated', 'Ilisasishwa')}
                </p>
                <p className="font-medium">
                  {new Date(facility.updated_at).toLocaleDateString(
                    language === 'sw' ? 'sw-TZ' : 'en-KE',
                    {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    }
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bottom Action Buttons (Mobile) */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t md:hidden z-10">
          <div className="flex gap-3 max-w-4xl mx-auto">
            <Button
              onClick={handleGetDirections}
              disabled={isGeoLoading || isDirectionsLoading}
              className="flex-1 gap-2"
            >
              {isGeoLoading || isDirectionsLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Navigation className="h-4 w-4" />
              )}
              {t('Directions', 'Maelekezo')}
            </Button>

            {isAuthenticated && (
              <Button variant="secondary" asChild className="flex-1 gap-2">
                <Link href={`/map/facilities/${id}/book`}>
                  <Calendar className="h-4 w-4" />
                  {t('Book', 'Weka Nafasi')}
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Spacer for fixed bottom buttons on mobile */}
        <div className="h-20 md:hidden" />
      </div>

      {/* Directions Panel */}
      <DirectionsPanel
        isOpen={directionsOpen}
        onClose={handleCloseDirections}
        directions={directions}
        destinationName={facility.name}
        destinationAddress={facility.physical_address || facility.ward}
        isLoading={isDirectionsLoading}
        error={directionsError}
        language={language}
        userLocation={userLocation}
        onRouteSelect={selectRoute}
      />
    </div>
  );
}
