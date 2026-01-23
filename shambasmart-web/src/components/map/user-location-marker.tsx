'use client';

import { AdvancedMarker, useMap } from '@vis.gl/react-google-maps';
import { useEffect, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface UserLocationMarkerProps {
  position: { lat: number; lng: number };
  accuracy?: number;
  heading?: number | null;
  showAccuracyCircle?: boolean;
  onClick?: () => void;
  pulseAnimation?: boolean;
}

export function UserLocationMarker({
  position,
  accuracy,
  heading,
  showAccuracyCircle = true,
  onClick,
  pulseAnimation = true,
}: UserLocationMarkerProps) {
  const map = useMap();
  const [accuracyCircle, setAccuracyCircle] = useState<google.maps.Circle | null>(null);

  // Create or update accuracy circle
  useEffect(() => {
    if (!map || !showAccuracyCircle || !accuracy) {
      accuracyCircle?.setMap(null);
      return;
    }

    if (accuracyCircle) {
      accuracyCircle.setCenter(position);
      accuracyCircle.setRadius(accuracy);
    } else {
      const circle = new google.maps.Circle({
        map,
        center: position,
        radius: accuracy,
        fillColor: '#4285F4',
        fillOpacity: 0.1,
        strokeColor: '#4285F4',
        strokeOpacity: 0.3,
        strokeWeight: 1,
        clickable: false,
      });
      setAccuracyCircle(circle);
    }

    return () => {
      accuracyCircle?.setMap(null);
    };
  }, [map, position, accuracy, showAccuracyCircle, accuracyCircle]);

  // Clean up circle on unmount
  useEffect(() => {
    return () => {
      accuracyCircle?.setMap(null);
    };
  }, [accuracyCircle]);

  return (
    <AdvancedMarker
      position={position}
      onClick={onClick}
      title="Your location"
    >
      <div
        className={cn(
          'relative flex items-center justify-center',
          onClick && 'cursor-pointer'
        )}
      >
        {/* Outer pulse ring */}
        {pulseAnimation && (
          <div
            className="absolute w-10 h-10 rounded-full bg-blue-500/30 animate-ping"
            style={{ animationDuration: '2s' }}
          />
        )}

        {/* Accuracy indicator ring */}
        <div className="absolute w-8 h-8 rounded-full bg-blue-500/20 border-2 border-blue-500/40" />

        {/* Main dot */}
        <div className="relative w-4 h-4 rounded-full bg-blue-500 border-[3px] border-white shadow-lg">
          {/* Center highlight */}
          <div className="absolute top-0.5 left-0.5 w-1.5 h-1.5 rounded-full bg-blue-300" />
        </div>

        {/* Heading indicator (compass needle) */}
        {heading !== null && heading !== undefined && (
          <div
            className="absolute w-0 h-0 -top-3"
            style={{
              transform: `rotate(${heading}deg)`,
              borderLeft: '4px solid transparent',
              borderRight: '4px solid transparent',
              borderBottom: '8px solid #3b82f6',
            }}
          />
        )}
      </div>
    </AdvancedMarker>
  );
}

// Standalone button to center on user location
interface CenterOnUserButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  hasLocation?: boolean;
  className?: string;
}

export function CenterOnUserButton({
  onClick,
  isLoading = false,
  hasLocation = false,
  className,
}: CenterOnUserButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={isLoading}
      className={cn(
        'w-10 h-10 bg-white rounded-lg shadow-md border border-gray-200',
        'flex items-center justify-center',
        'hover:bg-gray-50 active:bg-gray-100 transition-colors',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        className
      )}
      title="Center on my location"
      aria-label="Center on my location"
    >
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <LocationIcon hasLocation={hasLocation} />
      )}
    </button>
  );
}

function LoadingSpinner() {
  return (
    <svg
      className="animate-spin h-5 w-5 text-gray-600"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

function LocationIcon({ hasLocation }: { hasLocation: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('w-5 h-5', hasLocation ? 'text-blue-500' : 'text-gray-600')}
    >
      {/* Crosshair icon */}
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="3" fill={hasLocation ? 'currentColor' : 'none'} />
      <line x1="12" y1="2" x2="12" y2="6" />
      <line x1="12" y1="18" x2="12" y2="22" />
      <line x1="2" y1="12" x2="6" y2="12" />
      <line x1="18" y1="12" x2="22" y2="12" />
    </svg>
  );
}

// Hook to center map on position
export function useCenterOnLocation() {
  const map = useMap();

  const centerOn = useCallback(
    (position: { lat: number; lng: number }, zoom?: number) => {
      if (map) {
        map.panTo(position);
        if (zoom !== undefined) {
          map.setZoom(zoom);
        }
      }
    },
    [map]
  );

  const fitBounds = useCallback(
    (bounds: {
      northeast: { lat: number; lng: number };
      southwest: { lat: number; lng: number };
    }, padding?: number) => {
      if (map) {
        const googleBounds = new google.maps.LatLngBounds(
          { lat: bounds.southwest.lat, lng: bounds.southwest.lng },
          { lat: bounds.northeast.lat, lng: bounds.northeast.lng }
        );
        map.fitBounds(googleBounds, padding || 50);
      }
    },
    [map]
  );

  return { centerOn, fitBounds };
}
