'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, List, Filter, Locate, ArrowLeft, Users, Phone, Building2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { MapProvider } from '@/components/map/map-provider';
import { NakuruMap } from '@/components/map/nakuru-map';
import { MapLegend } from '@/components/map/map-legend';
import { MapSearchBar, MapSearchBarMobile } from '@/components/map/map-search';
import { RadiusSelector } from '@/components/map/distance-circle';
import { FacilityList } from '@/components/facilities/facility-list';
import { useSettingsStore } from '@/lib/stores/settings-store';
import {
  facilitiesApi,
  FacilityType,
  FacilityWithDistance,
  Facility,
  FACILITY_TYPE_LABELS,
  NAKURU_CENTER,
} from '@/lib/api/facilities';

type ViewMode = 'map' | 'list';

const FACILITY_TYPES: FacilityType[] = [
  'eco_cooler',
  'aggregation_center',
  'water_project',
  'processing_plant',
  'seed_bank',
  'input_store',
  'market_shed',
  'training_center',
  'veterinary_clinic',
  'agrovet',
  'extension_office',
  'research_station',
];

export default function MapPage() {
  const { language } = useSettingsStore();
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  // State
  const [viewMode, setViewMode] = useState<ViewMode>('map');
  const [selectedType, setSelectedType] = useState<FacilityType | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleTypes, setVisibleTypes] = useState<FacilityType[]>(FACILITY_TYPES);
  const [showDistanceCircle, setShowDistanceCircle] = useState(false);
  const [distanceRadius, setDistanceRadius] = useState(10);

  // Fetch facilities based on user location or default to Nakuru center
  const {
    data: facilitiesData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['facilities', 'nearby', userLocation, selectedType],
    queryFn: async () => {
      const location = userLocation || NAKURU_CENTER;
      const response = await facilitiesApi.getNearbyFacilities(
        location.lat,
        location.lng,
        50, // 50km radius
        selectedType || undefined
      );
      return response.data;
    },
  });

  const facilities: (FacilityWithDistance | Facility)[] = facilitiesData || [];

  // Calculate facility counts by type
  const facilityCounts = useMemo(() => {
    const counts: Record<FacilityType, number> = {} as Record<FacilityType, number>;
    FACILITY_TYPES.forEach((type) => {
      counts[type] = 0;
    });
    facilities.forEach((f) => {
      if (counts[f.type] !== undefined) {
        counts[f.type]++;
      }
    });
    return FACILITY_TYPES.map((type) => ({
      type,
      count: counts[type],
    }));
  }, [facilities]);

  // Filter facilities by visible types, selected type, and search query
  const filteredFacilities = useMemo(() => {
    return facilities.filter((f) => {
      // Filter by visible types from legend
      if (!visibleTypes.includes(f.type)) return false;

      // Filter by selected type (quick filter)
      if (selectedType && f.type !== selectedType) return false;

      // Filter by search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = f.name.toLowerCase().includes(query);
        const matchesWard = f.ward?.toLowerCase().includes(query);
        const matchesSubCounty = f.sub_county?.toLowerCase().includes(query);
        return matchesName || matchesWard || matchesSubCounty;
      }

      return true;
    });
  }, [facilities, visibleTypes, selectedType, searchQuery]);

  // Get user location
  const getUserLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError(t('Geolocation is not supported by your browser', 'Kivinjari chako hakitumii GPS'));
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsLocating(false);
      },
      (error) => {
        setIsLocating(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError(t('Location permission denied', 'Ruhusa ya mahali imekataliwa'));
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError(t('Location unavailable', 'Mahali haipatikani'));
            break;
          case error.TIMEOUT:
            setLocationError(t('Location request timed out', 'Ombi la mahali limechukua muda mrefu'));
            break;
          default:
            setLocationError(t('Unable to get location', 'Haiwezekani kupata mahali'));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    );
  }, [t]);

  // Try to get user location on mount
  useEffect(() => {
    getUserLocation();
  }, []);

  const handleTypeSelect = (type: FacilityType | null) => {
    setSelectedType(type === selectedType ? null : type);
    setSelectedFacility(null);
  };

  const handleFacilitySelect = (id: string | null) => {
    setSelectedFacility(id);
  };

  // Legend handlers
  const handleToggleType = (type: FacilityType) => {
    setVisibleTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleSelectAllTypes = () => {
    setVisibleTypes(FACILITY_TYPES);
  };

  const handleClearAllTypes = () => {
    setVisibleTypes([]);
  };

  // Search/filter handlers
  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleQuickFilterSelect = (type: FacilityType | null) => {
    setSelectedType(type);
    if (type) {
      // Ensure the selected type is visible
      if (!visibleTypes.includes(type)) {
        setVisibleTypes((prev) => [...prev, type]);
      }
    }
  };

  // Find near me handler with distance circle
  const handleFindNearMe = () => {
    getUserLocation();
    setShowDistanceCircle(true);
  };

  const handleRadiusChange = (radius: number) => {
    setDistanceRadius(radius);
  };

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-background border-b">
        <div className="container px-4 py-4">
          {/* Title Row */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" asChild className="md:hidden">
                <Link href="/">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
              <div>
                <h1 className="text-xl font-bold">
                  {t('Agricultural Facilities', 'Vituo vya Kilimo')}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {t('Find storage, markets, and services near you', 'Pata uhifadhi, masoko, na huduma karibu nawe')}
                </p>
              </div>
            </div>

            {/* Location Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={getUserLocation}
              disabled={isLocating}
              className="shrink-0"
            >
              <Locate className={`h-4 w-4 mr-2 ${isLocating ? 'animate-pulse' : ''}`} />
              {isLocating
                ? t('Locating...', 'Inatafuta...')
                : userLocation
                ? t('Update Location', 'Sasisha Mahali')
                : t('My Location', 'Mahali Pangu')}
            </Button>
          </div>

          {/* Location Status */}
          {locationError && (
            <div className="mb-4 p-2 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-700">
              {locationError}
            </div>
          )}

          {/* View Toggle */}
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)} className="w-full">
            <div className="flex items-center justify-between gap-4">
              <TabsList className="grid w-[200px] grid-cols-2">
                <TabsTrigger value="map" className="gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {t('Map', 'Ramani')}
                </TabsTrigger>
                <TabsTrigger value="list" className="gap-1.5">
                  <List className="h-4 w-4" />
                  {t('List', 'Orodha')}
                </TabsTrigger>
              </TabsList>

              {/* Results Count */}
              {!isLoading && (
                <p className="text-sm text-muted-foreground hidden sm:block">
                  {filteredFacilities.length} {t('facilities', 'vituo')}
                </p>
              )}
            </div>
          </Tabs>
        </div>

        {/* Facility Type Filter */}
        <div className="border-t">
          <div className="container px-4 py-3">
            <div className="flex items-center gap-2 mb-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">
                {t('Filter by Type', 'Chuja kwa Aina')}
              </span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
              <Badge
                variant={selectedType === null ? 'default' : 'outline'}
                className="cursor-pointer shrink-0 px-3 py-1.5"
                onClick={() => handleTypeSelect(null)}
              >
                {t('All', 'Zote')}
              </Badge>
              {FACILITY_TYPES.map((type) => {
                const typeInfo = FACILITY_TYPE_LABELS[type];
                const isSelected = selectedType === type;
                return (
                  <Badge
                    key={type}
                    variant={isSelected ? 'default' : 'outline'}
                    className="cursor-pointer shrink-0 px-3 py-1.5 gap-1"
                    style={
                      isSelected
                        ? { backgroundColor: typeInfo.color, borderColor: typeInfo.color }
                        : {}
                    }
                    onClick={() => handleTypeSelect(type)}
                  >
                    <span>{typeInfo.icon}</span>
                    <span>{language === 'sw' ? typeInfo.sw : typeInfo.en}</span>
                  </Badge>
                );
              })}
            </div>

            {/* Quick Links */}
            <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
              <Link href="/map/cooperatives">
                <Button variant="outline" size="sm" className="shrink-0 gap-2">
                  <Users className="h-4 w-4" />
                  {t('Cooperatives', 'Vyama vya Ushirika')}
                </Button>
              </Link>
              <Link href="/map/extension">
                <Button variant="outline" size="sm" className="shrink-0 gap-2">
                  <Phone className="h-4 w-4" />
                  {t('Extension Officers', 'Maafisa wa Ugani')}
                </Button>
              </Link>
              <Link href="/map/flocca">
                <Button variant="outline" size="sm" className="shrink-0 gap-2">
                  <Building2 className="h-4 w-4" />
                  {t('FLLoCA Projects', 'Miradi ya FLLoCA')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1">
        <Tabs value={viewMode} className="h-full">
          {/* Map View */}
          <TabsContent value="map" className="mt-0 h-full">
            <MapProvider>
              {isLoading ? (
                <div className="w-full h-[calc(100vh-16rem)] flex items-center justify-center bg-muted">
                  <div className="text-center space-y-4">
                    <Skeleton className="w-16 h-16 rounded-full mx-auto" />
                    <Skeleton className="h-4 w-32 mx-auto" />
                  </div>
                </div>
              ) : (
                <div className="relative h-[calc(100vh-16rem)]">
                  <NakuruMap
                    facilities={filteredFacilities}
                    selectedFacility={selectedFacility}
                    onFacilitySelect={handleFacilitySelect}
                    userLocation={userLocation}
                    height="100%"
                    visibleTypes={visibleTypes}
                    showDistanceCircle={showDistanceCircle && !!userLocation}
                    distanceRadius={distanceRadius}
                  />

                  {/* Map Legend - Desktop only, positioned top-left */}
                  <MapLegend
                    facilityCounts={facilityCounts}
                    visibleTypes={visibleTypes}
                    onToggleType={handleToggleType}
                    onSelectAll={handleSelectAllTypes}
                    onClearAll={handleClearAllTypes}
                    className="hidden md:block"
                  />

                  {/* Map Search Bar - Desktop only, positioned top-right */}
                  <MapSearchBar
                    searchQuery={searchQuery}
                    onSearchChange={handleSearchChange}
                    activeFilter={selectedType}
                    onFilterSelect={handleQuickFilterSelect}
                    onFindNearMe={handleFindNearMe}
                    isLocating={isLocating}
                    hasLocation={!!userLocation}
                  />

                  {/* Radius Selector - Shows when distance circle is active */}
                  {showDistanceCircle && userLocation && (
                    <RadiusSelector
                      radius={distanceRadius}
                      onRadiusChange={handleRadiusChange}
                      className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10"
                    />
                  )}
                </div>
              )}
            </MapProvider>

            {/* Mobile Search Bar - Fixed at bottom */}
            {!isLoading && (
              <MapSearchBarMobile
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
                activeFilter={selectedType}
                onFilterSelect={handleQuickFilterSelect}
                onFindNearMe={handleFindNearMe}
                isLocating={isLocating}
                hasLocation={!!userLocation}
              />
            )}
          </TabsContent>

          {/* List View */}
          <TabsContent value="list" className="mt-0">
            <div className="container px-4 py-4">
              <FacilityList
                facilities={filteredFacilities}
                isLoading={isLoading}
                selectedFacility={selectedFacility}
                onFacilitySelect={handleFacilitySelect}
                userLocation={userLocation}
                error={error as Error | null}
                onRetry={() => refetch()}
              />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
