'use client';

import { MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { FacilityCard } from './facility-card';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { FacilityWithDistance, Facility } from '@/lib/api/facilities';

interface FacilityListProps {
  facilities: (FacilityWithDistance | Facility)[];
  isLoading: boolean;
  selectedFacility: string | null;
  onFacilitySelect: (id: string | null) => void;
  userLocation?: { lat: number; lng: number } | null;
  onRetry?: () => void;
  error?: Error | null;
}

export function FacilityList({
  facilities,
  isLoading,
  selectedFacility,
  onFacilitySelect,
  userLocation,
  onRetry,
  error,
}: FacilityListProps) {
  const { language } = useSettingsStore();
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  // Loading State
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <FacilityCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <Card className="p-8">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-red-100 flex items-center justify-center">
            <MapPin className="h-8 w-8 text-red-500" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">
              {t('Failed to Load', 'Imeshindikana Kupakia')}
            </h3>
            <p className="text-muted-foreground text-sm mt-1">
              {t(
                'Could not load facilities. Please try again.',
                'Haiwezekani kupakia vituo. Tafadhali jaribu tena.'
              )}
            </p>
          </div>
          {onRetry && (
            <Button onClick={onRetry} variant="outline">
              {t('Try Again', 'Jaribu Tena')}
            </Button>
          )}
        </div>
      </Card>
    );
  }

  // Empty State
  if (facilities.length === 0) {
    return (
      <Card className="p-8">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
            <MapPin className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">
              {t('No Facilities Found', 'Hakuna Vituo Vilivyopatikana')}
            </h3>
            <p className="text-muted-foreground text-sm mt-1">
              {t(
                'No facilities match your current filters. Try adjusting your search criteria.',
                'Hakuna vituo vinavyolingana na vichujio vyako. Jaribu kubadilisha vigezo vya utafutaji.'
              )}
            </p>
          </div>
        </div>
      </Card>
    );
  }

  // Facility List
  return (
    <div className="space-y-4">
      {/* Results Count */}
      <p className="text-sm text-muted-foreground">
        {facilities.length} {t('facilities found', 'vituo vimepatikana')}
      </p>

      {/* Facility Cards */}
      {facilities.map((facility) => (
        <FacilityCard
          key={facility.id}
          facility={facility}
          userLocation={userLocation}
          selected={selectedFacility === facility.id}
          onSelect={(id) => onFacilitySelect(id === selectedFacility ? null : id)}
        />
      ))}
    </div>
  );
}

function FacilityCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex gap-3">
          {/* Icon skeleton */}
          <Skeleton className="w-12 h-12 rounded-lg shrink-0" />

          <div className="flex-1 space-y-2">
            {/* Title */}
            <Skeleton className="h-5 w-3/4" />
            {/* Badge */}
            <Skeleton className="h-5 w-24" />
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {/* Location */}
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 w-40" />
          </div>
          {/* Distance */}
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 w-24" />
          </div>
          {/* Phone */}
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>

        {/* Status badges */}
        <div className="mt-3 flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>

        {/* Action buttons */}
        <div className="mt-4 flex gap-2">
          <Skeleton className="h-9 flex-1 rounded-md" />
          <Skeleton className="h-9 flex-1 rounded-md" />
        </div>
      </CardContent>
    </Card>
  );
}
