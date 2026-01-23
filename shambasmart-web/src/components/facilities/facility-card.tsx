'use client';

import Link from 'next/link';
import { MapPin, Phone, Navigation, Star, Clock, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useSettingsStore } from '@/lib/stores/settings-store';
import {
  FacilityWithDistance,
  Facility,
  FACILITY_TYPE_LABELS,
} from '@/lib/api/facilities';

interface FacilityCardProps {
  facility: FacilityWithDistance | Facility;
  userLocation?: { lat: number; lng: number } | null;
  onSelect?: (id: string) => void;
  selected?: boolean;
}

export function FacilityCard({
  facility,
  userLocation,
  onSelect,
  selected = false,
}: FacilityCardProps) {
  const { language } = useSettingsStore();
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const typeInfo = FACILITY_TYPE_LABELS[facility.type];
  const hasDistance = 'distance_km' in facility;

  const getDirectionsUrl = () => {
    const destination = `${facility.gps_latitude},${facility.gps_longitude}`;
    if (userLocation) {
      return `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${destination}`;
    }
    return `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
  };

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(facility.id);
    }
  };

  return (
    <Card
      className={`
        transition-all duration-200 hover:shadow-md cursor-pointer
        ${selected ? 'ring-2 ring-primary shadow-md' : ''}
      `}
      onClick={handleCardClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          {/* Type Icon */}
          <div
            className="flex items-center justify-center w-12 h-12 rounded-lg shrink-0"
            style={{ backgroundColor: `${typeInfo?.color}20` }}
          >
            <span className="text-2xl">{typeInfo?.icon || '📍'}</span>
          </div>

          {/* Title and Type */}
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base line-clamp-2 leading-tight">
              {facility.name}
            </CardTitle>
            <Badge
              variant="secondary"
              className="mt-2"
              style={{
                backgroundColor: `${typeInfo?.color}15`,
                color: typeInfo?.color,
              }}
            >
              {language === 'sw' ? typeInfo?.sw : typeInfo?.en}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-3 space-y-2">
        {/* Location */}
        {facility.ward && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {facility.ward}
              {facility.sub_county && `, ${facility.sub_county}`}
            </span>
          </div>
        )}

        {/* Distance */}
        {hasDistance && (
          <div className="flex items-center gap-2 text-sm">
            <Navigation className="h-4 w-4 shrink-0 text-primary" />
            <span className="font-medium text-primary">
              {(facility as FacilityWithDistance).distance_km.toFixed(1)} km{' '}
              {t('away', 'mbali')}
            </span>
          </div>
        )}

        {/* Capacity */}
        {facility.capacity_value && facility.capacity_unit && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4 shrink-0" />
            <span>
              {t('Capacity', 'Uwezo')}: {facility.capacity_value} {facility.capacity_unit}
            </span>
          </div>
        )}

        {/* Contact */}
        {facility.contact_phone && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Phone className="h-4 w-4 shrink-0" />
            <a
              href={`tel:${facility.contact_phone}`}
              className="hover:text-primary hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              {facility.contact_phone}
            </a>
          </div>
        )}

        {/* Rating and Status Row */}
        <div className="flex items-center gap-2 flex-wrap pt-1">
          {facility.average_rating !== undefined && facility.average_rating > 0 && (
            <div className="flex items-center gap-1 text-sm">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
              <span className="font-medium">{facility.average_rating.toFixed(1)}</span>
              <span className="text-muted-foreground">
                ({facility.total_ratings})
              </span>
            </div>
          )}

          {facility.is_24_hours && (
            <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
              <Clock className="h-3 w-3 mr-1" />
              24h
            </Badge>
          )}

          {facility.verified && (
            <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50">
              {t('Verified', 'Imethibitishwa')}
            </Badge>
          )}

          <Badge
            variant={facility.status === 'operational' ? 'default' : 'secondary'}
            className={
              facility.status === 'operational'
                ? 'bg-green-100 text-green-700 border-green-200'
                : facility.status === 'under_construction'
                ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
                : 'bg-gray-100 text-gray-700 border-gray-200'
            }
          >
            {facility.status === 'operational'
              ? t('Open', 'Wazi')
              : facility.status === 'under_construction'
              ? t('Building', 'Inajengwa')
              : facility.status}
          </Badge>
        </div>
      </CardContent>

      <CardFooter className="pt-0 gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          asChild
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
        >
          <a
            href={getDirectionsUrl()}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Navigation className="h-4 w-4 mr-1" />
            {t('Directions', 'Mwelekeo')}
          </a>
        </Button>
        <Button
          size="sm"
          className="flex-1"
          asChild
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
        >
          <Link href={`/map/facilities/${facility.id}`}>
            {t('Details', 'Maelezo')}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
