'use client';

import { useEffect, useRef } from 'react';
import { useMap } from '@vis.gl/react-google-maps';
import type { DirectionsResult, DirectionsRoute } from '@/hooks/useDirections';

interface DirectionsRendererProps {
  directions: DirectionsResult | null;
  selectedRouteIndex?: number;
  showAlternatives?: boolean;
  routeOptions?: {
    strokeColor?: string;
    strokeWeight?: number;
    strokeOpacity?: number;
  };
  alternativeRouteOptions?: {
    strokeColor?: string;
    strokeWeight?: number;
    strokeOpacity?: number;
  };
  onRouteClick?: (index: number) => void;
  fitBoundsOnRender?: boolean;
  fitBoundsPadding?: number;
}

export function DirectionsRenderer({
  directions,
  selectedRouteIndex = 0,
  showAlternatives = true,
  routeOptions = {
    strokeColor: '#1a1a1a',
    strokeWeight: 5,
    strokeOpacity: 1,
  },
  alternativeRouteOptions = {
    strokeColor: '#6b7280',
    strokeWeight: 4,
    strokeOpacity: 0.6,
  },
  onRouteClick,
  fitBoundsOnRender = true,
  fitBoundsPadding = 50,
}: DirectionsRendererProps) {
  const map = useMap();
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  const alternativeRenderersRef = useRef<google.maps.DirectionsRenderer[]>([]);

  // Initialize and update main directions renderer
  useEffect(() => {
    if (!map) return;

    // Create renderer if it doesn't exist
    if (!directionsRendererRef.current) {
      directionsRendererRef.current = new google.maps.DirectionsRenderer({
        map,
        suppressMarkers: true,
        suppressBicyclingLayer: true,
        preserveViewport: !fitBoundsOnRender,
        polylineOptions: {
          strokeColor: routeOptions.strokeColor,
          strokeWeight: routeOptions.strokeWeight,
          strokeOpacity: routeOptions.strokeOpacity,
          zIndex: 10,
        },
      });
    }

    const renderer = directionsRendererRef.current;

    // Update options
    renderer.setOptions({
      preserveViewport: !fitBoundsOnRender,
      polylineOptions: {
        strokeColor: routeOptions.strokeColor,
        strokeWeight: routeOptions.strokeWeight,
        strokeOpacity: routeOptions.strokeOpacity,
        zIndex: 10,
      },
    });

    // Set directions or clear
    if (directions?.directionsResponse) {
      renderer.setDirections(directions.directionsResponse);
      renderer.setRouteIndex(selectedRouteIndex);

      // Fit bounds to show the entire route
      if (fitBoundsOnRender && directions.routes[selectedRouteIndex]) {
        const route = directions.routes[selectedRouteIndex];
        const bounds = new google.maps.LatLngBounds(
          { lat: route.bounds.southwest.lat, lng: route.bounds.southwest.lng },
          { lat: route.bounds.northeast.lat, lng: route.bounds.northeast.lng }
        );
        map.fitBounds(bounds, fitBoundsPadding);
      }
    } else {
      renderer.setDirections({ routes: [] } as unknown as google.maps.DirectionsResult);
    }

    return () => {
      if (directionsRendererRef.current) {
        directionsRendererRef.current.setMap(null);
        directionsRendererRef.current = null;
      }
    };
  }, [map, directions, selectedRouteIndex, fitBoundsOnRender, fitBoundsPadding, routeOptions]);

  // Handle alternative routes
  useEffect(() => {
    // Clear existing alternative renderers
    alternativeRenderersRef.current.forEach((renderer) => renderer.setMap(null));
    alternativeRenderersRef.current = [];

    if (!map || !directions?.directionsResponse || !showAlternatives) {
      return;
    }

    const routes = directions.directionsResponse.routes;
    if (routes.length <= 1) {
      return;
    }

    routes.forEach((_, index) => {
      if (index === selectedRouteIndex) return;

      const renderer = new google.maps.DirectionsRenderer({
        map,
        directions: directions.directionsResponse,
        routeIndex: index,
        suppressMarkers: true,
        preserveViewport: true,
        polylineOptions: {
          strokeColor: alternativeRouteOptions.strokeColor,
          strokeWeight: alternativeRouteOptions.strokeWeight,
          strokeOpacity: alternativeRouteOptions.strokeOpacity,
          zIndex: 5,
          clickable: true,
        },
      });

      // Handle clicks on alternative routes
      if (onRouteClick) {
        google.maps.event.addListener(renderer, 'click', () => {
          onRouteClick(index);
        });
      }

      alternativeRenderersRef.current.push(renderer);
    });

    return () => {
      alternativeRenderersRef.current.forEach((renderer) => renderer.setMap(null));
      alternativeRenderersRef.current = [];
    };
  }, [map, directions, selectedRouteIndex, showAlternatives, alternativeRouteOptions, onRouteClick]);

  return null;
}

// Custom polyline renderer for more control
interface RoutePolylineProps {
  route: DirectionsRoute;
  isSelected?: boolean;
  strokeColor?: string;
  strokeWeight?: number;
  strokeOpacity?: number;
  onClick?: () => void;
}

export function RoutePolyline({
  route,
  isSelected = false,
  strokeColor,
  strokeWeight,
  strokeOpacity,
  onClick,
}: RoutePolylineProps) {
  const map = useMap();
  const polylineRef = useRef<google.maps.Polyline | null>(null);

  // Compute actual values
  const actualStrokeColor = strokeColor ?? (isSelected ? '#1a1a1a' : '#6b7280');
  const actualStrokeWeight = strokeWeight ?? (isSelected ? 5 : 4);
  const actualStrokeOpacity = strokeOpacity ?? (isSelected ? 1 : 0.6);

  useEffect(() => {
    if (!map || !route.polyline) return;

    // Decode the polyline
    const decodePath = google.maps.geometry?.encoding?.decodePath;
    if (!decodePath) {
      console.warn('Google Maps geometry library not loaded');
      return;
    }

    const path = decodePath(route.polyline);

    // Create or update polyline
    if (!polylineRef.current) {
      polylineRef.current = new google.maps.Polyline({
        path,
        map,
        strokeColor: actualStrokeColor,
        strokeWeight: actualStrokeWeight,
        strokeOpacity: actualStrokeOpacity,
        zIndex: isSelected ? 10 : 5,
        clickable: !!onClick,
      });

      if (onClick) {
        google.maps.event.addListener(polylineRef.current, 'click', onClick);
      }
    } else {
      polylineRef.current.setOptions({
        path,
        strokeColor: actualStrokeColor,
        strokeWeight: actualStrokeWeight,
        strokeOpacity: actualStrokeOpacity,
        zIndex: isSelected ? 10 : 5,
      });
    }

    return () => {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
        polylineRef.current = null;
      }
    };
  }, [map, route, isSelected, actualStrokeColor, actualStrokeWeight, actualStrokeOpacity, onClick]);

  return null;
}

// Route summary card component
interface RouteSummaryProps {
  route: DirectionsRoute;
  index: number;
  isSelected?: boolean;
  onClick?: () => void;
  language?: 'en' | 'sw';
}

export function RouteSummary({
  route,
  index,
  isSelected = false,
  onClick,
  language = 'en',
}: RouteSummaryProps) {
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  return (
    <button
      onClick={onClick}
      className={`
        w-full p-3 rounded-lg border-2 text-left transition-all
        ${isSelected
          ? 'border-primary bg-primary/5'
          : 'border-gray-200 hover:border-gray-300 bg-white'}
      `}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium text-gray-500">
          {t('Route', 'Njia')} {index + 1}
          {route.summary && ` via ${route.summary}`}
        </span>
        {isSelected && (
          <span className="text-xs bg-primary text-white px-2 py-0.5 rounded">
            {t('Selected', 'Imechaguliwa')}
          </span>
        )}
      </div>
      <div className="flex items-center gap-4">
        <span className="text-lg font-bold">{route.duration.text}</span>
        <span className="text-gray-500">{route.distance.text}</span>
        {route.durationInTraffic && route.durationInTraffic.value > route.duration.value && (
          <span className="text-orange-500 text-sm">
            ({route.durationInTraffic.text} {t('with traffic', 'na msongamano')})
          </span>
        )}
      </div>
      {route.warnings.length > 0 && (
        <div className="mt-2 text-xs text-orange-600">
          {route.warnings[0]}
        </div>
      )}
    </button>
  );
}
