'use client';

import { useState, useCallback, useMemo } from 'react';
import {
  Map,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
} from '@vis.gl/react-google-maps';
import { MapPin, Phone, Navigation, Star, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSettingsStore } from '@/lib/stores/settings-store';
import {
  FacilityWithDistance,
  Facility,
  FACILITY_TYPE_LABELS,
  NAKURU_CENTER,
} from '@/lib/api/facilities';
import { UserLocationMarker, CenterOnUserButton, useCenterOnLocation } from './user-location-marker';
import { DirectionsRenderer } from './directions-renderer';
import { DirectionsPanel } from './directions-panel';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useDirections, type DirectionsResult } from '@/hooks/useDirections';

interface NakuruMapProps {
  facilities: (FacilityWithDistance | Facility)[];
  selectedFacility: string | null;
  onFacilitySelect: (id: string | null) => void;
  userLocation: { lat: number; lng: number } | null;
  height?: string;
  showDirectionsPanel?: boolean;
  onDirectionsRequest?: (facilityId: string) => void;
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
      .map((facility) => ({
        facility,
        position: {
          lat: facility.gps_latitude,
          lng: facility.gps_longitude,
        },
      }));
  }, [facilities]);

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

  const center = userLocation || NAKURU_CENTER;

  return (
    <div className="relative" style={{ height }}>
      <div className="w-full h-full rounded-lg overflow-hidden border">
        <Map
          defaultCenter={center}
          defaultZoom={userLocation ? 13 : 10}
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

          {/* User Location Marker */}
          {userLocation && (
            <UserLocationMarker
              position={userLocation}
              accuracy={geoPosition?.accuracy}
              heading={geoPosition?.heading}
              pulseAnimation={!directions}
            />
          )}

          {/* Facility Markers */}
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
                <div
                  className={`
                    flex items-center justify-center w-10 h-10 rounded-full cursor-pointer
                    transition-transform duration-200 hover:scale-110
                    ${isSelected || isDirectionsTarget ? 'scale-125 ring-2 ring-white shadow-lg' : 'shadow-md'}
                    ${isDirectionsTarget ? 'ring-primary' : ''}
                  `}
                  style={{ backgroundColor: typeInfo?.color || '#6b7280' }}
                >
                  <span className="text-lg">{typeInfo?.icon || '📍'}</span>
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

  return (
    <InfoWindow
      position={{ lat: facility.gps_latitude, lng: facility.gps_longitude }}
      onCloseClick={onClose}
      maxWidth={320}
    >
      <div className="p-2 min-w-[250px]">
        {/* Header */}
        <div className="flex items-start gap-2 mb-3">
          <span className="text-2xl">{typeInfo?.icon}</span>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{facility.name}</h3>
            <Badge
              variant="secondary"
              className="mt-1"
              style={{
                backgroundColor: `${typeInfo?.color}20`,
                color: typeInfo?.color,
                borderColor: typeInfo?.color,
              }}
            >
              {language === 'sw' ? typeInfo?.sw : typeInfo?.en}
            </Badge>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-2 text-sm text-gray-600">
          {facility.ward && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span>{facility.ward}, {facility.sub_county || 'Nakuru'}</span>
            </div>
          )}

          {hasDistance && (
            <div className="flex items-center gap-2">
              <Navigation className="h-4 w-4 text-gray-400" />
              <span>{(facility as FacilityWithDistance).distance_km.toFixed(1)} km {t('away', 'mbali')}</span>
            </div>
          )}

          {facility.contact_phone && (
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-gray-400" />
              <a
                href={`tel:${facility.contact_phone}`}
                className="text-primary hover:underline"
              >
                {facility.contact_phone}
              </a>
            </div>
          )}

          {facility.average_rating !== undefined && facility.average_rating > 0 && (
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
              <span>
                {facility.average_rating.toFixed(1)} ({facility.total_ratings} {t('reviews', 'mapitio')})
              </span>
            </div>
          )}

          {facility.is_24_hours && (
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-green-500" />
              <span className="text-green-600">{t('Open 24 Hours', 'Wazi Masaa 24')}</span>
            </div>
          )}
        </div>

        {/* Status Badge */}
        <div className="mt-3 flex items-center gap-2">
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
              ? t('Operational', 'Inafanya Kazi')
              : facility.status === 'under_construction'
              ? t('Under Construction', 'Inajengwa')
              : facility.status}
          </Badge>
          {facility.verified && (
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              {t('Verified', 'Imethibitishwa')}
            </Badge>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 flex gap-2">
          <Button
            size="sm"
            variant="default"
            className="flex-1"
            onClick={() => onGetDirections(facility)}
          >
            <Navigation className="h-4 w-4 mr-1" />
            {t('Directions', 'Mwelekeo')}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            asChild
          >
            <a href={`/map/facilities/${facility.id}`}>
              {t('Details', 'Maelezo')}
            </a>
          </Button>
        </div>
      </div>
    </InfoWindow>
  );
}
