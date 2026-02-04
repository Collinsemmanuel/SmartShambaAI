---
phase: 05-web-api
plan: 02
title: Facility API Endpoints
subsystem: backend-api
tags: [fastapi, facilities, geolocation, booking, pydantic, haversine]

dependency_graph:
  requires:
    - 01-project-setup (FastAPI backend structure)
    - 04-rag-pipeline (Services pattern)
  provides:
    - GET /api/v1/facilities endpoint
    - GET /api/v1/facilities/nearby endpoint
    - GET /api/v1/facilities/{id} endpoint
    - POST /api/v1/facilities/{id}/book endpoint
    - Facility Pydantic models
  affects:
    - 06-integration (API consumption)
    - Frontend map and booking features

tech_stack:
  added:
    - Haversine distance calculation
  patterns:
    - Generic ApiResponse wrapper
    - asyncio.to_thread for non-blocking queries
    - Type-safe query parameters

file_tracking:
  created:
    - shambasmart-backend/app/models/facilities.py
    - shambasmart-backend/app/api/v1/facilities.py
  modified:
    - shambasmart-backend/app/api/v1/router.py
    - shambasmart-backend/app/models/__init__.py

decisions:
  - Use haversine formula for distance calculation
  - Generate booking_reference format BK-YYYYMMDD-XXXXXX
  - No authentication required for MVP booking endpoint
  - All endpoints use consistent ApiResponse format

metrics:
  duration: 4 min
  completed: 2026-02-04
---

# Phase 05 Plan 02: Facility API Endpoints Summary

**One-liner:** REST API endpoints for facility discovery, geolocation search, and booking with Haversine distance calculation.

## What Was Built

### Task 1: Facility Pydantic Models (2e40df7)

Created comprehensive Pydantic models matching frontend TypeScript interfaces:

**Type Definitions:**
- `FacilityType` - 12 facility types (eco_cooler, aggregation_center, etc.)
- `FacilityStatus` - 5 statuses (operational, under_construction, etc.)
- `OwnershipType` - 4 ownership types (government, cooperative, etc.)

**Models:**
- `FacilityService` - Services offered by facilities
- `Facility` - Full facility model with 35+ fields
- `FacilityWithDistance` - Extends Facility with distance_km
- `CreateBookingRequest` - Booking request payload
- `FacilityBooking` - Booking response model
- `ApiResponse[T]` - Generic response wrapper

**Files:** `shambasmart-backend/app/models/facilities.py` (281 lines)

### Task 2: Facility API Endpoints (a1cd32d)

Implemented 4 REST endpoints with full error handling:

**GET /facilities**
- Optional filters: type, status, ward, sub_county
- Returns ApiResponse with facilities list and count
- Uses asyncio.to_thread for non-blocking Supabase queries

**GET /facilities/nearby**
- Required params: lat, lng
- Optional params: radius (default 50km), type
- Haversine formula for distance calculation
- Results sorted by distance ascending

**GET /facilities/{facility_id}**
- Returns facility with embedded services
- Fetches from facility_services table
- 404 response if facility not found

**POST /facilities/{facility_id}/book**
- Creates booking with generated reference (BK-YYYYMMDD-XXXXXX)
- Validates facility exists before booking
- Status defaults to 'pending'
- No auth required for MVP

**Files:** `shambasmart-backend/app/api/v1/facilities.py` (358 lines)

### Task 3: Router Wiring and Exports (98a0b1f)

- Added facilities_router to API v1 router
- Exported all facility models from app.models package
- OpenAPI docs auto-generated at /docs

**Files:**
- `shambasmart-backend/app/api/v1/router.py`
- `shambasmart-backend/app/models/__init__.py`

## API Reference

```python
# List facilities with filters
GET /api/v1/facilities?type=eco_cooler&status=operational

# Find nearby facilities
GET /api/v1/facilities/nearby?lat=-0.3031&lng=36.0800&radius=25&type=aggregation_center

# Get facility details with services
GET /api/v1/facilities/{facility_id}

# Create booking
POST /api/v1/facilities/{facility_id}/book
Content-Type: application/json
{
  "facility_id": "uuid",
  "purpose": "Store maize",
  "commodity_type": "maize",
  "quantity": 500,
  "quantity_unit": "kg",
  "start_date": "2026-02-10",
  "end_date": "2026-02-20",
  "contact_phone": "+254712345678"
}
```

## Haversine Distance Calculation

```python
def haversine_distance(lat1, lon1, lat2, lon2) -> float:
    """Calculate great-circle distance in km using Haversine formula."""
    R = 6371  # Earth radius in km
    delta_lat = radians(lat2 - lat1)
    delta_lon = radians(lon2 - lon1)
    a = sin(delta_lat/2)**2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(delta_lon/2)**2
    return R * 2 * atan2(sqrt(a), sqrt(1-a))
```

## Success Criteria Met

- [x] Facility models match frontend TypeScript interfaces
- [x] All 4 facility endpoints created (list, nearby, detail, booking)
- [x] Haversine distance calculation for nearby search
- [x] Consistent ApiResponse format across all endpoints
- [x] Facilities router included in main API router
- [x] Models exported from app/models/__init__.py
- [x] OpenAPI docs auto-generated at /docs (API-05)

## Deviations from Plan

None - plan executed exactly as written.

## Commits

| Commit | Description |
|--------|-------------|
| 2e40df7 | feat(05-02): add facility Pydantic models |
| a1cd32d | feat(05-02): add facility API endpoints |
| 98a0b1f | feat(05-02): wire facilities router and export models |

## Next Phase Readiness

**Ready for Phase 06 (Integration):**
- All facility endpoints operational
- Frontend can consume /api/v1/facilities endpoints
- Map view can use /facilities/nearby for location-based search
- Booking form can use POST /facilities/{id}/book

**Frontend Integration Points:**
- `shambasmart-web/src/lib/api/facilities.ts` already has fallback to these endpoints
- NAKURU_CENTER coordinates match backend defaults
- TypeScript interfaces align with Pydantic models
