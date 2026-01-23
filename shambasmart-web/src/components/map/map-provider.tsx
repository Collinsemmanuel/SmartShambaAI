'use client';

import { ReactNode } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { config } from '@/lib/config';

interface MapProviderProps {
  children: ReactNode;
}

export function MapProvider({ children }: MapProviderProps) {
  if (!config.googleMapsApiKey) {
    return (
      <div className="flex items-center justify-center h-full bg-muted rounded-lg p-8">
        <p className="text-muted-foreground text-center">
          Google Maps API key is not configured. Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your environment variables.
        </p>
      </div>
    );
  }

  return (
    <APIProvider apiKey={config.googleMapsApiKey}>
      {children}
    </APIProvider>
  );
}
