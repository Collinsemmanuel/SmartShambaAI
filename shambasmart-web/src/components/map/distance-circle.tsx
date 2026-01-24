'use client';

import { useMemo } from 'react';
import { useMap } from '@vis.gl/react-google-maps';
import { useSettingsStore } from '@/lib/stores/settings-store';

interface DistanceCircleProps {
  center: { lat: number; lng: number };
  radiusKm: number;
  visible: boolean;
  strokeColor?: string;
  fillColor?: string;
}

export function DistanceCircle({
  center,
  radiusKm,
  visible,
  strokeColor = '#1F7A4D',
  fillColor = '#1F7A4D',
}: DistanceCircleProps) {
  const map = useMap();
  const { language } = useSettingsStore();

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  // Create and manage the circle
  useMemo(() => {
    if (!map || !visible) return;

    const circle = new google.maps.Circle({
      map,
      center,
      radius: radiusKm * 1000, // Convert km to meters
      strokeColor,
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor,
      fillOpacity: 0.1,
      clickable: false,
    });

    // Cleanup on unmount or when dependencies change
    return () => {
      circle.setMap(null);
    };
  }, [map, center, radiusKm, visible, strokeColor, fillColor]);

  // Don't render anything - the circle is added directly to the map
  return null;
}

// Radius selector component
interface RadiusSelectorProps {
  radius: number;
  onRadiusChange: (radius: number) => void;
  className?: string;
}

const RADIUS_OPTIONS = [
  { value: 5, label: '5 km' },
  { value: 10, label: '10 km' },
  { value: 25, label: '25 km' },
  { value: 50, label: '50 km' },
];

export function RadiusSelector({
  radius,
  onRadiusChange,
  className,
}: RadiusSelectorProps) {
  const { language } = useSettingsStore();

  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  return (
    <div className={className}>
      <div className="flex items-center gap-2 bg-white rounded-lg shadow border p-2">
        <span className="text-xs text-muted-foreground px-2">
          {t('Radius:', 'Eneo:')}
        </span>
        <div className="flex gap-1">
          {RADIUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => onRadiusChange(option.value)}
              className={`
                px-2 py-1 text-xs rounded transition-all
                ${
                  radius === option.value
                    ? 'bg-primary text-white'
                    : 'bg-muted hover:bg-muted/80 text-foreground'
                }
              `}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
