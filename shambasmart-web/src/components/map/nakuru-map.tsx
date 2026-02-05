'use client';

import { useState, useCallback, useMemo } from 'react';
import {
  Map,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
} from '@vis.gl/react-google-maps';
import { MapPin, Phone, Navigation, Star, Clock, ExternalLink, Share2, Calendar, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useSettingsStore } from '@/lib/stores/settings-store';
import {
  FacilityWithDistance,
  Facility,
  FacilityType,
  FACILITY_TYPE_LABELS,
  NAKURU_CENTER,
} from '@/lib/api/facilities';
import { UserLocationMarker, CenterOnUserButton, useCenterOnLocation } from './user-location-marker';
import { DirectionsRenderer } from './directions-renderer';
import { DirectionsPanel } from './directions-panel';
import { DistanceCircle } from './distance-circle';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useDirections, type DirectionsResult } from '@/hooks/useDirections';
import { cn } from '@/lib/utils';

interface NakuruMapProps {
  facilities: (FacilityWithDistance | Facility)[];
  selectedFacility: string | null;
  onFacilitySelect: (id: string | null) => void;
  userLocation: { lat: number; lng: number } | null;
  height?: string;
  showDirectionsPanel?: boolean;
  onDirectionsRequest?: (facilityId: string) => void;
  visibleTypes?: FacilityType[];
  showDistanceCircle?: boolean;
  distanceRadius?: number;
}

interface MarkerData {
  facility: FacilityWithDistance | Facility;
  position: { lat: number; lng: number };
}

export function NakuruMap({
  facilities,
  selectedFacility,
  onFacilitySelect,
  userLocation: externalUserLocation,
  height = '500px',
  showDirectionsPanel = true,
  onDirectionsRequest,
  visibleTypes,
  showDistanceCircle = false,
  distanceRadius = 10,
}: NakuruMapProps) {
  const { language } = useSettingsStore();
  const [infoWindowOpen, setInfoWindowOpen] = useState<string | null>(null);
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [targetFacility, setTargetFacility] = useState<Facility | FacilityWithDistance | null>(null);
  const map = useMap();

  // Geolocation hook for getting user's current position
  const {
    position: geoPosition,
    isLoading: isGeoLoading,
    error: geoError,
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

  // Use external user location if provided, otherwise use geolocation
  const userLocation = externalUserLocation || (geoPosition ? { lat: geoPosition.lat, lng: geoPosition.lng } : null);

  // Center on location hook
  const { centerOn, fitBounds } = useCenterOnLocation();

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const markers: MarkerData[] = useMemo(() => {
    return facilities
      .filter((f) => f.gps_latitude && f.gps_longitude)
      .filter((f) => !visibleTypes || visibleTypes.length === 0 || visibleTypes.includes(f.type))
      .map((facility) => ({
        facility,
        position: {
          lat: facility.gps_latitude,
          lng: facility.gps_longitude,
        },
      }));
  }, [facilities, visibleTypes]);

  const handleMarkerClick = useCallback(
    (facilityId: string) => {
      onFacilitySelect(facilityId);
      setInfoWindowOpen(facilityId);
    },
    [onFacilitySelect]
  );

  const handleInfoWindowClose = useCallback(() => {
    setInfoWindowOpen(null);
  }, []);

  const handleCenterOnUser = useCallback(async () => {
    try {
      const pos = await getCurrentPosition();
      centerOn({ lat: pos.lat, lng: pos.lng }, 14);
    } catch (err) {
      console.error('Failed to get user location:', err);
    }
  }, [getCurrentPosition, centerOn]);

  const handleGetDirections = useCallback(
    async (facility: Facility | FacilityWithDistance) => {
      setTargetFacility(facility);
      setInfoWindowOpen(null);

      // If we have external handler, use it
      if (onDirectionsRequest) {
        onDirectionsRequest(facility.id);
        return;
      }

      // Get current position if not available
      let origin = userLocation;
      if (!origin) {
        try {
          const pos = await getCurrentPosition();
          origin = { lat: pos.lat, lng: pos.lng };
        } catch (err) {
          console.error('Failed to get user location for directions:', err);
          setDirectionsOpen(true);
          return;
        }
      }

      // Open directions panel
      setDirectionsOpen(true);

      // Calculate directions
      try {
        await getDirections(
          origin,
          { lat: facility.gps_latitude, lng: facility.gps_longitude }
        );
      } catch (err) {
        console.error('Failed to get directions:', err);
      }
    },
    [userLocation, getCurrentPosition, getDirections, onDirectionsRequest]
  );

  const handleCloseDirections = useCallback(() => {
    setDirectionsOpen(false);
    setTargetFacility(null);
    clearDirections();
  }, [clearDirections]);

  const handleRouteSelect = useCallback(
    (index: number) => {
      selectRoute(index);
    },
    [selectRoute]
  );

  const getDirectionsUrl = (facility: FacilityWithDistance | Facility) => {
    const destination = `${facility.gps_latitude},${facility.gps_longitude}`;
    if (userLocation) {
      return `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${destination}`;
    }
    return `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
  };

  // Always center on Nakuru - this is a Nakuru-specific application
  // User location is only used for showing their marker and calculating distances
  const mapCenter = NAKURU_CENTER;

  return (
    <div className="relative" style={{ height }}>
      <div className="w-full h-full rounded-lg overflow-hidden border">
        <Map
          defaultCenter={mapCenter}
          defaultZoom={11}
          mapId="nakuru-facilities-map"
          gestureHandling="greedy"
          disableDefaultUI={false}
          zoomControl={true}
          mapTypeControl={false}
          streetViewControl={false}
          fullscreenControl={true}
        >
          {/* Directions Renderer */}
          {directions && (
            <DirectionsRenderer
              directions={directions}
              selectedRouteIndex={directions.selectedRouteIndex}
              showAlternatives={true}
              onRouteClick={handleRouteSelect}
              fitBoundsOnRender={true}
            />
          )}

          {/* Distance Circle */}
          {showDistanceCircle && userLocation && (
            <DistanceCircle
              center={userLocation}
              radiusKm={distanceRadius}
              visible={true}
            />
          )}

          {/* User Location Marker */}
          {userLocation && (
            <UserLocationMarker
              position={userLocation}
              accuracy={geoPosition?.accuracy}
              heading={geoPosition?.heading}
              pulseAnimation={!directions}
            />
          )}

          {/* Facility Markers - Enhanced with larger size and better visibility */}
          {markers.map(({ facility, position }) => {
            const typeInfo = FACILITY_TYPE_LABELS[facility.type];
            const isSelected = selectedFacility === facility.id;
            const isDirectionsTarget = targetFacility?.id === facility.id;

            return (
              <AdvancedMarker
                key={facility.id}
                position={position}
                title={facility.name}
                onClick={() => handleMarkerClick(facility.id)}
              >
                <div className="relative">
                  {/* Pulse animation for selected marker */}
                  {isSelected && (
                    <div
                      className="absolute inset-0 rounded-full animate-ping opacity-75"
                      style={{ backgroundColor: typeInfo?.color || '#6b7280' }}
                    />
                  )}
                  {/* Main marker - Enhanced 48x48 with white border */}
                  <div
                    className={cn(
                      'relative flex items-center justify-center w-12 h-12 rounded-full cursor-pointer',
                      'transition-all duration-200 hover:scale-110',
                      'border-3 border-white shadow-lg',
                      isSelected || isDirectionsTarget ? 'scale-125 ring-4 ring-primary/30' : '',
                      isDirectionsTarget ? 'ring-primary' : ''
                    )}
                    style={{
                      backgroundColor: typeInfo?.color || '#6b7280',
                      borderWidth: '3px'
                    }}
                  >
                    <span className="text-xl drop-shadow-sm">{typeInfo?.icon || '📍'}</span>
                  </div>
                </div>
              </AdvancedMarker>
            );
          })}

          {/* Info Window */}
          {infoWindowOpen && !directionsOpen && (
            <FacilityInfoWindow
              facility={markers.find((m) => m.facility.id === infoWindowOpen)?.facility}
              onClose={handleInfoWindowClose}
              getDirectionsUrl={getDirectionsUrl}
              onGetDirections={handleGetDirections}
              t={t}
            />
          )}
        </Map>
      </div>

      {/* Center on User Button */}
      <div className="absolute top-4 right-4 z-10">
        <CenterOnUserButton
          onClick={handleCenterOnUser}
          isLoading={isGeoLoading}
          hasLocation={!!userLocation}
        />
      </div>

      {/* Directions Panel */}
      {showDirectionsPanel && (
        <DirectionsPanel
          isOpen={directionsOpen}
          onClose={handleCloseDirections}
          directions={directions}
          destinationName={targetFacility?.name || ''}
          destinationAddress={targetFacility?.physical_address || targetFacility?.ward}
          isLoading={isDirectionsLoading}
          error={directionsError}
          language={language}
          userLocation={userLocation}
          onRouteSelect={handleRouteSelect}
        />
      )}
    </div>
  );
}

interface FacilityInfoWindowProps {
  facility: FacilityWithDistance | Facility | undefined;
  onClose: () => void;
  getDirectionsUrl: (facility: FacilityWithDistance | Facility) => string;
  onGetDirections: (facility: FacilityWithDistance | Facility) => void;
  t: (en: string, sw: string) => string;
}

function FacilityInfoWindow({
  facility,
  onClose,
  getDirectionsUrl,
  onGetDirections,
  t,
}: FacilityInfoWindowProps) {
  const { language } = useSettingsStore();

  if (!facility) return null;

  const typeInfo = FACILITY_TYPE_LABELS[facility.type];
  const hasDistance = 'distance_km' in facility;
  const hasCapacity = facility.capacity_value && facility.capacity_value > 0;
  const utilizationPercent = facility.current_utilization || 0;
  const isStorageFacility = ['eco_cooler', 'aggregation_center', 'seed_bank', 'processing_plant'].includes(facility.type);

  // Handle share functionality
  const handleShare = async () => {
    const shareData = {
      title: facility.name,
      text: `${facility.name} - ${language === 'sw' ? typeInfo?.sw : typeInfo?.en}`,
      url: `${window.location.origin}/map/facilities/${facility.id}`,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // User cancelled or error
        console.log('Share cancelled or failed');
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(shareData.url);
    }
  };

  return (
    <InfoWindow
      position={{ lat: facility.gps_latitude, lng: facility.gps_longitude }}
      onCloseClick={onClose}
      maxWidth={350}
    >
      <div className="p-2 min-w-[280px] max-w-[320px]">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: typeInfo?.color || '#6b7280' }}
          >
            <span className="text-xl">{typeInfo?.icon}</span>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 text-base leading-tight">{facility.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <Badge
                variant="secondary"
                className="text-xs"
                style={{
                  backgroundColor: `${typeInfo?.color}20`,
                  color: typeInfo?.color,
                  borderColor: typeInfo?.color,
                }}
              >
                {language === 'sw' ? typeInfo?.sw : typeInfo?.en}
              </Badge>
              {facility.verified && (
                <CheckCircle className="h-4 w-4 text-blue-500" />
              )}
            </div>
          </div>
          {/* Share Button */}
          <button
            onClick={handleShare}
            className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
            title={t('Share', 'Shiriki')}
          >
            <Share2 className="h-4 w-4 text-gray-500" />
          </button>
        </div>

        {/* Utilization Progress Bar - for storage facilities */}
        {isStorageFacility && hasCapacity && (
          <div className="mb-3 p-2 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-gray-600">{t('Capacity Utilization', 'Utumiaji wa Uwezo')}</span>
              <span className="font-medium">{utilizationPercent}%</span>
            </div>
            <Progress value={utilizationPercent} className="h-2" />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>{facility.capacity_value} {facility.capacity_unit || 'kg'} {t('total', 'jumla')}</span>
              <span className={utilizationPercent >= 90 ? 'text-red-500' : utilizationPercent >= 70 ? 'text-yellow-500' : 'text-green-500'}>
                {utilizationPercent >= 90 ? t('Almost Full', 'Karibu Imejaa') : utilizationPercent >= 70 ? t('Filling Up', 'Inajaa') : t('Available', 'Inapatikana')}
              </span>
            </div>
          </div>
        )}

        {/* Details */}
        <div className="space-y-2 text-sm text-gray-600">
          {facility.ward && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
              <span className="truncate">{facility.ward}, {facility.sub_county || 'Nakuru'}</span>
            </div>
          )}

          {hasDistance && (
            <div className="flex items-center gap-2">
              <Navigation className="h-4 w-4 text-gray-400 shrink-0" />
              <span>{(facility as FacilityWithDistance).distance_km.toFixed(1)} km {t('away', 'mbali')}</span>
            </div>
          )}

          {facility.average_rating !== undefined && facility.average_rating > 0 && (
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500 shrink-0" />
              <span>
                {facility.average_rating.toFixed(1)} ({facility.total_ratings} {t('reviews', 'mapitio')})
              </span>
            </div>
          )}

          {/* Operating Hours */}
          {facility.is_24_hours ? (
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-green-500 shrink-0" />
              <span className="text-green-600 font-medium">{t('Open 24 Hours', 'Wazi Masaa 24')}</span>
            </div>
          ) : facility.operating_hours && Object.keys(facility.operating_hours).length > 0 && (
            <div className="flex items-start gap-2">
              <Clock className="h-4 w-4 text-gray-400 shrink-0 mt-0.5" />
              <span>{t('Check hours on details page', 'Angalia saa kwenye ukurasa wa maelezo')}</span>
            </div>
          )}
        </div>

        {/* Status Badges */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge
            variant={facility.status === 'operational' ? 'default' : 'secondary'}
            className={cn(
              'text-xs',
              facility.status === 'operational'
                ? 'bg-green-100 text-green-700 border-green-200'
                : facility.status === 'under_construction'
                ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
                : 'bg-gray-100 text-gray-700 border-gray-200'
            )}
          >
            {facility.status === 'operational'
              ? t('Operational', 'Inafanya Kazi')
              : facility.status === 'under_construction'
              ? t('Under Construction', 'Inajengwa')
              : facility.status}
          </Badge>
          {facility.is_free && (
            <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
              {t('Free', 'Bure')}
            </Badge>
          )}
          {facility.accepts_mpesa && (
            <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
              M-Pesa
            </Badge>
          )}
        </div>

        {/* Action Buttons - Enhanced */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {/* Call Button */}
          {facility.contact_phone && (
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 text-green-600 border-green-200 hover:bg-green-50"
              asChild
            >
              <a href={`tel:${facility.contact_phone}`}>
                <Phone className="h-4 w-4" />
                {t('Call', 'Piga Simu')}
              </a>
            </Button>
          )}

          {/* Directions Button */}
          <Button
            size="sm"
            variant={facility.contact_phone ? 'outline' : 'default'}
            className={cn(
              'gap-1.5',
              !facility.contact_phone && 'col-span-2'
            )}
            onClick={() => onGetDirections(facility)}
          >
            <Navigation className="h-4 w-4" />
            {t('Directions', 'Mwelekeo')}
          </Button>

          {/* Book Button - for facilities that support booking */}
          {isStorageFacility && (
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5"
              asChild
            >
              <a href={`/map/facilities/${facility.id}/book`}>
                <Calendar className="h-4 w-4" />
                {t('Book', 'Weka Nafasi')}
              </a>
            </Button>
          )}

          {/* Details Button */}
          <Button
            size="sm"
            variant="outline"
            className={cn(
              'gap-1.5',
              !isStorageFacility && !facility.contact_phone && 'col-span-2'
            )}
            asChild
          >
            <a href={`/map/facilities/${facility.id}`}>
              <ExternalLink className="h-4 w-4" />
              {t('Details', 'Maelezo')}
            </a>
          </Button>
        </div>
      </div>
    </InfoWindow>
  );
}
