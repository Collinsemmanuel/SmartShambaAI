# ShambaSmart Unified Agricultural Ecosystem
## Nakuru County Farmer Support Network with Geolocation Services

**Version:** 1.0
**Date:** January 2026
**Vision:** A unified digital platform connecting 1.8M+ Nakuru farmers to shared resources, community infrastructure, and intelligent agricultural support

---

## Executive Summary

After analyzing the ShambaSmart codebase and the following documents:
- **Food Security Overview** - IPC data showing 1.8M in crisis, 27.9% child stunting
- **TAJI-ALIS Integration Guide** - API sources and LMS structure for FLLoCA
- **Kuresoi Impactful Projects** - FLLoCA-funded infrastructure (water, agriculture)
- **Kiptororo Eco-Cooler Brief** - 50-ton zero-energy storage serving 1000+ farmers
- **Extension Services Data** - 11 sub-counties, 309 agripreneurs, KALRO centers

I propose transforming ShambaSmart into **Nakuru's unified agricultural support network** that maps, connects, and coordinates all farmer resources through geolocation services.

---

## The Big Idea: Community Resource Mapping + AI Advisory

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    SHAMBASMART UNIFIED ECOSYSTEM                        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐ │
│  │  FARMER          │     │  COMMUNITY       │     │  GOVERNMENT/     │ │
│  │  (WhatsApp/Web)  │────▶│  RESOURCES MAP   │◀────│  FLLoCA PROJECTS │ │
│  └──────────────────┘     └────────┬─────────┘     └──────────────────┘ │
│                                    │                                     │
│                                    ▼                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐│
│  │                    GOOGLE MAPS INTEGRATION                          ││
│  │                                                                     ││
│  │  📍 Eco-Cooler Storage Facilities (Kiptororo, etc.)                ││
│  │  🏥 Veterinary Clinics & Agrovets                                   ││
│  │  🌾 Extension Offices (11 sub-counties)                             ││
│  │  💧 Water Projects (Kiboko Spring, Kapselele, Chebaraa)            ││
│  │  🏪 Agricultural Aggregation Centers (Sirikwa)                      ││
│  │  🤝 Farmer Cooperatives & Groups                                    ││
│  │  🌱 Seed Banks & Input Suppliers                                    ││
│  │  📚 Training Centers (KALRO, Egerton)                               ││
│  └─────────────────────────────────────────────────────────────────────┘│
│                                                                         │
│  ┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐ │
│  │  AI ADVISORY     │     │  LMS COURSES     │     │  MARKET          │ │
│  │  (Location-aware)│     │  (Ward-specific) │     │  LINKAGES        │ │
│  └──────────────────┘     └──────────────────┘     └──────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Key Integration Opportunities from Documents

### 1. FLLoCA Infrastructure Projects → Map Layer

From the **Kuresoi Projects** document, these should be mapped:

| Project | Location | Coordinates | Benefits |
|---------|----------|-------------|----------|
| Kiboko Spring & Dam | Mau Summit, Kamara Ward | 0°9'48.35"S, 35°41'3.52"E | 5,000 direct, 10,000 indirect |
| Kapselele Spring | Kiptagich Ward | 0°34'24.28"S, 35°36'52.20"E | 1,000 residents |
| Chebaraa Borehole | Keringet Ward | 0°28'1.20"S, 35°41'28.90"E | Multiple villages |
| Aggregation Centre | Sirikwa Ward | 0°17'48.59"S, 35°38'50.32"E | Smallholder farmers |
| **Kiptororo Eco-Cooler** | Kiptororo Ward, Kuresoi North | Chemare area | 1,000+ potato farmers |

**Integration:** Create a `FLLoCA Projects` layer showing real-time project status, utilization, and availability.

### 2. Extension Services Network → Contact Directory

From **nakuru-extension-offices.json**:

```
11 Sub-Counties with Extension Officers:
├── Njoro (Ms. Kirui Muthoni: +254 722 285086)
├── Gilgil (Mr. Mutuku Daniel: +254 725 016713)
├── Subukia (Mr. Muiruri Kenneth)
├── Rongai (Mr. Githiri Charles: +254 720 350435)
├── Nakuru North/Bahati (Ms. Ooko Philgona: +254 722 705439)
├── Naivasha
├── Molo
├── Nakuru East
├── Nakuru West
├── Kuresoi North (Kiptororo Eco-Cooler location)
└── Kuresoi South

+ 309 Agripreneurs across all sub-counties
+ KALRO Naivasha Dairy Research Institute
```

**Integration:** When farmer asks about support, show nearest extension officer with click-to-call.

### 3. Food Security Data → Predictive Alerts

From **Food Security Overview**:
- 1.8M in IPC Phase 3+ (Crisis) → Rising to 2.1M by Jan 2026
- Nakuru stunting rate: 27.9%
- Key drivers: drought, soil erosion, rain-fed agriculture dependency

**Integration:**
- Use IPC data for ward-level vulnerability scoring
- Trigger proactive alerts to high-risk wards
- Recommend courses based on food security gaps

### 4. TAJI-ALIS APIs → Real-Time Intelligence

From **TAJI-ALIS Integration Guide**:

```javascript
// Recommended APIs for ShambaSmart
const APIs = {
  weather: 'OpenWeatherMap / Tomorrow.io',
  crop_soil: 'KALRO KAOP API',
  crop_stats: 'FAOSTAT API',
  pest_diagnostics: 'Plantix API',
  maps_alerts: 'ReliefWeb API',
  food_security: 'IPC API',
  nutrition_index: 'NIPFN API'
};
```

---

## Proposed System Architecture

### Phase 1: Community Resource Map (Google Maps Integration)

```
/shambasmart-web/src/app/map/page.tsx
├── Interactive Nakuru County Map
├── Filter layers:
│   ├── 💧 Water Infrastructure
│   ├── 🏪 Storage Facilities (Eco-Coolers)
│   ├── 🌾 Extension Offices
│   ├── 🏥 Veterinary/Agrovets
│   ├── 🤝 Cooperatives
│   └── 📚 Training Centers
├── Location-based search
├── Distance calculator
└── Navigation integration
```

### Phase 2: Facility Booking & Management

```
Database Schema Addition:
├── community_facilities
│   ├── id, name, type, capacity
│   ├── location (lat, lng, ward, sub_county)
│   ├── operating_hours
│   ├── contact_info
│   └── status (operational, under_construction, maintenance)
├── facility_bookings
│   ├── facility_id, user_id
│   ├── booking_date, quantity (tons for storage)
│   ├── status (pending, confirmed, completed)
│   └── payment_status
├── facility_inventory
│   ├── facility_id, commodity_type
│   ├── current_stock, capacity
│   └── last_updated
└── ward_cooperatives
    ├── name, ward, sub_county
    ├── member_count, crops_focus
    ├── contact_info
    └── linked_facilities
```

### Phase 3: Intelligent Routing via WhatsApp

```
User Journey Example:

Farmer (via WhatsApp): "Nataka kuhifadhi viazi yangu"
                        (I want to store my potatoes)

Bot Response:
┌─────────────────────────────────────────────┐
│ 🥔 POTATO STORAGE OPTIONS NEAR YOU          │
│                                             │
│ 📍 Your location: Kuresoi North             │
│                                             │
│ 1. Kiptororo Eco-Cooler (3km away)          │
│    ✅ Available: 12 tons capacity           │
│    💰 Storage fee: KES 50/bag/month         │
│    📞 Contact: +254 XXX XXX XXX             │
│    🗺️ [View on Map]                        │
│                                             │
│ 2. Sirikwa Aggregation Centre (15km)        │
│    ✅ Available: 8 tons capacity            │
│                                             │
│ Reply with number to book or "more" for     │
│ other options                               │
└─────────────────────────────────────────────┘
```

---

## New Data Structures

### 1. FLLoCA Projects Database

```json
// data/flocca-projects/nakuru-projects.json
{
  "projects": [
    {
      "id": "flocca_001",
      "name": "Kiptororo Potato Eco-Cooler Plant",
      "type": "storage_facility",
      "sector": "agriculture",
      "contract_no": "CGN/FLLoCA/XXX/2024-2025",
      "ward": "Kiptororo",
      "sub_county": "Kuresoi North",
      "location": {
        "lat": -0.XXX,
        "lng": 35.XXX,
        "place_name": "Chemare"
      },
      "specifications": {
        "capacity_tons": 50,
        "dimensions": "16 x 5.5 x 3.2 meters",
        "technology": "zero_energy",
        "crops_supported": ["potato", "maize", "onion"]
      },
      "beneficiaries": {
        "direct": 1000,
        "indirect": 5000,
        "cooperative": "Kiptororo Potato Farmers Cooperative Society"
      },
      "status": "operational",
      "contact": {
        "cooperative_chair": "Name",
        "phone": "+254 XXX XXX XXX"
      },
      "current_utilization": {
        "stored_tons": 35,
        "available_tons": 15,
        "commodities": [
          {"type": "potato", "tons": 30},
          {"type": "maize", "tons": 5}
        ]
      }
    },
    {
      "id": "flocca_002",
      "name": "Kiboko Spring & Dam Restoration",
      "type": "water_infrastructure",
      "sector": "environment_water",
      "ward": "Kamara",
      "location": {
        "lat": -0.163431,
        "lng": 35.684311,
        "place_name": "Mau Summit, Sarambei"
      },
      "specifications": {
        "storage_capacity_m3": 10,
        "components": ["underground_tank", "water_kiosk", "solar_pump", "cattle_trough"]
      },
      "beneficiaries": {
        "direct": 5000,
        "indirect": 10000
      },
      "status": "under_construction",
      "implementation_period": {
        "start": "2025-06-10",
        "end": "2025-12-10"
      },
      "budget_kes": 5389319
    }
  ]
}
```

### 2. Ward Climate Vulnerability Index

```json
// data/climate/ward-vulnerability-index.json
{
  "nakuru_wards": [
    {
      "ward": "Kiptororo",
      "sub_county": "Kuresoi North",
      "vulnerability_score": 7.2,
      "factors": {
        "drought_risk": "high",
        "soil_degradation": "moderate",
        "post_harvest_loss_rate": 0.45,
        "food_insecurity_phase": "IPC_3"
      },
      "priority_interventions": [
        "post_harvest_storage",
        "drought_resistant_seeds",
        "water_harvesting"
      ],
      "available_infrastructure": [
        "flocca_001"
      ],
      "recommended_courses": [
        "potato-storage-best-practices",
        "climate-smart-farming",
        "cooperative-management"
      ]
    }
  ]
}
```

---

## Google Maps Integration Plan

### Technical Implementation

```typescript
// shambasmart-web/src/lib/maps/nakuru-map.ts

import { Loader } from '@googlemaps/js-api-loader';

interface FacilityMarker {
  id: string;
  type: 'eco_cooler' | 'water_project' | 'extension_office' |
        'agrovet' | 'cooperative' | 'training_center';
  name: string;
  position: { lat: number; lng: number };
  ward: string;
  subCounty: string;
  status: 'operational' | 'under_construction' | 'planned';
  contact: string;
  services: string[];
  availability?: {
    capacity: number;
    current: number;
    unit: string;
  };
}

// Layer configurations
const LAYER_CONFIGS = {
  eco_cooler: {
    icon: '/icons/storage.svg',
    color: '#22c55e',
    label: 'Storage Facilities'
  },
  water_project: {
    icon: '/icons/water.svg',
    color: '#0ea5e9',
    label: 'Water Infrastructure'
  },
  extension_office: {
    icon: '/icons/extension.svg',
    color: '#f59e0b',
    label: 'Extension Offices'
  },
  agrovet: {
    icon: '/icons/agrovet.svg',
    color: '#ef4444',
    label: 'Veterinary & Agrovets'
  },
  cooperative: {
    icon: '/icons/cooperative.svg',
    color: '#8b5cf6',
    label: 'Farmer Cooperatives'
  },
  training_center: {
    icon: '/icons/training.svg',
    color: '#06b6d4',
    label: 'Training Centers'
  }
};

// Nakuru County bounds
const NAKURU_BOUNDS = {
  north: 0.5,
  south: -1.0,
  east: 36.5,
  west: 35.2
};
```

### Map Features

1. **Cluster Markers** - Group nearby facilities
2. **Info Windows** - Show details, availability, contact
3. **Directions** - Get walking/driving routes to facilities
4. **Distance Radius** - Show facilities within X km
5. **Real-time Availability** - Eco-cooler capacity updates
6. **Filter Controls** - Toggle layers by type
7. **Ward Boundaries** - Visualize administrative divisions

---

## WhatsApp Bot Enhancements

### New Commands

```
STORAGE COMMANDS:
/storage - Find nearby storage facilities
/book <facility_id> <quantity> - Book storage space
/check <booking_id> - Check booking status

SERVICES COMMANDS:
/vet - Find nearest veterinary services
/extension - Contact local extension officer
/agrovet - Find agricultural input suppliers
/water - Find nearest water point

COOPERATIVE COMMANDS:
/coop - Find and join local cooperatives
/market - Check market prices and buyers
/aggregate - Coordinate group selling

EMERGENCY COMMANDS:
/drought - Drought preparedness resources
/pest <crop> - Urgent pest control guidance
/disease <animal> - Livestock disease emergency
```

### Location-Based Flow

```
1. Farmer sends message with location sharing enabled
2. System geocodes to ward/sub-county
3. Queries facilities within radius
4. Ranks by distance + availability + relevance
5. Returns personalized recommendations
6. Enables one-tap navigation or calling
```

---

## New API Endpoints

```typescript
// Backend API additions

// Facilities
GET  /api/facilities                    // List all facilities
GET  /api/facilities/nearby?lat=&lng=&radius=&type=  // Nearby search
GET  /api/facilities/:id                // Facility details
GET  /api/facilities/:id/availability   // Real-time availability
POST /api/facilities/:id/book           // Book storage/service

// FLLoCA Projects
GET  /api/flocca/projects               // All projects
GET  /api/flocca/projects/ward/:ward    // Ward-specific projects
GET  /api/flocca/stats                  // Budget utilization, beneficiaries

// Extension Services
GET  /api/extension/officers            // All extension officers
GET  /api/extension/officers/nearest?lat=&lng=  // Nearest officer
GET  /api/extension/agripreneurs/:ward  // Ward agripreneurs

// Cooperatives
GET  /api/cooperatives                  // All cooperatives
GET  /api/cooperatives/ward/:ward       // Ward cooperatives
POST /api/cooperatives/:id/join         // Join cooperative

// Climate/Vulnerability
GET  /api/climate/vulnerability/:ward   // Ward vulnerability score
GET  /api/climate/alerts/:ward          // Active alerts
GET  /api/climate/recommendations/:ward // Recommended actions
```

---

## Data Collection Strategy

### Missing Data to Collect

| Data Type | Source | Collection Method |
|-----------|--------|-------------------|
| Eco-cooler locations | County Government, FLLoCA | Official project documents |
| Cooperative registry | Ministry of Cooperatives | Public registry API |
| Agrovet locations | Business registrations | Google Places API + verification |
| Water point coordinates | County water dept | FLLoCA project GIS data |
| Market locations | County trade dept | Field survey |
| Farmer group contacts | Extension officers | Direct outreach |

### Community Contribution

```
Enable farmers to:
├── Report new agrovets/services
├── Update facility availability
├── Rate service quality
├── Share indigenous knowledge
└── Verify map accuracy
```

---

## Implementation Roadmap

### Sprint 1: Foundation (2 weeks)
- [ ] Create facility database schema
- [ ] Import FLLoCA project data with coordinates
- [ ] Import extension services data
- [ ] Set up Google Maps API integration
- [ ] Build basic map component

### Sprint 2: Core Map Features (2 weeks)
- [ ] Implement marker clustering
- [ ] Add layer filtering
- [ ] Build info windows with facility details
- [ ] Add distance/directions calculation
- [ ] Mobile-responsive map design

### Sprint 3: WhatsApp Integration (2 weeks)
- [ ] Add location sharing support to bot
- [ ] Implement /storage, /vet, /extension commands
- [ ] Build facility recommendation engine
- [ ] Create booking flow via WhatsApp
- [ ] Add click-to-call integration

### Sprint 4: Booking & Management (2 weeks)
- [ ] Build facility booking system
- [ ] Create cooperative admin dashboard
- [ ] Implement availability tracking
- [ ] Add payment integration (M-PESA)
- [ ] Build notification system

### Sprint 5: Analytics & Intelligence (2 weeks)
- [ ] Ward vulnerability dashboard
- [ ] Facility utilization analytics
- [ ] Predictive demand forecasting
- [ ] FLLoCA impact reporting
- [ ] Community contribution system

---

## Impact Projections

### Based on Document Data

| Metric | Current State | With Integration | Impact |
|--------|--------------|------------------|--------|
| Post-harvest losses | 40-50% | 20-25% | **50% reduction** |
| Extension reach | Limited | 309 agripreneurs + digital | **3x coverage** |
| Storage access | <10% farmers | 30%+ farmers | **200% increase** |
| Cooperative membership | Fragmented | Unified registry | **Easy discovery** |
| Emergency response | Reactive | Proactive alerts | **Faster intervention** |

### Kiptororo Eco-Cooler Impact (as documented)
- **1,000+ potato farmers** directly benefit
- **50% reduction** in post-harvest losses
- **6 months** extended storage capability
- **Higher prices** through off-season sales

---

## Technology Stack Additions

```
New Dependencies:
├── @googlemaps/js-api-loader    // Google Maps
├── @react-google-maps/api       // React wrapper
├── geolib                       // Distance calculations
├── @turf/turf                   // Geospatial analysis
├── react-native-maps            // Mobile app (future)
└── leaflet (fallback)           // Open-source alternative

Backend:
├── PostGIS extension            // Geospatial queries
├── node-geocoder                // Address to coordinates
└── @googlemaps/google-maps-services-js  // Server-side maps
```

---

## Alignment with FLLoCA Framework

From the TAJI-ALIS guide, this system directly supports:

1. **Ward Climate Change Planning Committees (WCCPCs)**
   - Visualize all ward resources
   - Track project implementation
   - Coordinate community response

2. **Climate Infrastructure Integration**
   - Map water pans, irrigation projects
   - Connect to storage facilities
   - Optimize resource utilization

3. **Data-Driven Crop Planning**
   - Ward-level climate data
   - Historical yield patterns
   - Recommended interventions

4. **County & National Accountability**
   - Project status tracking
   - Beneficiary counting
   - Impact measurement

---

## Conclusion

This unified system transforms ShambaSmart from an **AI advisory bot** into a **comprehensive agricultural support ecosystem** that:

1. **Maps** every farmer resource in Nakuru County
2. **Connects** farmers to nearest services via location
3. **Coordinates** community infrastructure usage
4. **Tracks** FLLoCA project impact
5. **Scales** indigenous knowledge preservation
6. **Predicts** climate vulnerabilities by ward
7. **Enables** data-driven agricultural planning

The Google Maps integration creates a **visual command center** for farmers, cooperatives, extension officers, and county government - all working together for food security in Nakuru County.

---

## Next Steps

1. **Review this plan** with FLLoCA county coordinators
2. **Gather GPS coordinates** for all existing facilities
3. **Design map UI mockups** for farmer feedback
4. **Build MVP** with 5 key facility types
5. **Pilot in Kuresoi North** (Kiptororo area) given Eco-Cooler project
6. **Expand county-wide** based on pilot learnings

---

*Document prepared for ShambaSmart development team*
*Integrating: Food Security Data, TAJI-ALIS APIs, FLLoCA Projects, Extension Services*
