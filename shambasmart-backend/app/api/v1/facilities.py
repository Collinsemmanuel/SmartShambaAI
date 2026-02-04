"""Facility API endpoints for the web frontend map and booking features."""

import asyncio
import math
import secrets
from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from supabase import Client

from app.api.deps import get_db
from app.models.facilities import (
    ApiResponse,
    CreateBookingRequest,
    Facility,
    FacilityBooking,
    FacilityService,
    FacilityWithDistance,
)


router = APIRouter(
    prefix="/facilities",
    tags=["facilities"],
)


# =============================================================================
# HELPER FUNCTIONS
# =============================================================================


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great-circle distance between two points using the Haversine formula.

    Args:
        lat1: Latitude of point 1 in degrees
        lon1: Longitude of point 1 in degrees
        lat2: Latitude of point 2 in degrees
        lon2: Longitude of point 2 in degrees

    Returns:
        Distance in kilometers
    """
    R = 6371  # Earth's radius in km

    # Convert degrees to radians
    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lon = math.radians(lon2 - lon1)

    # Haversine formula
    a = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    return R * c


def generate_booking_reference() -> str:
    """
    Generate a unique booking reference.

    Format: BK-YYYYMMDD-XXXXXX
    """
    date_part = datetime.utcnow().strftime("%Y%m%d")
    random_part = secrets.token_hex(3).upper()
    return f"BK-{date_part}-{random_part}"


# =============================================================================
# ENDPOINTS
# =============================================================================


@router.get(
    "",
    response_model=ApiResponse[list[Facility]],
    summary="List facilities",
    description="Get all facilities with optional filters by type, status, ward, or sub-county.",
)
async def list_facilities(
    db: Annotated[Client, Depends(get_db)],
    type: Annotated[str | None, Query(description="Filter by facility type")] = None,
    status: Annotated[str | None, Query(description="Filter by status")] = None,
    ward: Annotated[str | None, Query(description="Filter by ward")] = None,
    sub_county: Annotated[str | None, Query(description="Filter by sub-county")] = None,
) -> ApiResponse[list[Facility]]:
    """
    Get all facilities with optional filters.

    Args:
        db: Supabase client
        type: Filter by facility type (e.g., 'eco_cooler', 'aggregation_center')
        status: Filter by status (e.g., 'operational', 'under_construction')
        ward: Filter by ward name
        sub_county: Filter by sub-county name

    Returns:
        ApiResponse with list of facilities and count
    """
    try:
        # Build query
        query = db.table("facilities").select("*")

        if type:
            query = query.eq("type", type)
        if status:
            query = query.eq("status", status)
        if ward:
            query = query.eq("ward", ward)
        if sub_county:
            query = query.eq("sub_county", sub_county)

        # Execute query in thread to avoid blocking
        result = await asyncio.to_thread(query.execute)

        facilities = [Facility(**row) for row in result.data]

        return ApiResponse(
            success=True,
            data=facilities,
            count=len(facilities),
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Database error: {str(e)}",
        )


@router.get(
    "/nearby",
    response_model=ApiResponse[list[FacilityWithDistance]],
    summary="Find nearby facilities",
    description="Get facilities within a radius of a location, sorted by distance.",
)
async def get_nearby_facilities(
    db: Annotated[Client, Depends(get_db)],
    lat: Annotated[float, Query(description="Latitude of reference point")],
    lng: Annotated[float, Query(description="Longitude of reference point")],
    radius: Annotated[float, Query(description="Search radius in km")] = 50,
    type: Annotated[str | None, Query(description="Filter by facility type")] = None,
) -> ApiResponse[list[FacilityWithDistance]]:
    """
    Find facilities near a location.

    Args:
        db: Supabase client
        lat: Latitude of the reference point
        lng: Longitude of the reference point
        radius: Search radius in kilometers (default 50km)
        type: Optional filter by facility type

    Returns:
        ApiResponse with facilities sorted by distance, including distance_km field
    """
    try:
        # Build query
        query = db.table("facilities").select("*")

        if type:
            query = query.eq("type", type)

        # Execute query
        result = await asyncio.to_thread(query.execute)

        # Calculate distances and filter by radius
        facilities_with_distance = []
        for row in result.data:
            facility_lat = row.get("gps_latitude")
            facility_lng = row.get("gps_longitude")

            if facility_lat is None or facility_lng is None:
                continue

            distance = haversine_distance(lat, lng, facility_lat, facility_lng)

            if distance <= radius:
                facility_data = {**row, "distance_km": round(distance, 2)}
                facilities_with_distance.append(FacilityWithDistance(**facility_data))

        # Sort by distance
        facilities_with_distance.sort(key=lambda f: f.distance_km)

        return ApiResponse(
            success=True,
            data=facilities_with_distance,
            count=len(facilities_with_distance),
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Database error: {str(e)}",
        )


@router.get(
    "/{facility_id}",
    response_model=ApiResponse[Facility],
    summary="Get facility details",
    description="Get a facility by ID including its services.",
)
async def get_facility(
    facility_id: str,
    db: Annotated[Client, Depends(get_db)],
) -> ApiResponse[Facility]:
    """
    Get facility by ID with its services.

    Args:
        facility_id: The facility ID
        db: Supabase client

    Returns:
        ApiResponse with facility and services

    Raises:
        HTTPException 404: If facility not found
    """
    try:
        # Get facility
        result = await asyncio.to_thread(
            lambda: db.table("facilities")
            .select("*")
            .eq("id", facility_id)
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=404,
                detail=f"Facility not found: {facility_id}",
            )

        # Get services for this facility
        services_result = await asyncio.to_thread(
            lambda: db.table("facility_services")
            .select("*")
            .eq("facility_id", facility_id)
            .execute()
        )

        services = [FacilityService(**row) for row in services_result.data]

        # Build facility with services
        facility_data = {**result.data[0], "services": services}
        facility = Facility(**facility_data)

        return ApiResponse(
            success=True,
            data=facility,
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Database error: {str(e)}",
        )


@router.post(
    "/{facility_id}/book",
    response_model=ApiResponse[FacilityBooking],
    summary="Book a facility",
    description="Create a booking for a facility.",
)
async def book_facility(
    facility_id: str,
    booking_request: CreateBookingRequest,
    db: Annotated[Client, Depends(get_db)],
) -> ApiResponse[FacilityBooking]:
    """
    Create a facility booking.

    For MVP: No authentication required, status defaults to 'pending'.

    Args:
        facility_id: The facility ID to book
        booking_request: Booking details
        db: Supabase client

    Returns:
        ApiResponse with the created booking

    Raises:
        HTTPException 404: If facility not found
        HTTPException 400: If request is invalid
    """
    try:
        # Verify facility exists
        facility_result = await asyncio.to_thread(
            lambda: db.table("facilities")
            .select("id")
            .eq("id", facility_id)
            .execute()
        )

        if not facility_result.data:
            raise HTTPException(
                status_code=404,
                detail=f"Facility not found: {facility_id}",
            )

        # Generate booking reference
        booking_reference = generate_booking_reference()

        # Create booking record
        booking_data = {
            "booking_reference": booking_reference,
            "facility_id": facility_id,
            "service_id": booking_request.service_id,
            "purpose": booking_request.purpose,
            "commodity_type": booking_request.commodity_type,
            "quantity": booking_request.quantity,
            "quantity_unit": booking_request.quantity_unit,
            "start_date": booking_request.start_date,
            "end_date": booking_request.end_date,
            "status": "pending",
            "contact_phone": booking_request.contact_phone,
        }

        # Insert into database
        result = await asyncio.to_thread(
            lambda: db.table("facility_bookings")
            .insert(booking_data)
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=500,
                detail="Failed to create booking",
            )

        booking = FacilityBooking(**result.data[0])

        return ApiResponse(
            success=True,
            data=booking,
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Database error: {str(e)}",
        )
