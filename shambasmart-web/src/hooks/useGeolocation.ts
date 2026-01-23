'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export interface GeolocationPosition {
  lat: number;
  lng: number;
  accuracy: number;
  heading: number | null;
  speed: number | null;
  timestamp: number;
}

export interface GeolocationError {
  code: 'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT' | 'NOT_SUPPORTED';
  message: string;
  messageSw: string; // Swahili translation
}

export interface UseGeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  watch?: boolean;
}

export interface UseGeolocationReturn {
  position: GeolocationPosition | null;
  error: GeolocationError | null;
  isLoading: boolean;
  isSupported: boolean;
  permissionState: PermissionState | null;
  getCurrentPosition: () => Promise<GeolocationPosition>;
  startWatching: () => void;
  stopWatching: () => void;
  clearError: () => void;
}

const ERROR_MESSAGES: Record<number, GeolocationError> = {
  1: {
    code: 'PERMISSION_DENIED',
    message: 'Location access was denied. Please enable location permissions in your browser settings.',
    messageSw: 'Ruhusa ya eneo imekataliwa. Tafadhali wezesha ruhusa za eneo kwenye mipangilio ya kivinjari chako.',
  },
  2: {
    code: 'POSITION_UNAVAILABLE',
    message: 'Unable to determine your location. Please check your device GPS settings.',
    messageSw: 'Haiwezekani kubaini eneo lako. Tafadhali angalia mipangilio ya GPS ya kifaa chako.',
  },
  3: {
    code: 'TIMEOUT',
    message: 'Location request timed out. Please try again.',
    messageSw: 'Ombi la eneo limekwisha muda. Tafadhali jaribu tena.',
  },
};

const NOT_SUPPORTED_ERROR: GeolocationError = {
  code: 'NOT_SUPPORTED',
  message: 'Geolocation is not supported by your browser.',
  messageSw: 'Upangaji wa mahali hauungwi mkono na kivinjari chako.',
};

export function useGeolocation(options: UseGeolocationOptions = {}): UseGeolocationReturn {
  const {
    enableHighAccuracy = true,
    timeout = 15000,
    maximumAge = 0,
    watch = false,
  } = options;

  const [position, setPosition] = useState<GeolocationPosition | null>(null);
  const [error, setError] = useState<GeolocationError | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [permissionState, setPermissionState] = useState<PermissionState | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const isSupported = typeof window !== 'undefined' && 'geolocation' in navigator;

  // Check permission state
  useEffect(() => {
    if (!isSupported) return;

    const checkPermission = async () => {
      try {
        // Check if permissions API is available
        if ('permissions' in navigator) {
          const result = await navigator.permissions.query({ name: 'geolocation' });
          setPermissionState(result.state);

          // Listen for permission changes
          result.addEventListener('change', () => {
            setPermissionState(result.state);
          });
        }
      } catch {
        // Permissions API not available, that's okay
      }
    };

    checkPermission();
  }, [isSupported]);

  const handleSuccess = useCallback((pos: globalThis.GeolocationPosition) => {
    const newPosition: GeolocationPosition = {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracy: pos.coords.accuracy,
      heading: pos.coords.heading,
      speed: pos.coords.speed,
      timestamp: pos.timestamp,
    };
    setPosition(newPosition);
    setError(null);
    setIsLoading(false);
  }, []);

  const handleError = useCallback((err: GeolocationPositionError) => {
    const geoError = ERROR_MESSAGES[err.code] || {
      code: 'POSITION_UNAVAILABLE' as const,
      message: err.message || 'An unknown error occurred.',
      messageSw: 'Kosa lisilojulikana limetokea.',
    };
    setError(geoError);
    setIsLoading(false);
  }, []);

  const positionOptions: PositionOptions = {
    enableHighAccuracy,
    timeout,
    maximumAge,
  };

  const getCurrentPosition = useCallback((): Promise<GeolocationPosition> => {
    return new Promise((resolve, reject) => {
      if (!isSupported) {
        setError(NOT_SUPPORTED_ERROR);
        reject(NOT_SUPPORTED_ERROR);
        return;
      }

      setIsLoading(true);
      setError(null);

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newPosition: GeolocationPosition = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            heading: pos.coords.heading,
            speed: pos.coords.speed,
            timestamp: pos.timestamp,
          };
          setPosition(newPosition);
          setError(null);
          setIsLoading(false);
          resolve(newPosition);
        },
        (err) => {
          const geoError = ERROR_MESSAGES[err.code] || {
            code: 'POSITION_UNAVAILABLE' as const,
            message: err.message || 'An unknown error occurred.',
            messageSw: 'Kosa lisilojulikana limetokea.',
          };
          setError(geoError);
          setIsLoading(false);
          reject(geoError);
        },
        positionOptions
      );
    });
  }, [isSupported, positionOptions]);

  const startWatching = useCallback(() => {
    if (!isSupported) {
      setError(NOT_SUPPORTED_ERROR);
      return;
    }

    // Stop any existing watch
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    setIsLoading(true);
    setError(null);

    watchIdRef.current = navigator.geolocation.watchPosition(
      handleSuccess,
      handleError,
      positionOptions
    );
  }, [isSupported, handleSuccess, handleError, positionOptions]);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsLoading(false);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Auto-start watching if watch option is enabled
  useEffect(() => {
    if (watch && isSupported) {
      startWatching();
    }

    return () => {
      stopWatching();
    };
  }, [watch, isSupported, startWatching, stopWatching]);

  return {
    position,
    error,
    isLoading,
    isSupported,
    permissionState,
    getCurrentPosition,
    startWatching,
    stopWatching,
    clearError,
  };
}

// Helper function to calculate distance between two points (Haversine formula)
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

// Helper function to format distance
export function formatDistance(distanceKm: number, language: 'en' | 'sw' = 'en'): string {
  if (distanceKm < 1) {
    const meters = Math.round(distanceKm * 1000);
    return language === 'sw' ? `mita ${meters}` : `${meters} m`;
  }
  return language === 'sw' ? `km ${distanceKm.toFixed(1)}` : `${distanceKm.toFixed(1)} km`;
}
