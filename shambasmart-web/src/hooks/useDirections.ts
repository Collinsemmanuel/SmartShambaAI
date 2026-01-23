'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';

export interface DirectionsStep {
  instruction: string;
  distance: string;
  duration: string;
  startLocation: { lat: number; lng: number };
  endLocation: { lat: number; lng: number };
  maneuver?: string;
  polyline?: string;
}

export interface DirectionsRoute {
  summary: string;
  distance: {
    text: string;
    value: number; // meters
  };
  duration: {
    text: string;
    value: number; // seconds
  };
  durationInTraffic?: {
    text: string;
    value: number;
  };
  steps: DirectionsStep[];
  polyline: string;
  bounds: {
    northeast: { lat: number; lng: number };
    southwest: { lat: number; lng: number };
  };
  warnings: string[];
  copyrights: string;
}

export interface DirectionsResult {
  routes: DirectionsRoute[];
  selectedRouteIndex: number;
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
  directionsResponse: google.maps.DirectionsResult | null;
}

export interface DirectionsError {
  code: string;
  message: string;
  messageSw: string;
}

export interface UseDirectionsOptions {
  travelMode?: google.maps.TravelMode;
  avoidHighways?: boolean;
  avoidTolls?: boolean;
  avoidFerries?: boolean;
  provideRouteAlternatives?: boolean;
  optimizeWaypoints?: boolean;
  unitSystem?: google.maps.UnitSystem;
  drivingOptions?: {
    departureTime: Date;
    trafficModel?: google.maps.TrafficModel;
  };
}

export interface UseDirectionsReturn {
  directions: DirectionsResult | null;
  error: DirectionsError | null;
  isLoading: boolean;
  getDirections: (
    origin: { lat: number; lng: number },
    destination: { lat: number; lng: number },
    options?: UseDirectionsOptions
  ) => Promise<DirectionsResult>;
  selectRoute: (index: number) => void;
  clearDirections: () => void;
  clearError: () => void;
}

const ERROR_MESSAGES: Record<string, DirectionsError> = {
  ZERO_RESULTS: {
    code: 'ZERO_RESULTS',
    message: 'No route could be found between the origin and destination.',
    messageSw: 'Hakuna njia inayoweza kupatikana kati ya asili na marudio.',
  },
  NOT_FOUND: {
    code: 'NOT_FOUND',
    message: 'At least one of the locations could not be found.',
    messageSw: 'Angalau moja ya maeneo haiwezi kupatikana.',
  },
  OVER_QUERY_LIMIT: {
    code: 'OVER_QUERY_LIMIT',
    message: 'Too many requests. Please try again later.',
    messageSw: 'Maombi mengi sana. Tafadhali jaribu tena baadaye.',
  },
  REQUEST_DENIED: {
    code: 'REQUEST_DENIED',
    message: 'The directions request was denied.',
    messageSw: 'Ombi la maelekezo lilikataliwa.',
  },
  INVALID_REQUEST: {
    code: 'INVALID_REQUEST',
    message: 'The directions request was invalid.',
    messageSw: 'Ombi la maelekezo halikuwa sahihi.',
  },
  UNKNOWN_ERROR: {
    code: 'UNKNOWN_ERROR',
    message: 'An unknown error occurred. Please try again.',
    messageSw: 'Kosa lisilojulikana limetokea. Tafadhali jaribu tena.',
  },
  NOT_LOADED: {
    code: 'NOT_LOADED',
    message: 'Google Maps library is not loaded yet.',
    messageSw: 'Maktaba ya Google Maps bado haijapakiwa.',
  },
};

export function useDirections(): UseDirectionsReturn {
  const [directions, setDirections] = useState<DirectionsResult | null>(null);
  const [error, setError] = useState<DirectionsError | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const routesLibrary = useMapsLibrary('routes');
  const directionsServiceRef = useRef<google.maps.DirectionsService | null>(null);

  // Initialize DirectionsService when library is available
  useEffect(() => {
    if (routesLibrary) {
      directionsServiceRef.current = new routesLibrary.DirectionsService();
    }
  }, [routesLibrary]);

  const parseDirectionsResult = useCallback(
    (
      result: google.maps.DirectionsResult,
      origin: { lat: number; lng: number },
      destination: { lat: number; lng: number }
    ): DirectionsResult => {
      const routes: DirectionsRoute[] = result.routes.map((route) => {
        const leg = route.legs[0]; // For simple A to B, there's only one leg

        const steps: DirectionsStep[] = leg.steps.map((step) => ({
          instruction: step.instructions || '',
          distance: step.distance?.text || '',
          duration: step.duration?.text || '',
          startLocation: {
            lat: step.start_location.lat(),
            lng: step.start_location.lng(),
          },
          endLocation: {
            lat: step.end_location.lat(),
            lng: step.end_location.lng(),
          },
          maneuver: step.maneuver || undefined,
          polyline: step.polyline?.points || undefined,
        }));

        return {
          summary: route.summary || '',
          distance: {
            text: leg.distance?.text || '',
            value: leg.distance?.value || 0,
          },
          duration: {
            text: leg.duration?.text || '',
            value: leg.duration?.value || 0,
          },
          durationInTraffic: leg.duration_in_traffic
            ? {
                text: leg.duration_in_traffic.text,
                value: leg.duration_in_traffic.value,
              }
            : undefined,
          steps,
          polyline: route.overview_polyline || '',
          bounds: {
            northeast: {
              lat: route.bounds?.getNorthEast().lat() || 0,
              lng: route.bounds?.getNorthEast().lng() || 0,
            },
            southwest: {
              lat: route.bounds?.getSouthWest().lat() || 0,
              lng: route.bounds?.getSouthWest().lng() || 0,
            },
          },
          warnings: route.warnings || [],
          copyrights: route.copyrights || '',
        };
      });

      return {
        routes,
        selectedRouteIndex: 0,
        origin,
        destination,
        directionsResponse: result,
      };
    },
    []
  );

  const getDirections = useCallback(
    async (
      origin: { lat: number; lng: number },
      destination: { lat: number; lng: number },
      options: UseDirectionsOptions = {}
    ): Promise<DirectionsResult> => {
      if (!directionsServiceRef.current) {
        const err = ERROR_MESSAGES.NOT_LOADED;
        setError(err);
        throw err;
      }

      setIsLoading(true);
      setError(null);

      const {
        travelMode = google.maps.TravelMode.DRIVING,
        avoidHighways = false,
        avoidTolls = false,
        avoidFerries = false,
        provideRouteAlternatives = true,
        unitSystem = google.maps.UnitSystem.METRIC,
        drivingOptions,
      } = options;

      const request: google.maps.DirectionsRequest = {
        origin: new google.maps.LatLng(origin.lat, origin.lng),
        destination: new google.maps.LatLng(destination.lat, destination.lng),
        travelMode,
        avoidHighways,
        avoidTolls,
        avoidFerries,
        provideRouteAlternatives,
        unitSystem,
        drivingOptions: drivingOptions
          ? {
              departureTime: drivingOptions.departureTime,
              trafficModel: drivingOptions.trafficModel,
            }
          : undefined,
      };

      try {
        const result = await directionsServiceRef.current.route(request);

        if (result.routes && result.routes.length > 0) {
          const directionsResult = parseDirectionsResult(result, origin, destination);
          setDirections(directionsResult);
          setIsLoading(false);
          return directionsResult;
        } else {
          const err = ERROR_MESSAGES.ZERO_RESULTS;
          setError(err);
          setIsLoading(false);
          throw err;
        }
      } catch (err) {
        const status = (err as { code?: string })?.code || 'UNKNOWN_ERROR';
        const geoError = ERROR_MESSAGES[status] || ERROR_MESSAGES.UNKNOWN_ERROR;
        setError(geoError);
        setIsLoading(false);
        throw geoError;
      }
    },
    [parseDirectionsResult]
  );

  const selectRoute = useCallback((index: number) => {
    setDirections((prev) => {
      if (!prev || index < 0 || index >= prev.routes.length) return prev;
      return { ...prev, selectedRouteIndex: index };
    });
  }, []);

  const clearDirections = useCallback(() => {
    setDirections(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    directions,
    error,
    isLoading,
    getDirections,
    selectRoute,
    clearDirections,
    clearError,
  };
}

// Helper functions for formatting
export function formatDuration(seconds: number, language: 'en' | 'sw' = 'en'): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (language === 'sw') {
    if (hours > 0) {
      return `saa ${hours} dak ${minutes}`;
    }
    return `dak ${minutes}`;
  }

  if (hours > 0) {
    return `${hours} hr ${minutes} min`;
  }
  return `${minutes} min`;
}

export function formatDistanceMeters(meters: number, language: 'en' | 'sw' = 'en'): string {
  const km = meters / 1000;
  if (km < 1) {
    return language === 'sw' ? `mita ${meters}` : `${meters} m`;
  }
  return language === 'sw' ? `km ${km.toFixed(1)}` : `${km.toFixed(1)} km`;
}

// Generate Google Maps URL for external navigation
export function getGoogleMapsUrl(
  origin: { lat: number; lng: number } | null,
  destination: { lat: number; lng: number },
  travelMode: 'driving' | 'walking' | 'bicycling' | 'transit' = 'driving'
): string {
  const baseUrl = 'https://www.google.com/maps/dir/?api=1';
  const destParam = `&destination=${destination.lat},${destination.lng}`;
  const modeParam = `&travelmode=${travelMode}`;
  const originParam = origin ? `&origin=${origin.lat},${origin.lng}` : '';

  return `${baseUrl}${originParam}${destParam}${modeParam}`;
}

// Generate Waze URL for external navigation
export function getWazeUrl(destination: { lat: number; lng: number }): string {
  return `https://waze.com/ul?ll=${destination.lat},${destination.lng}&navigate=yes`;
}

// Generate Apple Maps URL for external navigation
export function getAppleMapsUrl(
  origin: { lat: number; lng: number } | null,
  destination: { lat: number; lng: number }
): string {
  const destParam = `daddr=${destination.lat},${destination.lng}`;
  const originParam = origin ? `&saddr=${origin.lat},${origin.lng}` : '';
  return `https://maps.apple.com/?${destParam}${originParam}&dirflg=d`;
}
