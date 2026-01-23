# ShambaSmart Frontend Map Integration - TODO

## Current Implementation Status

### Backend (COMPLETED)
- [x] Supabase schema migration (`supabase/migrations/20260123000000_community_facilities.sql`)
  - Tables: wards, cooperatives, cooperative_memberships, facilities, facility_services, facility_bookings, facility_inventory, flocca_projects, project_milestones, ward_climate_data, extension_officers, user_facility_favorites, facility_ratings
  - PostgreSQL functions: `find_facilities_nearby()`, `get_facility_availability()`
  - Views: `facility_summary`, `flocca_dashboard`
  - RLS policies configured
- [x] API routes (`shambasmart-api/src/routes/facilities.routes.ts`)
  - `GET /api/facilities` - List all facilities
  - `GET /api/facilities/:id` - Get facility details
  - `GET /api/facilities/:id/availability` - Get availability
  - `GET /api/facilities/:id/services` - Get services
  - `POST /api/facilities/:id/book` - Create booking (protected)
  - `GET /api/facilities/nearby?lat=&lng=&radius=&type=` - Nearby search
  - `GET /api/facilities/storage/search?commodity=&lat=&lng=` - Storage search
  - `GET /api/facilities/wards` - All wards
  - `GET /api/facilities/wards/:name` - Ward by name
  - `GET /api/facilities/flocca` - FLLoCA projects
  - `GET /api/facilities/extension` - Extension officers
  - `GET /api/facilities/extension/nearest?ward=` - Nearest officer
  - `GET /api/facilities/cooperatives` - All cooperatives
  - `POST /api/facilities/cooperatives/:id/join` - Join cooperative (protected)
  - `GET /api/facilities/bookings/me` - User bookings (protected)
- [x] Service layer (`shambasmart-api/src/services/facilities.service.ts`)
- [x] TypeScript types (`shambasmart-api/src/types/facilities.types.ts`)
- [x] Routes registered in `shambasmart-api/src/index.ts` line 52

### Frontend (TODO)
- [ ] Google Maps integration
- [ ] Facilities API service
- [ ] Map page and components
- [ ] Booking flow
- [ ] Cooperative pages

---

## Phase 1: Configuration & Dependencies

### 1.1 Add Google Maps API Key to Config
**File:** `shambasmart-web/src/lib/config.ts`

```typescript
export const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  appName: 'ShambaSmart',
  // ... rest
};
```

### 1.2 Create/Update `.env.local`
**File:** `shambasmart-web/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
```

### 1.3 Install Required Dependencies
```bash
cd shambasmart-web
npm install @react-google-maps/api @vis.gl/react-google-maps
```

---

## Phase 2: API Service Layer

### 2.1 Create Facilities API Service
**File:** `shambasmart-web/src/lib/api/facilities.ts`

```typescript
import { api } from './client';

// Types (copy from backend or create shared types package)
export interface Facility {
  id: string;
  code: string;
  name: string;
  type: FacilityType;
  status: FacilityStatus;
  ward?: string;
  sub_county?: string;
  gps_latitude: number;
  gps_longitude: number;
  capacity_value?: number;
  capacity_unit?: string;
  current_utilization?: number;
  contact_phone?: string;
  is_free: boolean;
  // ... more fields
}

export type FacilityType =
  | 'eco_cooler' | 'aggregation_center' | 'water_project'
  | 'processing_plant' | 'seed_bank' | 'input_store'
  | 'market_shed' | 'training_center' | 'veterinary_clinic'
  | 'agrovet' | 'extension_office' | 'research_station';

export type FacilityStatus =
  | 'operational' | 'under_construction' | 'planned'
  | 'maintenance' | 'decommissioned';

export interface FacilityWithDistance extends Facility {
  distance_km: number;
}

export interface Ward {
  id: string;
  code: string;
  name: string;
  sub_county: string;
  center_latitude?: number;
  center_longitude?: number;
}

export interface ExtensionOfficer {
  id: string;
  first_name: string;
  last_name?: string;
  phone?: string;
  whatsapp?: string;
  sub_county?: string;
  specializations?: string[];
}

export interface Cooperative {
  id: string;
  name: string;
  ward?: string;
  member_count: number;
  primary_commodity?: string[];
}

export interface FloccaProject {
  id: string;
  project_code: string;
  name: string;
  sector: string;
  ward: string;
  status: string;
  progress_percentage: number;
}

export interface CreateBookingRequest {
  facility_id: string;
  service_id?: string;
  purpose?: string;
  commodity_type?: string;
  quantity?: number;
  quantity_unit?: string;
  start_date: string;
  end_date?: string;
  contact_phone?: string;
}

export const facilitiesApi = {
  // Facilities
  getFacilities: (params?: { type?: FacilityType; status?: FacilityStatus; ward?: string }) =>
    api.get<{ success: boolean; data: Facility[] }>(`/facilities?${new URLSearchParams(params as any)}`),

  getFacilityById: (id: string) =>
    api.get<{ success: boolean; data: Facility }>(`/facilities/${id}`),

  getFacilityAvailability: (id: string) =>
    api.get<{ success: boolean; data: any }>(`/facilities/${id}/availability`),

  getNearbyFacilities: (lat: number, lng: number, radius?: number, type?: FacilityType) =>
    api.get<{ success: boolean; data: FacilityWithDistance[] }>(
      `/facilities/nearby?lat=${lat}&lng=${lng}&radius=${radius || 10}${type ? `&type=${type}` : ''}`
    ),

  searchStorage: (commodity: string, lat: number, lng: number, quantity?: number) =>
    api.get<{ success: boolean; data: FacilityWithDistance[] }>(
      `/facilities/storage/search?commodity=${commodity}&lat=${lat}&lng=${lng}${quantity ? `&quantity=${quantity}` : ''}`
    ),

  // Wards
  getWards: () =>
    api.get<{ success: boolean; data: Ward[] }>('/facilities/wards'),

  getWardByName: (name: string) =>
    api.get<{ success: boolean; data: Ward }>(`/facilities/wards/${encodeURIComponent(name)}`),

  // Extension Officers
  getExtensionOfficers: (subCounty?: string) =>
    api.get<{ success: boolean; data: ExtensionOfficer[] }>(
      `/facilities/extension${subCounty ? `?sub_county=${encodeURIComponent(subCounty)}` : ''}`
    ),

  getNearestExtensionOfficer: (ward: string) =>
    api.get<{ success: boolean; data: ExtensionOfficer }>(`/facilities/extension/nearest?ward=${encodeURIComponent(ward)}`),

  // Cooperatives
  getCooperatives: (params?: { ward?: string; commodity?: string; flocca_partner?: boolean }) =>
    api.get<{ success: boolean; data: Cooperative[] }>(`/facilities/cooperatives?${new URLSearchParams(params as any)}`),

  joinCooperative: (id: string, role?: string, token?: string) =>
    api.post<{ success: boolean }>(`/facilities/cooperatives/${id}/join`, { role }, token),

  // FLLoCA Projects
  getFloccaProjects: (params?: { ward?: string; sector?: string; status?: string }) =>
    api.get<{ success: boolean; data: FloccaProject[] }>(`/facilities/flocca?${new URLSearchParams(params as any)}`),

  // Bookings
  createBooking: (data: CreateBookingRequest, token: string) =>
    api.post<{ success: boolean; data: any }>(`/facilities/${data.facility_id}/book`, data, token),

  getUserBookings: (token: string) =>
    api.get<{ success: boolean; data: any[] }>('/facilities/bookings/me', token),
};
```

---

## Phase 3: Map Components

### 3.1 Map Provider Component
**File:** `shambasmart-web/src/components/map/map-provider.tsx`

```typescript
'use client';

import { APIProvider } from '@vis.gl/react-google-maps';
import { config } from '@/lib/config';

export function MapProvider({ children }: { children: React.ReactNode }) {
  return (
    <APIProvider apiKey={config.googleMapsApiKey}>
      {children}
    </APIProvider>
  );
}
```

### 3.2 Nakuru Map Component
**File:** `shambasmart-web/src/components/map/nakuru-map.tsx`

```typescript
'use client';

import { Map, Marker, InfoWindow } from '@vis.gl/react-google-maps';
import { useState } from 'react';
import { FacilityWithDistance, FacilityType } from '@/lib/api/facilities';

// Nakuru County center coordinates
const NAKURU_CENTER = { lat: -0.3031, lng: 36.0800 };
const NAKURU_BOUNDS = {
  north: 0.5,
  south: -1.0,
  east: 36.5,
  west: 35.2
};

interface NakuruMapProps {
  facilities: FacilityWithDistance[];
  selectedFacility?: FacilityWithDistance | null;
  onFacilitySelect?: (facility: FacilityWithDistance) => void;
  userLocation?: { lat: number; lng: number } | null;
  height?: string;
}

const FACILITY_COLORS: Record<FacilityType, string> = {
  eco_cooler: '#22c55e',
  aggregation_center: '#84cc16',
  water_project: '#0ea5e9',
  processing_plant: '#6366f1',
  seed_bank: '#eab308',
  input_store: '#f97316',
  market_shed: '#ec4899',
  training_center: '#06b6d4',
  veterinary_clinic: '#ef4444',
  agrovet: '#f43f5e',
  extension_office: '#f59e0b',
  research_station: '#8b5cf6',
};

export function NakuruMap({
  facilities,
  selectedFacility,
  onFacilitySelect,
  userLocation,
  height = '500px'
}: NakuruMapProps) {
  const [infoOpen, setInfoOpen] = useState<string | null>(null);

  return (
    <Map
      style={{ width: '100%', height }}
      defaultCenter={NAKURU_CENTER}
      defaultZoom={10}
      gestureHandling={'greedy'}
      disableDefaultUI={false}
    >
      {/* User location marker */}
      {userLocation && (
        <Marker
          position={userLocation}
          title="Your Location"
          // Blue marker for user
        />
      )}

      {/* Facility markers */}
      {facilities.map((facility) => (
        <Marker
          key={facility.id}
          position={{ lat: facility.gps_latitude, lng: facility.gps_longitude }}
          title={facility.name}
          onClick={() => {
            setInfoOpen(facility.id);
            onFacilitySelect?.(facility);
          }}
        />
      ))}

      {/* Info window for selected facility */}
      {infoOpen && facilities.find(f => f.id === infoOpen) && (
        <InfoWindow
          position={{
            lat: facilities.find(f => f.id === infoOpen)!.gps_latitude,
            lng: facilities.find(f => f.id === infoOpen)!.gps_longitude,
          }}
          onCloseClick={() => setInfoOpen(null)}
        >
          <FacilityInfoContent facility={facilities.find(f => f.id === infoOpen)!} />
        </InfoWindow>
      )}
    </Map>
  );
}

function FacilityInfoContent({ facility }: { facility: FacilityWithDistance }) {
  return (
    <div className="p-2 max-w-xs">
      <h3 className="font-semibold text-sm">{facility.name}</h3>
      <p className="text-xs text-gray-600 capitalize">{facility.type.replace('_', ' ')}</p>
      {facility.distance_km && (
        <p className="text-xs text-blue-600">{facility.distance_km} km away</p>
      )}
      {facility.contact_phone && (
        <a href={`tel:${facility.contact_phone}`} className="text-xs text-green-600">
          {facility.contact_phone}
        </a>
      )}
    </div>
  );
}
```

### 3.3 Facility Filter Component
**File:** `shambasmart-web/src/components/map/facility-filter.tsx`

```typescript
'use client';

import { FacilityType } from '@/lib/api/facilities';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface FacilityFilterProps {
  selectedTypes: FacilityType[];
  onTypeToggle: (type: FacilityType) => void;
  onClearAll: () => void;
}

const FACILITY_TYPE_LABELS: Record<FacilityType, { en: string; sw: string; icon: string }> = {
  eco_cooler: { en: 'Cold Storage', sw: 'Uhifadhi Baridi', icon: '🧊' },
  aggregation_center: { en: 'Aggregation', sw: 'Ukusanyaji', icon: '🏪' },
  water_project: { en: 'Water', sw: 'Maji', icon: '💧' },
  processing_plant: { en: 'Processing', sw: 'Usindikaji', icon: '🏭' },
  seed_bank: { en: 'Seed Bank', sw: 'Benki ya Mbegu', icon: '🌱' },
  input_store: { en: 'Inputs', sw: 'Pembejeo', icon: '🛒' },
  market_shed: { en: 'Market', sw: 'Soko', icon: '🏬' },
  training_center: { en: 'Training', sw: 'Mafunzo', icon: '📚' },
  veterinary_clinic: { en: 'Vet Clinic', sw: 'Kliniki ya Mifugo', icon: '🏥' },
  agrovet: { en: 'Agrovet', sw: 'Agrovet', icon: '💊' },
  extension_office: { en: 'Extension', sw: 'Ugani', icon: '🌾' },
  research_station: { en: 'Research', sw: 'Utafiti', icon: '🔬' },
};

export function FacilityFilter({ selectedTypes, onTypeToggle, onClearAll }: FacilityFilterProps) {
  return (
    <div className="flex flex-wrap gap-2 p-4 bg-white rounded-lg shadow">
      {Object.entries(FACILITY_TYPE_LABELS).map(([type, { en, icon }]) => (
        <Badge
          key={type}
          variant={selectedTypes.includes(type as FacilityType) ? 'default' : 'outline'}
          className="cursor-pointer"
          onClick={() => onTypeToggle(type as FacilityType)}
        >
          {icon} {en}
        </Badge>
      ))}
      {selectedTypes.length > 0 && (
        <Button variant="ghost" size="sm" onClick={onClearAll}>
          Clear All
        </Button>
      )}
    </div>
  );
}
```

### 3.4 Facility Card Component
**File:** `shambasmart-web/src/components/facilities/facility-card.tsx`

```typescript
'use client';

import Link from 'next/link';
import { MapPin, Phone, Clock, Star, Navigation } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FacilityWithDistance } from '@/lib/api/facilities';
import { useSettingsStore } from '@/lib/stores/settings-store';

interface FacilityCardProps {
  facility: FacilityWithDistance;
  onViewDetails?: () => void;
  onGetDirections?: () => void;
}

export function FacilityCard({ facility, onViewDetails, onGetDirections }: FacilityCardProps) {
  const { language } = useSettingsStore();
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const getGoogleMapsUrl = () => {
    return `https://www.google.com/maps/dir/?api=1&destination=${facility.gps_latitude},${facility.gps_longitude}`;
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg">{facility.name}</CardTitle>
          {facility.distance_km && (
            <Badge variant="secondary">{facility.distance_km} km</Badge>
          )}
        </div>
        <Badge variant="outline" className="w-fit capitalize">
          {facility.type.replace('_', ' ')}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        {facility.ward && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{facility.ward}, {facility.sub_county}</span>
          </div>
        )}

        {facility.contact_phone && (
          <div className="flex items-center gap-2 text-sm">
            <Phone className="h-4 w-4" />
            <a href={`tel:${facility.contact_phone}`} className="text-primary hover:underline">
              {facility.contact_phone}
            </a>
          </div>
        )}

        {facility.capacity_value && (
          <div className="text-sm">
            <span className="text-muted-foreground">{t('Capacity:', 'Uwezo:')}</span>{' '}
            <span className="font-medium">
              {facility.capacity_value} {facility.capacity_unit}
            </span>
            {facility.current_utilization !== undefined && (
              <span className="text-muted-foreground">
                {' '}({Math.round((facility.current_utilization / facility.capacity_value) * 100)}% {t('used', 'imetumika')})
              </span>
            )}
          </div>
        )}

        {facility.average_rating && (
          <div className="flex items-center gap-1 text-sm">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span>{facility.average_rating.toFixed(1)}</span>
            <span className="text-muted-foreground">({facility.total_ratings})</span>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Button variant="outline" size="sm" className="flex-1" asChild>
            <a href={getGoogleMapsUrl()} target="_blank" rel="noopener noreferrer">
              <Navigation className="h-4 w-4 mr-1" />
              {t('Directions', 'Maelekezo')}
            </a>
          </Button>
          <Button size="sm" className="flex-1" asChild>
            <Link href={`/map/facilities/${facility.id}`}>
              {t('Details', 'Maelezo')}
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
```

### 3.5 Facility List Component
**File:** `shambasmart-web/src/components/facilities/facility-list.tsx`

```typescript
'use client';

import { FacilityWithDistance } from '@/lib/api/facilities';
import { FacilityCard } from './facility-card';
import { Skeleton } from '@/components/ui/skeleton';

interface FacilityListProps {
  facilities: FacilityWithDistance[];
  isLoading: boolean;
  onFacilitySelect?: (facility: FacilityWithDistance) => void;
}

export function FacilityList({ facilities, isLoading, onFacilitySelect }: FacilityListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="border rounded-lg p-4 space-y-3">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-1/2" />
            <div className="flex gap-2">
              <Skeleton className="h-9 flex-1" />
              <Skeleton className="h-9 flex-1" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (facilities.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No facilities found in this area
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {facilities.map((facility) => (
        <FacilityCard
          key={facility.id}
          facility={facility}
          onViewDetails={() => onFacilitySelect?.(facility)}
        />
      ))}
    </div>
  );
}
```

---

## Phase 4: Map Page

### 4.1 Main Map Page
**File:** `shambasmart-web/src/app/map/page.tsx`

```typescript
'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, List, Filter, Locate } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapProvider } from '@/components/map/map-provider';
import { NakuruMap } from '@/components/map/nakuru-map';
import { FacilityFilter } from '@/components/map/facility-filter';
import { FacilityList } from '@/components/facilities/facility-list';
import { facilitiesApi, FacilityType, FacilityWithDistance } from '@/lib/api/facilities';
import { useSettingsStore } from '@/lib/stores/settings-store';

export default function MapPage() {
  const { language } = useSettingsStore();
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedTypes, setSelectedTypes] = useState<FacilityType[]>([]);
  const [selectedFacility, setSelectedFacility] = useState<FacilityWithDistance | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // Get user location
  const requestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  useEffect(() => {
    requestLocation();
  }, []);

  // Fetch facilities
  const { data: facilitiesData, isLoading } = useQuery({
    queryKey: ['facilities', userLocation, selectedTypes],
    queryFn: async () => {
      if (userLocation) {
        // Get nearby facilities
        const result = await facilitiesApi.getNearbyFacilities(
          userLocation.lat,
          userLocation.lng,
          30, // 30km radius
          selectedTypes.length === 1 ? selectedTypes[0] : undefined
        );
        return result.data;
      } else {
        // Get all facilities
        const result = await facilitiesApi.getFacilities(
          selectedTypes.length === 1 ? { type: selectedTypes[0] } : undefined
        );
        return result.data.map(f => ({ ...f, distance_km: 0 }));
      }
    },
  });

  const facilities = facilitiesData || [];
  const filteredFacilities = selectedTypes.length > 0
    ? facilities.filter(f => selectedTypes.includes(f.type))
    : facilities;

  const handleTypeToggle = (type: FacilityType) => {
    setSelectedTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="p-4 border-b bg-background">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-xl font-bold">
            {t('Community Resources Map', 'Ramani ya Rasilimali za Jamii')}
          </h1>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={requestLocation}>
              <Locate className="h-4 w-4 mr-1" />
              {t('My Location', 'Mahali Pangu')}
            </Button>
            <Button
              variant={showFilters ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-4 w-4 mr-1" />
              {t('Filter', 'Chuja')}
            </Button>
          </div>
        </div>

        {showFilters && (
          <FacilityFilter
            selectedTypes={selectedTypes}
            onTypeToggle={handleTypeToggle}
            onClearAll={() => setSelectedTypes([])}
          />
        )}
      </div>

      {/* Main Content */}
      <Tabs defaultValue="map" className="flex-1 flex flex-col">
        <TabsList className="mx-4 mt-2 w-fit">
          <TabsTrigger value="map">
            <MapPin className="h-4 w-4 mr-1" />
            {t('Map', 'Ramani')}
          </TabsTrigger>
          <TabsTrigger value="list">
            <List className="h-4 w-4 mr-1" />
            {t('List', 'Orodha')} ({filteredFacilities.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="map" className="flex-1 m-0">
          <MapProvider>
            <NakuruMap
              facilities={filteredFacilities}
              selectedFacility={selectedFacility}
              onFacilitySelect={setSelectedFacility}
              userLocation={userLocation}
              height="100%"
            />
          </MapProvider>
        </TabsContent>

        <TabsContent value="list" className="flex-1 overflow-auto p-4">
          <FacilityList
            facilities={filteredFacilities}
            isLoading={isLoading}
            onFacilitySelect={setSelectedFacility}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

### 4.2 Facility Details Page
**File:** `shambasmart-web/src/app/map/facilities/[id]/page.tsx`

```typescript
'use client';

import { use } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowLeft, MapPin, Phone, Mail, Clock, Star, Navigation, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { facilitiesApi } from '@/lib/api/facilities';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useAuthStore } from '@/lib/stores/auth-store';

export default function FacilityDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { language } = useSettingsStore();
  const { token, user } = useAuthStore();
  const t = (en: string, sw: string) => (language === 'sw' ? sw : en);

  const { data: facilityData, isLoading } = useQuery({
    queryKey: ['facility', id],
    queryFn: () => facilitiesApi.getFacilityById(id),
  });

  const facility = facilityData?.data;

  if (isLoading) {
    return (
      <div className="container py-8 px-4 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!facility) {
    return (
      <div className="container py-8 px-4 text-center">
        <p>{t('Facility not found', 'Kituo hakipatikani')}</p>
        <Button asChild className="mt-4">
          <Link href="/map">{t('Back to Map', 'Rudi Ramani')}</Link>
        </Button>
      </div>
    );
  }

  const getGoogleMapsUrl = () => {
    return `https://www.google.com/maps/dir/?api=1&destination=${facility.gps_latitude},${facility.gps_longitude}`;
  };

  return (
    <div className="container py-8 px-4 max-w-2xl">
      {/* Back Button */}
      <Button variant="ghost" asChild className="mb-4">
        <Link href="/map">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('Back to Map', 'Rudi Ramani')}
        </Link>
      </Button>

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">{facility.name}</h1>
        <div className="flex gap-2 flex-wrap">
          <Badge variant="outline" className="capitalize">
            {facility.type.replace('_', ' ')}
          </Badge>
          <Badge variant={facility.status === 'operational' ? 'default' : 'secondary'}>
            {facility.status}
          </Badge>
          {facility.is_free && <Badge variant="secondary">{t('Free', 'Bure')}</Badge>}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3 mb-6">
        <Button className="flex-1" asChild>
          <a href={getGoogleMapsUrl()} target="_blank" rel="noopener noreferrer">
            <Navigation className="h-4 w-4 mr-2" />
            {t('Get Directions', 'Pata Maelekezo')}
          </a>
        </Button>
        {facility.contact_phone && (
          <Button variant="outline" className="flex-1" asChild>
            <a href={`tel:${facility.contact_phone}`}>
              <Phone className="h-4 w-4 mr-2" />
              {t('Call', 'Piga Simu')}
            </a>
          </Button>
        )}
      </div>

      {/* Details Cards */}
      <div className="space-y-4">
        {/* Location */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              {t('Location', 'Mahali')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p>{facility.ward}, {facility.sub_county}</p>
            {facility.physical_address && (
              <p className="text-muted-foreground">{facility.physical_address}</p>
            )}
            {facility.location_description && (
              <p className="text-sm text-muted-foreground">{facility.location_description}</p>
            )}
          </CardContent>
        </Card>

        {/* Capacity */}
        {facility.capacity_value && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('Capacity', 'Uwezo')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-2xl font-bold">
                    {facility.capacity_value} {facility.capacity_unit}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t('Total capacity', 'Uwezo kamili')}
                  </p>
                </div>
                {facility.current_utilization !== undefined && (
                  <div className="text-right">
                    <p className="text-xl font-semibold text-green-600">
                      {facility.capacity_value - (facility.current_utilization || 0)} {facility.capacity_unit}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {t('Available', 'Inapatikana')}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Contact */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('Contact', 'Mawasiliano')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {facility.contact_name && (
              <p className="font-medium">{facility.contact_name}</p>
            )}
            {facility.contact_phone && (
              <a href={`tel:${facility.contact_phone}`} className="flex items-center gap-2 text-primary">
                <Phone className="h-4 w-4" />
                {facility.contact_phone}
              </a>
            )}
            {facility.contact_whatsapp && (
              <a
                href={`https://wa.me/${facility.contact_whatsapp.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-green-600"
              >
                WhatsApp: {facility.contact_whatsapp}
              </a>
            )}
            {facility.contact_email && (
              <a href={`mailto:${facility.contact_email}`} className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                {facility.contact_email}
              </a>
            )}
          </CardContent>
        </Card>

        {/* Book Button */}
        {facility.status === 'operational' && user && (
          <Button className="w-full" size="lg" asChild>
            <Link href={`/map/facilities/${id}/book`}>
              <Calendar className="h-4 w-4 mr-2" />
              {t('Book This Facility', 'Hifadhi Kituo Hiki')}
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
```

---

## Phase 5: Navigation Integration

### 5.1 Add Map Link to Header
**File:** `shambasmart-web/src/components/layout/header.tsx`

Add to navigation items:
```typescript
{ href: '/map', label: t('Map', 'Ramani'), icon: MapPin }
```

### 5.2 Add Map Card to Dashboard
Add a card linking to the map on the dashboard page.

---

## Phase 6: Testing Checklist

- [ ] Google Maps loads correctly with API key
- [ ] User location request works (browser permission)
- [ ] Facilities display on map with markers
- [ ] Filter by facility type works
- [ ] Click marker shows info window
- [ ] Facility list displays correctly
- [ ] Get directions opens Google Maps
- [ ] Call button works on mobile
- [ ] Facility details page loads
- [ ] Booking flow works (protected routes)
- [ ] Bilingual support (EN/SW)
- [ ] Mobile responsive design

---

## File Structure Summary

```
shambasmart-web/src/
├── app/
│   └── map/
│       ├── page.tsx                    # Main map page
│       └── facilities/
│           └── [id]/
│               ├── page.tsx            # Facility details
│               └── book/
│                   └── page.tsx        # Booking form
├── components/
│   ├── map/
│   │   ├── map-provider.tsx            # Google Maps API provider
│   │   ├── nakuru-map.tsx              # Main map component
│   │   └── facility-filter.tsx         # Filter controls
│   └── facilities/
│       ├── facility-card.tsx           # Facility card
│       ├── facility-list.tsx           # List view
│       └── booking-form.tsx            # Booking form
└── lib/
    └── api/
        └── facilities.ts               # API service
```

---

## Priority Order

1. **High Priority (Core Map)**
   - [ ] Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to .env.local
   - [ ] Install @vis.gl/react-google-maps
   - [ ] Create `/lib/api/facilities.ts`
   - [ ] Create `/app/map/page.tsx`
   - [ ] Create `/components/map/nakuru-map.tsx`

2. **Medium Priority (UX)**
   - [ ] Create facility filter component
   - [ ] Create facility card/list components
   - [ ] Create facility details page
   - [ ] Add map link to navigation

3. **Lower Priority (Advanced)**
   - [ ] Booking form and flow
   - [ ] User location tracking
   - [ ] Cooperative pages
   - [ ] Extension officer lookup
   - [ ] FLLoCA projects view

---

*Generated: January 2026*
*Backend API ready at: `/api/facilities/*`*
